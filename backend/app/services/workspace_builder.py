"""Isolated workspace code generator, domain-specific SQLAlchemy/FastAPI synthesizer,
Git checkpoint manager, real functional QA/integration runner, diagnostic auto-repair,
and verified ZIP artifact packager.

Safety rules:
- All generated files live strictly inside backend/workspaces/<project_id>/
- Path traversal is blocked on every read/write/download
- Integration tests run strictly in a subprocess against an isolated temp SQLite DB with timeout
- Static security scans block secrets, eval/exec, unsafe deserialization, shell=True, and raw SQL f-strings
"""

from __future__ import annotations

import ast
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import threading
from typing import Any
import zipfile
from ..config import settings

# ── File-Level Ownership Locks (prevents parallel agent race conditions) ────
FILE_OWNERSHIP_PREFIXES: list[tuple[str, str]] = [
    ("frontend/", "frontend"),
    ("backend/", "backend"),
    ("database/", "database"),
    ("tests/", "qa"),
    ("docs/PRD", "ba"),
    ("docs/ARCHITECTURE", "architect"),
    ("docs/API_SPEC", "architect"),
    ("docs/", "devops"),
    ("Dockerfile", "devops"),
    ("README.md", "devops"),
]
_PROJECT_LOCKS: dict[str, threading.Lock] = {}
_PROJECT_LOCKS_GUARD = threading.Lock()

# Curated domain templates so offline/fallback builds STILL produce real domain-specific schemas & APIs
_DOMAIN_PACKS: list[tuple[tuple[str, ...], str, list[dict[str, Any]]]] = [
    (
        ("hospital", "clinic", "patient", "doctor", "health", "medical", "pharmacy"),
        "Healthcare Management",
        [
            {"name": "patient", "plural": "patients", "title": "Patients", "fields": [
                {"name": "full_name", "type": "str", "required": True},
                {"name": "email", "type": "str", "required": False},
                {"name": "phone", "type": "str", "required": False},
                {"name": "department", "type": "str", "required": False},
            ]},
            {"name": "appointment", "plural": "appointments", "title": "Appointments", "fields": [
                {"name": "patient_id", "type": "int", "required": True},
                {"name": "doctor_name", "type": "str", "required": True},
                {"name": "scheduled_for", "type": "str", "required": True},
                {"name": "notes", "type": "text", "required": False},
            ]},
            {"name": "prescription", "plural": "prescriptions", "title": "Prescriptions", "fields": [
                {"name": "patient_id", "type": "int", "required": True},
                {"name": "medication", "type": "str", "required": True},
                {"name": "dosage", "type": "str", "required": False},
            ]},
        ],
    ),
    (
        ("ecommerce", "e-commerce", "shop", "store", "cart", "product", "order", "marketplace", "retail"),
        "E-Commerce Platform",
        [
            {"name": "product", "plural": "products", "title": "Products", "fields": [
                {"name": "name", "type": "str", "required": True},
                {"name": "sku", "type": "str", "required": True},
                {"name": "price", "type": "float", "required": True},
                {"name": "stock_qty", "type": "int", "required": False},
            ]},
            {"name": "customer", "plural": "customers", "title": "Customers", "fields": [
                {"name": "full_name", "type": "str", "required": True},
                {"name": "email", "type": "str", "required": True},
                {"name": "tier", "type": "str", "required": False},
            ]},
            {"name": "order", "plural": "orders", "title": "Orders", "fields": [
                {"name": "customer_id", "type": "int", "required": True},
                {"name": "product_id", "type": "int", "required": True},
                {"name": "quantity", "type": "int", "required": True},
                {"name": "total_amount", "type": "float", "required": False},
            ]},
        ],
    ),
    (
        ("fleet", "logistics", "delivery", "dispatch", "driver", "shipment", "truck", "cargo", "eta"),
        "Fleet & Logistics",
        [
            {"name": "vehicle", "plural": "vehicles", "title": "Vehicles", "fields": [
                {"name": "call_sign", "type": "str", "required": True},
                {"name": "driver_name", "type": "str", "required": True},
                {"name": "plate_number", "type": "str", "required": False},
            ]},
            {"name": "shipment", "plural": "shipments", "title": "Shipments", "fields": [
                {"name": "vehicle_id", "type": "int", "required": False},
                {"name": "origin", "type": "str", "required": True},
                {"name": "destination", "type": "str", "required": True},
                {"name": "eta_iso", "type": "str", "required": False},
            ]},
            {"name": "invoice", "plural": "invoices", "title": "Invoices", "fields": [
                {"name": "shipment_id", "type": "int", "required": True},
                {"name": "amount", "type": "float", "required": True},
                {"name": "currency", "type": "str", "required": False},
            ]},
        ],
    ),
    (
        ("satellite", "space", "orbit", "telemetry", "sensor", "iot", "drone", "ground station"),
        "Satellite & Telemetry Ops",
        [
            {"name": "satellite", "plural": "satellites", "title": "Satellites", "fields": [
                {"name": "norad_id", "type": "str", "required": True},
                {"name": "mission_name", "type": "str", "required": True},
                {"name": "orbit_band", "type": "str", "required": False},
            ]},
            {"name": "telemetry_reading", "plural": "telemetry_readings", "title": "Telemetry Readings", "fields": [
                {"name": "satellite_id", "type": "int", "required": True},
                {"name": "battery_pct", "type": "float", "required": True},
                {"name": "temperature_c", "type": "float", "required": False},
                {"name": "signal_db", "type": "float", "required": False},
            ]},
            {"name": "alert", "plural": "alerts", "title": "Mission Alerts", "fields": [
                {"name": "satellite_id", "type": "int", "required": True},
                {"name": "severity", "type": "str", "required": True},
                {"name": "summary", "type": "text", "required": True},
            ]},
        ],
    ),
    (
        ("school", "student", "course", "lms", "education", "teacher", "university", "college", "classroom"),
        "Education & LMS",
        [
            {"name": "student", "plural": "students", "title": "Students", "fields": [
                {"name": "full_name", "type": "str", "required": True},
                {"name": "email", "type": "str", "required": True},
                {"name": "grade_level", "type": "str", "required": False},
            ]},
            {"name": "course", "plural": "courses", "title": "Courses", "fields": [
                {"name": "code", "type": "str", "required": True},
                {"name": "title", "type": "str", "required": True},
                {"name": "instructor", "type": "str", "required": False},
            ]},
            {"name": "enrollment", "plural": "enrollments", "title": "Enrollments", "fields": [
                {"name": "student_id", "type": "int", "required": True},
                {"name": "course_id", "type": "int", "required": True},
                {"name": "progress_pct", "type": "float", "required": False},
            ]},
        ],
    ),
    (
        ("finance", "billing", "expense", "budget", "ledger", "accounting", "bank", "payment"),
        "Finance & Billing",
        [
            {"name": "account", "plural": "accounts", "title": "Accounts", "fields": [
                {"name": "name", "type": "str", "required": True},
                {"name": "account_type", "type": "str", "required": True},
                {"name": "balance", "type": "float", "required": False},
            ]},
            {"name": "transaction", "plural": "transactions", "title": "Transactions", "fields": [
                {"name": "account_id", "type": "int", "required": True},
                {"name": "amount", "type": "float", "required": True},
                {"name": "category", "type": "str", "required": False},
                {"name": "memo", "type": "text", "required": False},
            ]},
        ],
    ),
    (
        ("booking", "hotel", "travel", "reservation", "ticket", "event", "calendar"),
        "Booking & Reservations",
        [
            {"name": "listing", "plural": "listings", "title": "Listings", "fields": [
                {"name": "name", "type": "str", "required": True},
                {"name": "location", "type": "str", "required": True},
                {"name": "nightly_rate", "type": "float", "required": False},
            ]},
            {"name": "booking", "plural": "bookings", "title": "Bookings", "fields": [
                {"name": "listing_id", "type": "int", "required": True},
                {"name": "guest_name", "type": "str", "required": True},
                {"name": "check_in", "type": "str", "required": True},
                {"name": "check_out", "type": "str", "required": True},
            ]},
        ],
    ),
]


