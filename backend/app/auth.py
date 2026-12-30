from datetime import datetime, timedelta, timezone
import secrets
import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from .models import Project, User

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user_id: str, email: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "typ": "session",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=settings.jwt_expire_minutes)).timestamp()),
    }
    return jwt.encode(payload, settings.resolved_jwt_secret, algorithm=settings.jwt_algorithm)


def create_scoped_token(
    user_id: str,
    role: str,
    scope: str,
    resource_id: str,
    ttl_seconds: int | None = None,
) -> tuple[str, int]:
    """Issues a short-lived single-purpose ticket token (download / ws / preview).
    Prevents long-lived session JWTs from appearing in URLs, logs, or browser history."""
    ttl = max(30, min(int(ttl_seconds or settings.scoped_token_ttl_seconds), 300))
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "role": role,
        "typ": "scoped",
        "scope": scope,
        "res": resource_id,
        "jti": secrets.token_urlsafe(12),
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(seconds=ttl)).timestamp()),
    }
    return jwt.encode(payload, settings.resolved_jwt_secret, algorithm=settings.jwt_algorithm), ttl


def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.resolved_jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
        # Reject scoped tickets from being used as normal session bearer tokens
        if payload.get("typ") == "scoped":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Scoped ticket token cannot be used for general API access",
            )
        return payload
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token",
        ) from exc


def decode_scoped_token(token: str, expected_scope: str, expected_resource_id: str) -> dict:
    """Validates a short-lived scoped ticket strictly for its declared scope & resource."""
    try:
        payload = jwt.decode(
            token,
            settings.resolved_jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired ticket token",
        ) from exc
    if payload.get("typ") != "scoped":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session JWTs are not accepted in URL query parameters; request a scoped ticket token",
        )
    if payload.get("scope") != expected_scope or payload.get("res") != expected_resource_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ticket token does not match this resource",
        )
    return payload


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    payload = decode_token(credentials.credentials)
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


def get_owned_project(project_id: str, user: User, db: Session) -> Project:
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")
    if project.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
    return project
