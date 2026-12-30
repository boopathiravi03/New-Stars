import os
from pathlib import Path
import secrets
import tempfile
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent
IS_VERCEL = bool(os.environ.get("VERCEL"))
# Vercel serverless deployments have a read-only bundle directory; use /tmp for ephemeral runtime files.
RUNTIME_DIR = Path(tempfile.gettempdir()) / "newstars" if IS_VERCEL else BASE_DIR


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    newstars_env: str = "development"
    newstars_jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24 * 7

    database_url: str = ""
    require_durable_db: bool = False
    redis_url: str = ""
    blob_read_write_token: str = ""
    s3_endpoint_url: str = ""
    s3_bucket: str = ""
    s3_access_key_id: str = ""
    s3_secret_access_key: str = ""
    s3_region: str = ""
    trusted_proxies: str = ""
    allow_external_glb_urls: bool = False
    scoped_token_ttl_seconds: int = 120

    gemini_api_key: str = ""
    gemini_fast_model: str = "gemini-2.0-flash"
    gemini_strong_model: str = "gemini-2.5-pro"
    groq_api_key: str = ""
    groq_fast_model: str = "openai/gpt-oss-20b"
    groq_strong_model: str = "openai/gpt-oss-120b"
    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    openai_strong_model: str = "gpt-4o"
    ollama_base_url: str = ""
    ollama_model: str = "llama3.2"

    cors_origins: str = "http://127.0.0.1:5173,http://localhost:5173"

    workspaces_dir: Path = RUNTIME_DIR / "workspaces"
    uploads_dir: Path = RUNTIME_DIR / "uploads"
    artifacts_dir: Path = RUNTIME_DIR / "artifacts"
    sqlite_path: Path = RUNTIME_DIR / "newstars.db"

    @property
    def resolved_database_url(self) -> str:
        url = self.database_url.strip()
        if url:
            if url.startswith("postgres://"):
                url = "postgresql+psycopg://" + url[len("postgres://"):]
            elif url.startswith("postgresql://"):
                url = "postgresql+psycopg://" + url[len("postgresql://"):]
            # Neon pooled URLs (-pooler / PgBouncer) include channel_binding=require,
            # which is unsupported through PgBouncer; strip it while keeping sslmode.
            if "channel_binding=" in url:
                parts = urlsplit(url)
                params = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True) if k != "channel_binding"]
                url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(params), parts.fragment))
            return url
        return f"sqlite:///{self.sqlite_path.as_posix()}"

    @property
    def resolved_jwt_secret(self) -> str:
        if self.newstars_jwt_secret.strip():
            return self.newstars_jwt_secret.strip()
        secret_file = RUNTIME_DIR / ".jwt_secret"
        if secret_file.exists():
            return secret_file.read_text(encoding="utf-8").strip()
        RUNTIME_DIR.mkdir(parents=True, exist_ok=True)
        generated = secrets.token_urlsafe(48)
        secret_file.write_text(generated, encoding="utf-8")
        return generated

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def s3_configured(self) -> bool:
        return bool(
            self.s3_endpoint_url.strip()
            and self.s3_bucket.strip()
            and self.s3_access_key_id.strip()
            and self.s3_secret_access_key.strip()
        )

    @property
    def resolved_s3_region(self) -> str:
        explicit = self.s3_region.strip()
        if explicit:
            return explicit
        host = urlsplit(self.s3_endpoint_url.strip()).hostname or ""
        # Match Backblaze B2 (s3.us-east-005.backblazeb2.com) or AWS-style endpoints
        parts = host.split(".")
        if len(parts) >= 3 and parts[0] == "s3":
            return parts[1]
        return "us-east-1"

    @property
    def trusted_proxy_set(self) -> set[str]:
        return {p.strip() for p in self.trusted_proxies.split(",") if p.strip()}

    @property
    def is_durable_database(self) -> bool:
        return self.resolved_database_url.startswith("postgres")

    @property
    def configured_llm_providers(self) -> list[str]:
        chain: list[str] = []
        if self.gemini_api_key.strip():
            chain.append("gemini")
        if self.groq_api_key.strip():
            chain.append("groq")
        if self.openai_api_key.strip():
            chain.append("openai")
        if self.ollama_base_url.strip():
            chain.append("ollama")
        return chain

    @property
    def active_llm_provider(self) -> str:
        chain = self.configured_llm_providers
        return chain[0] if chain else "local-engine"

    def ensure_dirs(self) -> None:
        self.workspaces_dir.mkdir(parents=True, exist_ok=True)
        self.uploads_dir.mkdir(parents=True, exist_ok=True)
        self.artifacts_dir.mkdir(parents=True, exist_ok=True)


settings = Settings()
settings.ensure_dirs()