def _project_lock(project_id: str) -> threading.Lock:
    with _PROJECT_LOCKS_GUARD:
        lock = _PROJECT_LOCKS.get(project_id)
        if lock is None:
            lock = threading.Lock()
            _PROJECT_LOCKS[project_id] = lock
        return lock


def get_file_owner(rel_path: str) -> str:
    norm = rel_path.replace("\\", "/").lstrip("/")
    for prefix, owner in FILE_OWNERSHIP_PREFIXES:
        if norm.startswith(prefix):
            return owner
    return "devops"


def write_owned_file(project_id: str, rel_path: str, content: str, writer_agent: str) -> Path:
    """Enforces file-level ownership locking before writing into an isolated workspace."""
    owner = get_file_owner(rel_path)
    if writer_agent != owner and writer_agent not in {"ceo", "auto_repair"}:
        raise PermissionError(
            f"Agent '{writer_agent}' cannot write '{rel_path}' (locked to owner '{owner}')"
        )
    workspace = settings.workspaces_dir / project_id
    with _project_lock(project_id):
        target = _safe_join(workspace, rel_path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        return target


def _safe_join(base: Path, rel_path: str) -> Path:
    resolved = (base / rel_path).resolve()
    base_resolved = base.resolve()
    if resolved != base_resolved and base_resolved not in resolved.parents:
        raise ValueError(f"Unsafe path rejected: {rel_path}")
    return resolved


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def _safe_ident(raw: str, fallback: str = "record") -> str:
    cleaned = re.sub(r"[^a-z0-9_]+", "_", str(raw).lower()).strip("_")
    if not cleaned or cleaned[0].isdigit():
        cleaned = f"{fallback}_{cleaned}" if cleaned else fallback
    # Avoid Python/SQL reserved words
    if cleaned in {"class", "def", "return", "from", "import", "type", "global", "order", "group", "user", "table", "select"}:
        cleaned = f"{cleaned}_rec" if cleaned in {"order", "group", "user", "table", "select"} else f"field_{cleaned}"
    return cleaned[:40]


def _pascal(raw: str) -> str:
    return "".join(part.capitalize() for part in _safe_ident(raw).split("_")) or "Record"


def _normalize_blueprint(raw: dict[str, Any] | None, fallback_domain: str) -> list[dict[str, Any]]:
    entities: list[dict[str, Any]] = []
    seen_tables: set[str] = set()
    for ent in (raw or {}).get("entities", [])[:4]:
        if not isinstance(ent, dict):
            continue
        name = _safe_ident(ent.get("name") or ent.get("title") or "entity", "entity")
        raw_plural = ent.get("plural") or (name if name.endswith("s") else f"{name}s")
        plural = _safe_ident(raw_plural, f"{name}s")
        if plural in seen_tables:
            continue
        seen_tables.add(plural)
        fields: list[dict[str, Any]] = []
        seen_fields: set[str] = {"id", "status", "created_at"}
        for fld in ent.get("fields", [])[:6]:
            if not isinstance(fld, dict):
                continue
            fname = _safe_ident(fld.get("name") or "value", "field")
            if fname in seen_fields:
                continue
            seen_fields.add(fname)
            ftype = str(fld.get("type", "str")).lower()
            if ftype not in {"str", "int", "float", "bool", "text"}:
                ftype = "str"
            fields.append({"name": fname, "type": ftype, "required": bool(fld.get("required", True))})
        if not fields:
            fields = [
                {"name": "name", "type": "str", "required": True},
                {"name": "notes", "type": "text", "required": False},
            ]
        entities.append({
            "name": name,
            "plural": plural,
            "class_name": _pascal(name),
            "title": str(ent.get("title") or plural.replace("_", " ").title())[:48],
            "fields": fields,
            "domain": fallback_domain,
        })
    return entities


def derive_domain_blueprint(
    project_name: str,
    tagline: str,
    analysis: dict[str, Any],
    strategy: dict[str, Any],
    ai_blueprint: dict[str, Any] | None = None,
) -> tuple[str, list[dict[str, Any]], str]:
    """Resolves a real project-specific domain schema (AI blueprint first, else curated domain pack)."""
    if ai_blueprint and ai_blueprint.get("entities"):
        domain_label = str(ai_blueprint.get("domain") or project_name)[:64]
        normalized = _normalize_blueprint(ai_blueprint, domain_label)
        if normalized:
            return domain_label, normalized, "ai_blueprint"

    blob = " ".join([
        project_name,
        tagline,
        str(analysis.get("problem_statement", "")),
        str(analysis.get("proposed_solution", "")),
        " ".join(str(k) for k in analysis.get("keywords", [])),
        " ".join(str(f) for f in analysis.get("initial_features", [])),
        " ".join(str(s) for s in strategy.get("user_stories", [])),
    ]).lower()

    for triggers, domain_label, pack in _DOMAIN_PACKS:
        if any(tok in blob for tok in triggers):
            return domain_label, _normalize_blueprint({"entities": pack}, domain_label), "domain_pack"

    # Keyword-derived custom domain entities (never hardcoded generic 'items')
    kws = [k for k in (analysis.get("keywords") or []) if len(k) >= 4]
    if not kws:
        kws = re.findall(r"[a-zA-Z]{4,}", project_name.lower())
    primary = _safe_ident(kws[0] if kws else "workspace", "record")
    secondary = _safe_ident(kws[1] if len(kws) > 1 and kws[1] != primary else "activity", "activity")
    custom = {
        "entities": [
            {"name": primary, "plural": f"{primary}s", "title": f"{primary.title()} Records", "fields": [
                {"name": "title", "type": "str", "required": True},
                {"name": "category", "type": "str", "required": False},
                {"name": "owner_email", "type": "str", "required": False},
                {"name": "summary", "type": "text", "required": False},
            ]},
            {"name": secondary, "plural": f"{secondary}s", "title": f"{secondary.title()} Log", "fields": [
                {"name": "title", "type": "str", "required": True},
                {"name": "reference_id", "type": "int", "required": False},
                {"name": "details", "type": "text", "required": False},
            ]},
        ]
    }
    return f"{project_name} Custom Domain", _normalize_blueprint(custom, project_name), "keyword_domain"


def _sql_type(ftype: str) -> str:
    return {
        "int": "INTEGER",
        "float": "DOUBLE PRECISION",
        "bool": "BOOLEAN",
        "text": "TEXT",
    }.get(ftype, "VARCHAR(255)")


def _sa_type(ftype: str) -> str:
    return {
        "int": "Integer",
        "float": "Float",
        "bool": "Boolean",
        "text": "Text",
    }.get(ftype, "String(255)")


def _py_type(ftype: str) -> str:
    return {"int": "int", "float": "float", "bool": "bool"}.get(ftype, "str")


def _sample_value(ftype: str, fname: str) -> Any:
    if ftype == "int":
        return 1
    if ftype == "float":
        return 42.5
    if ftype == "bool":
        return True
    if "email" in fname:
        return "ops@example.com"
    if "date" in fname or "eta" in fname or "scheduled" in fname or "check_" in fname:
        return "2026-12-30T10:00:00Z"
    return f"Sample {fname.replace('_', ' ').title()}"


def _generate_database_py(project_name: str) -> str:
    return f'''"""SQLAlchemy database configuration for {project_name}.
Reads DATABASE_URL from the environment (PostgreSQL recommended in production)
and defaults to an isolated local SQLite database file."""
from __future__ import annotations

import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

BASE_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DB = f"sqlite:///{{(BASE_DIR / 'data' / 'app.db').as_posix()}}"


def _resolve_db_url() -> str:
    raw = os.environ.get("DATABASE_URL", "").strip()
    if raw:
        if raw.startswith("postgres://"):
            return "postgresql+psycopg://" + raw[len("postgres://"):]
        if raw.startswith("postgresql://"):
            return "postgresql+psycopg://" + raw[len("postgresql://"):]
        return raw
    (BASE_DIR / "data").mkdir(parents=True, exist_ok=True)
    return DEFAULT_DB


DATABASE_URL = _resolve_db_url()
_connect_args = {{"check_same_thread": False}} if DATABASE_URL.startswith("sqlite") else {{}}
engine = create_engine(DATABASE_URL, connect_args=_connect_args, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
'''


def _generate_models_py(project_name: str, entities: list[dict[str, Any]]) -> str:
    lines = [
        f'"""SQLAlchemy ORM models for {project_name}."""',
        "from __future__ import annotations",
        "",
        "from datetime import datetime, timezone",
        "from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text",
        "from sqlalchemy.orm import Mapped, mapped_column",
        "from .database import Base",
        "",
        "",
        "def _utcnow() -> datetime:",
        "    return datetime.now(timezone.utc)",
        "",
        "",
        "class User(Base):",
        '    __tablename__ = "users"',
        "    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)",
        "    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)",
        "    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)",
        '    role: Mapped[str] = mapped_column(String(32), nullable=False, default="member")',
        "    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)",
        "",
    ]
    for ent in entities:
        lines.extend([
            "",
            f"class {ent['class_name']}(Base):",
            f'    __tablename__ = "{ent["plural"]}"',
            "    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)",
        ])
        for fld in ent["fields"]:
            sa = _sa_type(fld["type"])
            py = _py_type(fld["type"])
            nullable = "False" if fld["required"] else "True"
            opt = "" if fld["required"] else " | None"
            default_part = "" if fld["required"] else ", default=None"
            lines.append(f"    {fld['name']}: Mapped[{py}{opt}] = mapped_column({sa}, nullable={nullable}{default_part})")
        lines.extend([
            '    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")',
            "    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)",
        ])
    return "\n".join(lines) + "\n"


def _generate_schema_sql(project_name: str, version: int, entities: list[dict[str, Any]]) -> str:
    blocks = [
        f"-- {project_name} Domain Relational Schema (v{version})",
        "CREATE TABLE IF NOT EXISTS users (",
        "  id SERIAL PRIMARY KEY,",
        "  email VARCHAR(255) UNIQUE NOT NULL,",
        "  password_hash VARCHAR(255) NOT NULL,",
        "  role VARCHAR(32) NOT NULL DEFAULT 'member',",
        "  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP",
        ");",
    ]
    for ent in entities:
        cols = ["  id SERIAL PRIMARY KEY"]
        for fld in ent["fields"]:
            nn = " NOT NULL" if fld["required"] else ""
            cols.append(f"  {fld['name']} {_sql_type(fld['type'])}{nn}")
        cols.append("  status VARCHAR(32) NOT NULL DEFAULT 'active'")
        cols.append("  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
        blocks.append(f"\nCREATE TABLE IF NOT EXISTS {ent['plural']} (\n" + ",\n".join(cols) + "\n);")
    return "\n".join(blocks) + "\n"


def _generate_main_py(project_name: str, slug: str, version: int, domain_label: str, entities: list[dict[str, Any]]) -> str:
    model_imports = ", ".join(ent["class_name"] for ent in entities)
    lines = [
        f'"""Domain-specific FastAPI + SQLAlchemy backend for {project_name} ({domain_label}, v{version})."""',
        "from __future__ import annotations",
        "",
        "from contextlib import asynccontextmanager",
        "from fastapi import Depends, FastAPI, HTTPException",
        "from fastapi.middleware.cors import CORSMiddleware",
        "from pydantic import BaseModel, ConfigDict",
        "from sqlalchemy import text",
        "from sqlalchemy.orm import Session",
        "from .database import get_db, init_db",
        f"from .models import {model_imports}",
        "",
        "",
        "@asynccontextmanager",
        "async def lifespan(_: FastAPI):",
        "    init_db()",
        "    yield",
        "",
        "",
        f'app = FastAPI(title="{project_name.replace(chr(34), "")}", version="{version}.0.0", lifespan=lifespan)',
        "app.add_middleware(",
        "    CORSMiddleware,",
        '    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173", "http://127.0.0.1:3000"],',
        "    allow_credentials=False,",
        '    allow_methods=["GET", "POST", "PATCH", "DELETE"],',
        '    allow_headers=["Authorization", "Content-Type"],',
        ")",
        "",
        "",
        "def _serialize(row) -> dict:",
        "    data = {c.name: getattr(row, c.name) for c in row.__table__.columns}",
        '    if data.get("created_at") is not None:',
        '        data["created_at"] = data["created_at"].isoformat()',
        "    return data",
        "",
        "",
        '@app.get("/health")',
        "def health(db: Session = Depends(get_db)):",
        '    db.execute(text("SELECT 1"))',
        f'    return {{"status": "ok", "project": "{slug}", "domain": "{domain_label.replace(chr(34), "")}", "version": {version}, "database": "connected"}}',
    ]

    for ent in entities:
        cls = ent["class_name"]
        plural = ent["plural"]
        lines.extend(["", "", f"class {cls}Create(BaseModel):"])
        for fld in ent["fields"]:
            py = _py_type(fld["type"])
            if fld["required"]:
                lines.append(f"    {fld['name']}: {py}")
            else:
                lines.append(f"    {fld['name']}: {py} | None = None")
        lines.append('    status: str = "active"')

        lines.extend(["", "", f"class {cls}Patch(BaseModel):"])
        lines.append('    model_config = ConfigDict(extra="forbid")')
        for fld in ent["fields"]:
            lines.append(f"    {fld['name']}: {_py_type(fld['type'])} | None = None")
        lines.append("    status: str | None = None")

        lines.extend([
            "",
            "",
            f'@app.get("/api/{plural}")',
            f"def list_{plural}(db: Session = Depends(get_db)):",
            f"    rows = db.query({cls}).order_by({cls}.id.desc()).all()",
            '    return {"items": [_serialize(r) for r in rows], "count": len(rows)}',
            "",
            "",
            f'@app.post("/api/{plural}", status_code=201)',
            f"def create_{ent['name']}(payload: {cls}Create, db: Session = Depends(get_db)):",
            f"    record = {cls}(**payload.model_dump())",
            "    db.add(record)",
            "    db.commit()",
            "    db.refresh(record)",
            "    return _serialize(record)",
            "",
            "",
            f'@app.get("/api/{plural}/{{record_id}}")',
            f"def get_{ent['name']}(record_id: int, db: Session = Depends(get_db)):",
            f"    record = db.query({cls}).filter({cls}.id == record_id).first()",
            "    if not record:",
            f'        raise HTTPException(status_code=404, detail="{cls} not found")',
            "    return _serialize(record)",
            "",
            "",
            f'@app.patch("/api/{plural}/{{record_id}}")',
            f"def update_{ent['name']}(record_id: int, payload: {cls}Patch, db: Session = Depends(get_db)):",
            f"    record = db.query({cls}).filter({cls}.id == record_id).first()",
            "    if not record:",
            f'        raise HTTPException(status_code=404, detail="{cls} not found")',
            "    for k, v in payload.model_dump(exclude_unset=True).items():",
            "        setattr(record, k, v)",
            "    db.commit()",
            "    db.refresh(record)",
            "    return _serialize(record)",
            "",
            "",
            f'@app.delete("/api/{plural}/{{record_id}}")',
            f"def delete_{ent['name']}(record_id: int, db: Session = Depends(get_db)):",
            f"    record = db.query({cls}).filter({cls}.id == record_id).first()",
            "    if not record:",
            f'        raise HTTPException(status_code=404, detail="{cls} not found")',
            "    db.delete(record)",
            "    db.commit()",
            '    return {"deleted": True, "id": record_id}',
        ])

    return "\n".join(lines) + "\n"


def _generate_integration_test(entities: list[dict[str, Any]]) -> str:
    ent = entities[0]
    plural = ent["plural"]
    sample_payload = {fld["name"]: _sample_value(fld["type"], fld["name"]) for fld in ent["fields"]}
    sample_json = json.dumps(sample_payload, indent=4)
    return f'''"""Real FastAPI + SQLAlchemy CRUD & persistence integration test."""
from pathlib import Path
import os
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient  # noqa: E402


def test_domain_crud_and_db_persistence(tmp_path):
    db_file = tmp_path / "integration.db"
    os.environ["DATABASE_URL"] = f"sqlite:///{{db_file.as_posix()}}"
    from backend.database import init_db  # noqa: E402
    from backend.main import app  # noqa: E402

    init_db()
    with TestClient(app) as client:
        health = client.get("/health")
        assert health.status_code == 200
        assert health.json()["database"] == "connected"

        payload = {sample_json}
        created = client.post("/api/{plural}", json=payload)
        assert created.status_code == 201, created.text
        rec_id = created.json()["id"]

        listed = client.get("/api/{plural}")
        assert listed.status_code == 200
        assert any(r["id"] == rec_id for r in listed.json()["items"])

        fetched = client.get(f"/api/{plural}/{{rec_id}}")
        assert fetched.status_code == 200

        patched = client.patch(f"/api/{plural}/{{rec_id}}", json={{"status": "verified"}})
        assert patched.status_code == 200
        assert patched.json()["status"] == "verified"

        deleted = client.delete(f"/api/{plural}/{{rec_id}}")
        assert deleted.status_code == 200
        assert client.get(f"/api/{plural}/{{rec_id}}").status_code == 404
'''


def _generate_api_spec(project_name: str, version: int, entities: list[dict[str, Any]]) -> dict[str, Any]:
    paths: dict[str, Any] = {
        "/health": {"get": {"summary": "Service & database connectivity health check"}},
    }
    for ent in entities:
        plural = ent["plural"]
        paths[f"/api/{plural}"] = {
            "get": {"summary": f"List {ent['title']}"},
            "post": {"summary": f"Create {ent['name']}"},
        }
        paths[f"/api/{plural}/{{record_id}}"] = {
            "get": {"summary": f"Fetch single {ent['name']}"},
            "patch": {"summary": f"Update {ent['name']}"},
            "delete": {"summary": f"Delete {ent['name']}"},
        }
    return {
        "openapi": "3.1.0",
        "info": {"title": f"{project_name} API", "version": f"{version}.0.0"},
        "paths": paths,
    }


def build_prototype_html(
    project_name: str,
    tagline: str,
    features: list[str],
    theme: str = "obsidian",
    version: int = 1,
    notes: list[str] | None = None,
    entities: list[dict[str, Any]] | None = None,
) -> tuple[str, list[dict]]:
    esc_name = html.escape(project_name)
    esc_tag = html.escape(tagline or "AI-engineered digital product prototype")
    palette = {
        "obsidian": ("#09090B", "#13131A", "#F4F4F5", "#A1A1AA", "#8B5CF6", "#22D3EE"),
        "aurora":   ("#081018", "#0F1D2C", "#F0F9FF", "#94A3B8", "#06B6D4", "#34D399"),
        "amber":    ("#161915", "#1F2620", "#FBF7EF", "#CFAC7F", "#BE6C11", "#E6C992"),
        "light":    ("#F7F8FA", "#FFFFFF", "#111216", "#5F6470", "#4F46E5", "#0891B2"),
    }.get(theme, ("#09090B", "#13131A", "#F4F4F5", "#A1A1AA", "#8B5CF6", "#22D3EE"))
    bg, card, fg, muted, accent, accent2 = palette

    feat_items = features or ["Core Dashboard", "Task Workflow", "Analytics", "Settings"]
    feature_cards = "".join(
        f"""
        <div class="card">
          <span class="badge">Module {i + 1:02d}</span>
          <h3>{html.escape(f[:64])}</h3>
          <p>Domain workflow module wired to v{version} requirements.</p>
          <button class="btn-mini" onclick="toast('Opened {html.escape(f[:24].replace("'", ""))}')">Inspect</button>
        </div>"""
        for i, f in enumerate(feat_items[:6])
    )
    changelog_html = ""
    if notes:
        items = "".join(f"<li>{html.escape(n[:160])}</li>" for n in notes[-4:])
        changelog_html = f'<div class="panel"><h4>Recent Feedback Incorporated</h4><ul>{items}</ul></div>'

    primary_ent = entities[0] if entities else None
    primary_route = f"/api/{primary_ent['plural']}" if primary_ent else "/health"
    entity_rows = ""
    if entities:
        entity_rows = "".join(
            f"<tr><td>/api/{html.escape(e['plural'])}</td><td>{html.escape(e['title'])}</td><td>{len(e['fields'])} fields</td><td>GET/POST/PATCH/DELETE</td></tr>"
            for e in entities
        )
    else:
        entity_rows = f"<tr><td>/health</td><td>Health Check</td><td>DB ping</td><td>GET</td></tr>"

    doc = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>{esc_name} — v{version}</title>
  <style>
    *{{box-sizing:border-box;margin:0;padding:0}}
    body{{background:{bg};color:{fg};font-family:Inter,system-ui,-apple-system,sans-serif;min-height:100vh;padding:24px}}
    .wrap{{max-width:1040px;margin:0 auto}}
    header{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid rgba(148,163,184,0.2);margin-bottom:24px}}
    .brand{{font-size:18px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase}}
    .pill{{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.16);color:{accent2};border:1px solid rgba(34,211,238,0.28)}}
    .nav{{display:flex;gap:8px;margin-bottom:22px;flex-wrap:wrap}}
    .tab{{background:{card};color:{muted};border:1px solid rgba(148,163,184,0.22);padding:8px 14px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600}}
    .tab.active{{background:{accent};color:#fff;border-color:{accent}}}
    .hero{{background:{card};border:1px solid rgba(148,163,184,0.22);border-radius:12px;padding:24px;margin-bottom:20px}}
    .hero h1{{font-size:clamp(22px,4vw,32px);font-weight:900;margin-bottom:8px}}
    .hero p{{color:{muted};font-size:14px;line-height:1.6}}
    .grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:20px}}
    .card,.panel{{background:{card};border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:18px}}
    .badge{{font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:{accent2};font-weight:700}}
    .card h3{{font-size:15px;margin:8px 0 6px}}
    .card p{{font-size:12px;color:{muted};line-height:1.5;margin-bottom:12px}}
    .btn-mini{{background:transparent;color:{fg};border:1px solid rgba(148,163,184,0.35);padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer}}
    .btn-mini:hover{{border-color:{accent2};color:{accent2}}}
    .panel h4{{font-size:13px;margin-bottom:10px;color:{accent2}}}
    .panel ul{{padding-left:18px;font-size:12px;color:{muted};line-height:1.8}}
    .view{{display:none}}.view.active{{display:block}}
    .metrics{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}}
    .metric{{padding:12px;background:rgba(148,163,184,0.08);border-radius:8px}}
    .metric strong{{font-size:20px;display:block;color:{accent2}}}
    .metric span{{font-size:11px;color:{muted}}}
    #toast{{position:fixed;bottom:20px;right:20px;background:{accent};color:#fff;padding:10px 16px;border-radius:8px;font-size:12px;font-weight:700;opacity:0;transform:translateY(10px);transition:all 0.25s;pointer-events:none}}
    #toast.show{{opacity:1;transform:translateY(0)}}
    table{{width:100%;border-collapse:collapse;font-size:12px}}
    th,td{{text-align:left;padding:10px;border-bottom:1px solid rgba(148,163,184,0.16)}}
    th{{color:{muted};text-transform:uppercase;font-size:10px;letter-spacing:0.1em}}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="brand">{esc_name}</div>
        <div style="font-size:12px;color:{muted};margin-top:2px">{esc_tag}</div>
      </div>
      <span class="pill">DB-Backed App · v{version}</span>
    </header>
    <div class="nav">
      <button class="tab active" onclick="show('overview', this)">Overview</button>
      <button class="tab" onclick="show('modules', this)">Modules ({len(feat_items)})</button>
      <button class="tab" onclick="show('data', this)">API &amp; Records</button>
      <button class="tab" onclick="show('settings', this)">Settings</button>
    </div>
    <section id="view-overview" class="view active">
      <div class="hero">
        <h1>Welcome to {esc_name}</h1>
        <p>{esc_tag}</p>
        <div class="metrics">
          <div class="metric"><strong>v{version}</strong><span>Build Version</span></div>
          <div class="metric"><strong>{len(entities or []) or len(feat_items)}</strong><span>Domain Entities</span></div>
          <div class="metric"><strong id="api-status">Ready</strong><span>Backend Status</span></div>
        </div>
      </div>
      {changelog_html}
    </section>
    <section id="view-modules" class="view">
      <div class="grid">{feature_cards}</div>
    </section>
    <section id="view-data" class="view">
      <div class="panel">
        <h4>Connected Domain REST APIs</h4>
        <table>
          <thead><tr><th>Endpoint</th><th>Entity</th><th>Schema</th><th>Methods</th></tr></thead>
          <tbody>{entity_rows}</tbody>
        </table>
      </div>
      <div class="panel" style="margin-top:14px">
        <h4>Live Records (<code id="primary-route">{html.escape(primary_route)}</code>)</h4>
        <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          <button class="btn-mini" onclick="loadRecords()">Refresh from API</button>
        </div>
        <div id="records-output" style="font-size:12px;color:{muted}">Start uvicorn to load live database records.</div>
      </div>
    </section>
    <section id="view-settings" class="view">
      <div class="panel">
        <h4>Workspace Configuration</h4>
        <p style="font-size:12px;color:{muted};margin-bottom:12px">Active theme: <strong>{html.escape(theme)}</strong> · Version: <strong>v{version}</strong></p>
        <button class="btn-mini" onclick="toast('Settings saved for v{version}')">Save Preferences</button>
      </div>
    </section>
  </div>
  <div id="toast"></div>
  <script>
    const PRIMARY_API = "{html.escape(primary_route)}";
    function show(id, btn){{
      document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
      document.getElementById('view-'+id).classList.add('active');
      document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
      btn.classList.add('active');
      if(id==='data') loadRecords();
    }}
    async function loadRecords(){{
      const out = document.getElementById('records-output');
      const statusEl = document.getElementById('api-status');
      try{{
        const res = await fetch(PRIMARY_API);
        if(!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        statusEl.textContent = 'Live';
        out.textContent = JSON.stringify(data.items ?? data, null, 2);
      }}catch(err){{
        statusEl.textContent = 'Preview';
        out.textContent = 'API offline in preview sandbox (' + PRIMARY_API + '). Run backend via uvicorn to persist live records.';
      }}
    }}
    let tt;
    function toast(msg){{
      const el=document.getElementById('toast');
      el.textContent=msg;el.classList.add('show');
      clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2000);
    }}
  </script>
</body>
</html>"""

    screens = [
        {"id": "overview", "title": "Overview Dashboard"},
        {"id": "modules", "title": f"Modules ({len(feat_items)})"},
        {"id": "data", "title": "API & Live Records"},
        {"id": "settings", "title": "Workspace Settings"},
    ]
    return doc, screens


def _git_commit_workspace(workspace: Path, message: str) -> tuple[str, list[str]]:
    git_log_lines: list[str] = []
    commit_sha = ""
    try:
        if not (workspace / ".git").exists():
            subprocess.run(["git", "init"], cwd=workspace, check=True, capture_output=True, text=True)
            subprocess.run(["git", "config", "user.email", "agents@newstars.studio"], cwd=workspace, check=True, capture_output=True, text=True)
            subprocess.run(["git", "config", "user.name", "NEWSTARS AI Team"], cwd=workspace, check=True, capture_output=True, text=True)
        subprocess.run(["git", "add", "."], cwd=workspace, check=True, capture_output=True, text=True)
        res = subprocess.run(
            ["git", "commit", "--allow-empty", "-m", message],
            cwd=workspace,
            capture_output=True,
            text=True,
        )
        git_log_lines.append(res.stdout.strip() or res.stderr.strip())
        sha_res = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=workspace, capture_output=True, text=True)
        commit_sha = sha_res.stdout.strip()
    except Exception as exc:
        git_log_lines.append(f"git checkpoint skipped: {exc}")
    return commit_sha, git_log_lines


def generate_project_workspace(
    project_id: str,
    project_name: str,
    tagline: str,
    analysis: dict,
    strategy: dict,
    prototype_html: str,
    version: int,
    feedback_notes: list[str] | None = None,
    ai_blueprint: dict[str, Any] | None = None,
) -> tuple[Path, list[str], str, str]:
    """Generates a domain-specific, SQLAlchemy-backed FastAPI + HTML5 workspace with
    real CRUD routes, matching schema.sql, integration tests, and a Git checkpoint commit."""
    workspace = settings.workspaces_dir / project_id
    workspace.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", project_name.lower()).strip("-") or "newstars-app"

    domain_label, entities, blueprint_mode = derive_domain_blueprint(
        project_name, tagline, analysis, strategy, ai_blueprint=ai_blueprint
    )
    api_spec = _generate_api_spec(project_name, version, entities)
    features = analysis.get("initial_features", [e["title"] for e in entities])

    # Ensure frontend HTML reflects the actual generated API routes when prototype_html is stale
    if entities and f"/api/{entities[0]['plural']}" not in prototype_html:
        theme = str(strategy.get("theme_preference") or "obsidian")
        prototype_html, _ = build_prototype_html(
            project_name, tagline, features, theme=theme, version=version, notes=feedback_notes, entities=entities
        )

    files: dict[str, str] = {
        "README.md": (
            f"# {project_name} — {domain_label} (v{version})\n\n"
            f"{tagline or analysis.get('proposed_solution', '')}\n\n"
            f"Blueprint source: `{blueprint_mode}` | Generated by **NEWSTARS AI Studio**.\n\n"
            f"## Domain Entities & APIs\n"
            + "\n".join(f"- **{e['title']}**: `/api/{e['plural']}` (GET/POST/PATCH/DELETE)" for e in entities)
            + "\n\n## Run Locally\n```bash\npython -m pip install -r backend/requirements.txt\n"
            "uvicorn backend.main:app --reload\npytest -q\n```\n"
            f"Set `DATABASE_URL` for PostgreSQL; defaults to local SQLite (`data/app.db`).\n"
        ),
        "frontend/index.html": prototype_html,
        "backend/__init__.py": f'"""{project_name} API package ({domain_label})."""\n',
        "backend/requirements.txt": (
            "fastapi>=0.115.0\nuvicorn[standard]>=0.30.0\nsqlalchemy>=2.0.30\n"
            "pydantic>=2.7.0\npytest>=8.0.0\nhttpx>=0.27.0\n"
        ),
        "backend/database.py": _generate_database_py(project_name),
        "backend/models.py": _generate_models_py(project_name, entities),
        "backend/main.py": _generate_main_py(project_name, slug, version, domain_label, entities),
        "database/schema.sql": _generate_schema_sql(project_name, version, entities),
        "docs/PRD.md": (
            f"# Product Requirements Document — {project_name} (v{version})\n\n"
            f"Domain: **{domain_label}** (`{blueprint_mode}`)\n\n"
            f"## Problem Statement\n{analysis.get('problem_statement', '')}\n\n"
            f"## Proposed Solution\n{analysis.get('proposed_solution', '')}\n\n"
            f"## Entities\n" + "\n".join(f"- `{e['plural']}`: {', '.join(f['name'] for f in e['fields'])}" for e in entities)
            + "\n\n## User Stories\n"
            + "\n".join(f"- {s}" for s in strategy.get("user_stories", []))
            + "\n\n## Feedback Incorporated\n"
            + ("\n".join(f"- {n}" for n in (feedback_notes or ["Initial baseline release."])))
            + "\n"
        ),
        "docs/ARCHITECTURE.md": (
            f"# Technical Architecture — {project_name} (v{version})\n\n"
            f"```text\nBrowser (frontend/index.html) -> FastAPI (backend/main.py) -> SQLAlchemy ORM (backend/models.py) -> SQLite/PostgreSQL\n```\n\n"
            f"## Domain Entities\n"
            + "\n".join(f"- `{e['class_name']}` -> table `{e['plural']}` -> `/api/{e['plural']}`" for e in entities)
            + "\n\n## Stack\n"
            + json.dumps(strategy.get("tech_stack", {}), indent=2)
            + "\n\n## Security Controls\n"
            + "\n".join(f"- {s}" for s in strategy.get("security_architecture", []))
            + "\n"
        ),
        "docs/API_SPEC.json": json.dumps(api_spec, indent=2),
        "docs/RELEASE_NOTES.md": (
            f"# Release Notes — v{version}\n\n"
            f"- Domain: `{domain_label}` (`{blueprint_mode}`)\n"
            f"- Entities: {', '.join(e['plural'] for e in entities)}\n"
            + ("\n## Changes from Feedback\n" + "\n".join(f"- {n}" for n in feedback_notes) if feedback_notes else "- Initial generated DB-backed MVP release.\n")
        ),
        "tests/test_smoke.py": f'''"""Smoke tests verifying generated imports, DB wiring, and domain routes."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))


def test_required_files_and_routes():
    assert (ROOT / "frontend" / "index.html").exists()
    assert (ROOT / "backend" / "database.py").exists()
    assert (ROOT / "backend" / "models.py").exists()
    assert (ROOT / "backend" / "main.py").exists()
    assert (ROOT / "database" / "schema.sql").exists()
    from backend.main import app
    paths = {{r.path for r in app.routes}}
    assert "/health" in paths
    assert "/api/{entities[0]['plural']}" in paths
''',
        "tests/test_api_integration.py": _generate_integration_test(entities),
        "Dockerfile": (
            "FROM python:3.11-slim\n"
            "WORKDIR /app\n"
            "COPY backend/requirements.txt backend/requirements.txt\n"
            "RUN pip install --no-cache-dir -r backend/requirements.txt\n"
            "COPY . .\n"
            "EXPOSE 8000\n"
            'CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]\n'
        ),
    }

    written: list[str] = []
    owners_used: dict[str, str] = {}
    for rel, content in files.items():
        owner = get_file_owner(rel)
        write_owned_file(project_id, rel, content, writer_agent=owner)
        written.append(rel)
        owners_used[rel] = owner

    commit_sha, git_log_lines = _git_commit_workspace(workspace, f"checkpoint: release v{version} for {slug} ({domain_label})")
    lock_summary = ", ".join(f"{k}:{v}" for k, v in sorted(owners_used.items()))
    build_log = (
        f"Domain: {domain_label} ({blueprint_mode})\n"
        f"Entities: {', '.join(e['plural'] for e in entities)}\n"
        f"Wrote {len(written)} DB-backed files with ownership locks.\n"
        f"Locks: {lock_summary}\n"
        f"Git SHA: {commit_sha or 'n/a'}\n"
        + "\n".join(git_log_lines)
    )
    return workspace, written, commit_sha, build_log


def _is_safe_python_patch(code: str) -> tuple[bool, str]:
    try:
        ast.parse(code)
    except SyntaxError as exc:
        return False, f"Patched Python still has syntax error: {exc}"
    if re.search(r"\b(eval|exec|os\.system)\s*\(|shell\s*=\s*True|pickle\.loads\s*\(", code):
        return False, "Patched Python introduced unsafe call"
    return True, "ok"


def repair_workspace_with_diagnostics(
    project_id: str,
    project_name: str,
    qa_result: dict[str, Any],
    ai_patches: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Reads failing workspace files and applies actual targeted code fixes (never just re-writing docs)."""
    workspace = settings.workspaces_dir / project_id
    failed_checks = [c for c in qa_result.get("checks", []) if not c.get("passed")]
    patched_files: list[str] = []
    notes: list[str] = []
    repair_mode = "ai_patch" if ai_patches else "deterministic_patch"

    # 1. Apply validated AI-generated file patches first
    for rel, fixed_content in (ai_patches or {}).items():
        if rel.endswith(".py"):
            ok, reason = _is_safe_python_patch(fixed_content)
            if not ok:
                notes.append(f"Rejected AI patch for {rel}: {reason}")
                continue
        elif rel.endswith(".json"):
            try:
                json.loads(fixed_content)
            except json.JSONDecodeError as exc:
                notes.append(f"Rejected AI JSON patch for {rel}: {exc}")
                continue
        write_owned_file(project_id, rel, fixed_content, writer_agent="auto_repair")
        patched_files.append(rel)
        notes.append(f"AI patched {rel}")

    # 2. Targeted deterministic repairs for remaining broken checks
    for chk in failed_checks:
        name = chk.get("name", "")
        detail = chk.get("detail", "")
        if name == "JSON Spec Validation" and (workspace / "docs/API_SPEC.json").exists():
            spec_path = _safe_join(workspace, "docs/API_SPEC.json")
            try:
                json.loads(spec_path.read_text(encoding="utf-8"))
            except json.JSONDecodeError:
                repaired = json.dumps({"openapi": "3.1.0", "info": {"title": f"{project_name} API", "version": "1.0.0"}, "paths": {"/health": {"get": {"summary": "Health check"}}}}, indent=2)
                write_owned_file(project_id, "docs/API_SPEC.json", repaired, writer_agent="auto_repair")
                patched_files.append("docs/API_SPEC.json")
                notes.append("Deterministically repaired malformed docs/API_SPEC.json")
        elif name == "Responsive HTML5 Check":
            html_path = _safe_join(workspace, "frontend/index.html")
            if html_path.exists():
                txt = html_path.read_text(encoding="utf-8", errors="replace")
                changed = False
                if "<!doctype html>" not in txt.lower():
                    txt = "<!doctype html>\n" + txt
                    changed = True
                if "<head>" not in txt.lower():
                    txt = txt.replace("<html", "<html><head><title>" + html.escape(project_name) + "</title><meta name=\"viewport\" content=\"width=device-width,initial-scale=1.0\" /></head>", 1)
                    changed = True
                if 'name="viewport"' not in txt.lower():
                    txt = txt.replace("</head>", '  <meta name="viewport" content="width=device-width,initial-scale=1.0" />\n</head>', 1)
                    changed = True
                if "<title>" not in txt.lower():
                    txt = txt.replace("</head>", f"  <title>{html.escape(project_name)}</title>\n</head>", 1)
                    changed = True
                if changed:
                    write_owned_file(project_id, "frontend/index.html", txt, writer_agent="auto_repair")
                    patched_files.append("frontend/index.html")
                    notes.append("Repaired HTML5 doctype/title/viewport tags in frontend/index.html")
        elif name == "Security Static Scan":
            for py in workspace.rglob("*.py"):
                if ".git" in py.parts:
                    continue
                txt = py.read_text(encoding="utf-8", errors="ignore")
                cleaned = re.sub(r"\beval\s*\(", "ast.literal_eval(", txt)
                cleaned = re.sub(r"shell\s*=\s*True", "shell=False", cleaned)
                if cleaned != txt:
                    rel = py.relative_to(workspace).as_posix()
                    write_owned_file(project_id, rel, cleaned, writer_agent="auto_repair")
                    patched_files.append(rel)
                    notes.append(f"Sanitized unsafe call in {rel}")
        elif name == "Git Version Checkpoint":
            sha, _ = _git_commit_workspace(workspace, f"repair: initialize git repo for {project_name}")
            if sha:
                notes.append(f"Initialized git repository ({sha})")
        elif detail:
            notes.append(f"Unpatched failure in {name}: {detail[:120]}")

    commit_sha = ""
    if patched_files:
        commit_sha, _ = _git_commit_workspace(workspace, f"repair: patched {', '.join(sorted(set(patched_files)))}")

    return {
        "repair_mode": repair_mode if patched_files else "escalated",
        "files_patched": sorted(set(patched_files)),
        "git_commit_sha": commit_sha,
        "notes": notes,
    }


def _run_generated_pytest(workspace: Path) -> dict[str, Any]:
    """Runs the generated workspace's real API CRUD integration test in an isolated subprocess
    against a temporary SQLite DB with strict timeout. Never fakes a pass."""
    test_file = workspace / "tests" / "test_api_integration.py"
    if not test_file.exists():
        return {
            "name": "Backend API Integration Test",
            "passed": False,
            "detail": "tests/test_api_integration.py missing",
        }
    with tempfile.TemporaryDirectory(prefix="newstars_qa_") as tmpdir:
        env = {
            **os.environ,
            "DATABASE_URL": f"sqlite:///{(Path(tmpdir) / 'qa.db').as_posix()}",
            "PYTHONDONTWRITEBYTECODE": "1",
        }
        try:
            proc = subprocess.run(
                [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests/test_api_integration.py", "--tb=short"],
                cwd=workspace,
                env=env,
                capture_output=True,
                text=True,
                timeout=45,
            )
            tail = (proc.stdout.strip() + "\n" + proc.stderr.strip()).strip()[-420:]
            return {
                "name": "Backend API Integration Test",
                "passed": proc.returncode == 0,
                "detail": tail.replace("\n", " | ") if tail else f"pytest exit={proc.returncode}",
            }
        except subprocess.TimeoutExpired:
            return {
                "name": "Backend API Integration Test",
                "passed": False,
                "detail": "Integration test timed out after 45s",
            }
        except Exception as exc:
            return {
                "name": "Backend API Integration Test",
                "passed": False,
                "detail": f"Unable to run isolated pytest: {exc}",
            }


def run_real_qa_and_security(project_id: str) -> dict:
    """Executes genuine static, DB-wiring, frontend-backend contract, security, AND isolated
    FastAPI+SQLite CRUD integration tests. Never fabricates results."""
    workspace = settings.workspaces_dir / project_id

    def check_structure() -> dict:
        required = [
            "README.md",
            "frontend/index.html",
            "backend/database.py",
            "backend/models.py",
            "backend/main.py",
            "database/schema.sql",
            "docs/PRD.md",
            "docs/API_SPEC.json",
        ]
        missing = [r for r in required if not _safe_join(workspace, r).exists()]
        return {
            "name": "Workspace File Structure",
            "passed": len(missing) == 0,
            "detail": "All required app/DB/doc files present" if not missing else f"Missing: {missing}",
        }

    def check_ast() -> dict:
        py_files = [pf for pf in workspace.rglob("*.py") if ".git" not in pf.parts]
        py_errors: list[str] = []
        for pf in py_files:
            try:
                ast.parse(pf.read_text(encoding="utf-8"), filename=str(pf.name))
            except SyntaxError as exc:
                py_errors.append(f"{pf.relative_to(workspace).as_posix()}: {exc}")
        return {
            "name": "Python AST Syntax Check",
            "passed": len(py_errors) == 0,
            "detail": f"Parsed {len(py_files)} Python files cleanly" if not py_errors else "; ".join(py_errors),
        }

    def check_json() -> dict:
        json_files = [jf for jf in workspace.rglob("*.json") if ".git" not in jf.parts]
        json_errors: list[str] = []
        for jf in json_files:
            try:
                json.loads(jf.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                json_errors.append(f"{jf.relative_to(workspace).as_posix()}: {exc}")
        return {
            "name": "JSON Spec Validation",
            "passed": len(json_errors) == 0,
            "detail": f"Validated {len(json_files)} JSON files" if not json_errors else "; ".join(json_errors),
        }

    def check_html() -> dict:
        index_html = _safe_join(workspace, "frontend/index.html")
        if index_html.exists():
            content = index_html.read_text(encoding="utf-8")
            has_doctype = "<!doctype html>" in content.lower()
            has_title = "<title>" in content.lower()
            has_viewport = 'name="viewport"' in content.lower()
            ok = has_doctype and has_title and has_viewport
            return {
                "name": "Responsive HTML5 Check",
                "passed": ok,
                "detail": f"doctype={has_doctype}, title={has_title}, viewport={has_viewport}, size={len(content)} bytes",
            }
        return {"name": "Responsive HTML5 Check", "passed": False, "detail": "frontend/index.html not found"}

    def check_db_wiring() -> dict:
        main_py = _safe_join(workspace, "backend/main.py")
        models_py = _safe_join(workspace, "backend/models.py")
        sql_path = _safe_join(workspace, "database/schema.sql")
        if not (main_py.exists() and models_py.exists() and sql_path.exists()):
            return {"name": "Database ORM Wiring", "passed": False, "detail": "Missing main.py, models.py, or schema.sql"}
        main_txt = main_py.read_text(encoding="utf-8")
        models_txt = models_py.read_text(encoding="utf-8")
        sql_txt = sql_path.read_text(encoding="utf-8")
        in_memory_stub = bool(re.search(r"\bITEMS\s*:\s*list\[dict\]\s*=\s*\[\]", main_txt))
        uses_session = "get_db" in main_txt and "Session" in main_txt
        sql_tables = set(re.findall(r"CREATE TABLE IF NOT EXISTS\s+([a-zA-Z0-9_]+)", sql_txt, re.IGNORECASE))
        orm_tables = set(re.findall(r'__tablename__\s*=\s*["\']([a-zA-Z0-9_]+)["\']', models_txt))
        missing_orm = sorted(sql_tables - orm_tables)
        ok = not in_memory_stub and uses_session and not missing_orm and len(orm_tables) >= 2
        issues = []
        if in_memory_stub:
            issues.append("Uses in-memory ITEMS list instead of DB")
        if not uses_session:
            issues.append("FastAPI routes do not inject SQLAlchemy Session via get_db")
        if missing_orm:
            issues.append(f"SQL tables missing ORM models: {missing_orm}")
        return {
            "name": "Database ORM Wiring",
            "passed": ok,
            "detail": f"ORM tables {sorted(orm_tables)} wired to FastAPI Session" if ok else "; ".join(issues),
        }

    def check_contract() -> dict:
        index_html = _safe_join(workspace, "frontend/index.html")
        main_py = _safe_join(workspace, "backend/main.py")
        if not (index_html.exists() and main_py.exists()):
            return {"name": "Frontend-Backend API Contract", "passed": False, "detail": "Missing frontend/index.html or backend/main.py"}
        html_txt = index_html.read_text(encoding="utf-8")
        main_txt = main_py.read_text(encoding="utf-8")
        fe_routes = set(re.findall(r'["\'](/api/[a-z0-9_]+)["\']', html_txt))
        be_routes = set(re.findall(r'@app\.(?:get|post|put|patch|delete)\(\s*["\'](/api/[a-z0-9_]+)', main_txt))
        unmatched = sorted(fe_routes - be_routes)
        ok = len(unmatched) == 0 and len(be_routes) >= 1
        return {
            "name": "Frontend-Backend API Contract",
            "passed": ok,
            "detail": f"All frontend API routes matched ({sorted(fe_routes or be_routes)})" if ok else f"Unmatched frontend routes: {unmatched}",
        }

    def check_security() -> dict:
        secret_patterns = [
            r"sk-[A-Za-z0-9]{20,}",
            r"AKIA[0-9A-Z]{16}",
            r"AIza[0-9A-Za-z\-_]{35}",
            r"gsk_[A-Za-z0-9_-]{12,}",
            r"npg_[A-Za-z0-9_-]{8,}",
            r"ghp_[A-Za-z0-9]{20,}",
            r"xox[baprs]-[A-Za-z0-9-]{16,}",
        ]
        findings: list[str] = []
        for fp in workspace.rglob("*"):
            if fp.is_file() and ".git" not in fp.parts and fp.suffix in {".py", ".js", ".html", ".json", ".sql", ".md"}:
                txt = fp.read_text(encoding="utf-8", errors="ignore")
                for pat in secret_patterns:
                    if re.search(pat, txt):
                        findings.append(f"Potential secret in {fp.name}")
                if fp.suffix == ".py":
                    if re.search(r"\b(eval|exec|os\.system)\s*\(", txt):
                        findings.append(f"Unsafe eval/exec/os.system call in {fp.name}")
                    if re.search(r"pickle\.loads\s*\(", txt):
                        findings.append(f"Unsafe pickle.loads in {fp.name}")
                    if re.search(r"subprocess\.[a-zA-Z_]+\([^)]*shell\s*=\s*True", txt):
                        findings.append(f"Unsafe subprocess shell=True in {fp.name}")
                    if re.search(r'f["\']\s*(?:SELECT|INSERT|UPDATE|DELETE)\b[^"\']*\{', txt, re.IGNORECASE):
                        findings.append(f"Potential raw SQL f-string interpolation in {fp.name}")
        return {
            "name": "Security Static Scan",
            "passed": len(findings) == 0,
            "detail": "Zero leaked secrets, unsafe calls, or raw SQL interpolation" if not findings else "; ".join(findings),
        }

    def check_git() -> dict:
        has_git = (workspace / ".git").exists()
        return {
            "name": "Git Version Checkpoint",
            "passed": has_git,
            "detail": "Isolated Git repository initialized & committed" if has_git else "Git repo missing",
        }

    # Fan-out fast static/contract checks concurrently, then run isolated backend API integration test
    check_fns = [check_structure, check_ast, check_json, check_html, check_db_wiring, check_contract, check_security, check_git]
    with ThreadPoolExecutor(max_workers=len(check_fns)) as pool:
        checks = list(pool.map(lambda fn: fn(), check_fns))

    checks.append(_run_generated_pytest(workspace))

    evidence = [f"[{'PASS' if c['passed'] else 'FAIL'}] {c['name']}: {c['detail']}" for c in checks]
    passed_count = sum(1 for c in checks if c["passed"])
    failed_count = len(checks) - passed_count
    status = "PASSED" if failed_count == 0 else "FAILED"
    return {
        "status": status,
        "passed_count": passed_count,
        "failed_count": failed_count,
        "checks": checks,
        "evidence_log": "\n".join(evidence),
    }


def package_delivery_artifacts(project_id: str, project_name: str, version: int, research_md: str, test_report_md: str) -> list[dict]:
    """Creates real downloadable files on disk (including a verified .zip source bundle) and returns metadata."""
    workspace = settings.workspaces_dir / project_id
    out_dir = settings.artifacts_dir / project_id
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", project_name.lower()).strip("-") or "newstars-app"

    artifacts_meta: list[dict] = []

    def add_text_artifact(artifact_type: str, title: str, filename: str, content: str, mime: str = "text/markdown") -> None:
        dest = _safe_join(out_dir, filename)
        dest.write_text(content, encoding="utf-8")
        artifacts_meta.append({
            "artifact_type": artifact_type,
            "title": title,
            "filename": filename,
            "stored_path": str(dest),
            "mime_type": mime,
            "size_bytes": dest.stat().st_size,
            "sha256": _sha256_file(dest),
        })

    add_text_artifact("research", "Research Report", f"{slug}-research-v{version}.md", research_md)
    add_text_artifact("test_report", "QA & Security Test Report", f"{slug}-test-report-v{version}.md", test_report_md)

    for src_rel, a_type, title in [
        ("docs/PRD.md", "prd", "Product Requirements Document"),
        ("docs/ARCHITECTURE.md", "architecture", "Architecture Diagram & Spec"),
        ("docs/API_SPEC.json", "api_spec", "API Specification (JSON)"),
        ("database/schema.sql", "database", "Database Schema (SQL)"),
        ("docs/RELEASE_NOTES.md", "release_notes", "Release Notes"),
    ]:
        src = _safe_join(workspace, src_rel)
        if src.exists():
            mime = "application/json" if src_rel.endswith(".json") else "text/plain" if src_rel.endswith(".sql") else "text/markdown"
            add_text_artifact(a_type, title, f"{slug}-{src.name}", src.read_text(encoding="utf-8"), mime)

    add_text_artifact(
        "user_manual",
        "User Manual & Installation Guide",
        f"{slug}-user-manual-v{version}.md",
        (
            f"# {project_name} — User Manual & Installation Guide (v{version})\n\n"
            f"## Quick Start\n1. Extract `{slug}-source-v{version}.zip`\n"
            f"2. Run `pip install -r backend/requirements.txt`\n"
            f"3. Run `uvicorn backend.main:app --reload` inside the extracted folder\n"
            f"4. Run `pytest -q` to verify live CRUD & DB persistence\n"
            f"5. Open `frontend/index.html` in your browser\n\n"
            f"## Database\nSet `DATABASE_URL` for PostgreSQL; defaults to SQLite (`data/app.db`).\n"
        ),
    )

    zip_name = f"{slug}-source-v{version}.zip"
    zip_path = _safe_join(out_dir, zip_name)
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fp in workspace.rglob("*"):
            if fp.is_file() and ".git" not in fp.parts:
                zf.write(fp, arcname=fp.relative_to(workspace).as_posix())

    artifacts_meta.append({
        "artifact_type": "source_zip",
        "title": f"Complete Source Code Bundle (v{version})",
        "filename": zip_name,
        "stored_path": str(zip_path),
        "mime_type": "application/zip",
        "size_bytes": zip_path.stat().st_size,
        "sha256": _sha256_file(zip_path),
    })

    return artifacts_meta
