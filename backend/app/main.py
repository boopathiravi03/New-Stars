"""NEWSTARS Autonomous AI Company — FastAPI REST + WebSocket Server."""

from __future__ import annotations
from contextlib import asynccontextmanager
import ipaddress
import logging
from pathlib import Path
import re
from urllib.parse import urlsplit
from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    HTTPException,
    Request,
    UploadFile,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, Response, StreamingResponse
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import json
from sqlalchemy.orm import Session
from .agents_catalog import ROOMS
from .auth import (
    create_access_token,
    create_scoped_token,
    decode_scoped_token,
    decode_token,
    get_current_user,
    get_owned_project,
    hash_password,
    verify_password,
)
from .config import IS_VERCEL, settings
from .services.task_contract import classify_provider_kind
from .database import SessionLocal, engine, get_db, init_db
from .events import emit_event, event_hub
from .models import (
    AIAgent,
    AgentExecutionLog,
    AgentTask,
    BuildExecution,
    ContactInquiry,
    DeploymentRecord,
    Feedback,
    GeneratedArtifact,
    Meeting,
    MeetingTranscript,
    Project,
    ProjectEvent,
    ProjectRequirement,
    ProjectStage,
    Prototype,
    PrototypeVersion,
    ResearchDocument,
    Screenshot,
    TestExecution,
    User,
    UserDecision,
)
from .schemas import (
    ApproveRequest,
    AuthResponse,
    CreateProjectRequest,
    FeedbackRequest,
    LifecycleRequest,
    LoginRequest,
    MeetingAnswerRequest,
    PrototypeUpdateRequest,
    RegisterRequest,
    SubmitIdeaRequest,
)
from .services import orchestrator
from .services.blackboard import format_blackboard_context, get_agent_blackboard_slice, get_blackboard_packets
from .bot_scripts.story_moments import detect_story_moment
from .services.guardrails import GUARDRAIL_PROMPT_BLOCK, check_input_guardrail, sanitize_output_text
from .services.llm_provider import llm_provider
from .services.embeddings import embed_text
from .services.memory import (
    build_memory_context,
    build_reflections,
    ensure_pgvector_schema,
    get_memory_status,
    retrieve_memories,
    store_memory,
)
from .services.metrics import compute_flow_and_dora_metrics
from .services.storage import get_object_bytes, get_realtime_status, get_storage_status, put_object_if_configured, read_safe_text
from .services.telemetry import telemetry
from .services.team_engine import (
    assemble_team_realtime,
    classify_project_topology,
    execute_bot_realtime_action,
    run_realtime_sdlc_script,
)
import base64
import httpx
from .bot_scripts import BOT_SCRIPTS, get_bot_script
from .bot_scripts.relay_chain import (
    RELAY_STEPS,
    evaluate_bot_gate,
    get_recommended_next_from_gates,
)
from .bot_scripts.world_context import build_agent_world_context


from pydantic import BaseModel, Field


class GateActionRequest(BaseModel):
    action: str = Field(min_length=1, max_length=64)
    notes: str = Field(default="", max_length=1000)


class AgentAppearanceRequest(BaseModel):
    model_preset: str = Field(default="default", max_length=48)
    hair_style: str = Field(default="locs_swept", max_length=32)
    hair_color: str = Field(default="#3B2314", max_length=16)
    skin_tone: str = Field(default="#C6865A", max_length=16)
    eye_color: str = Field(default="#3B2A1E", max_length=16)
    outfit_style: str = Field(default="utility_hoodie", max_length=32)
    outfit_color: str = Field(default="#2F3542", max_length=16)
    secondary_color: str = Field(default="#1D4ED8", max_length=16)
    accent_color: str = Field(default="#F97316", max_length=16)
    accessory: str = Field(default="smart_glasses", max_length=32)
    expression: str = Field(default="confident", max_length=24)
    height_scale: float = Field(default=1.0, ge=0.82, le=1.18)
    width_scale: float = Field(default=1.0, ge=0.85, le=1.18)
    glb_url: str = Field(default="", max_length=500)


class StandupRequest(BaseModel):
    topic: str = Field(default="Align MVP scope, architecture, and next milestone", max_length=400)


class GitHubExportRequest(BaseModel):
    repo_owner: str = Field(min_length=1, max_length=80)
    repo_name: str = Field(min_length=1, max_length=120)
    branch: str = Field(default="newstars-export", max_length=80)
    github_token: str = Field(default="", max_length=300)


class PresentationAskRequest(BaseModel):
    question: str = Field(min_length=2, max_length=1000)
    slide_title: str = Field(default="", max_length=200)
    speaker_key: str = Field(default="ceo", max_length=48)
    meeting_id: str = Field(default="", max_length=64)


class ConferenceDebateRequest(BaseModel):
    topic: str = Field(default="MVP Scope", max_length=320)
    mode: str = Field(default="debate", max_length=32)


class ConferenceDecisionRequest(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    rationale: str = Field(default="", max_length=600)
    owner_key: str = Field(default="ceo", max_length=48)
    create_task: bool = False
    meeting_id: str = Field(default="", max_length=64)


class ContactInquiryRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    company: str = Field(default="", max_length=160)
    project_type: str = Field(default="", max_length=80)
    budget: str = Field(default="", max_length=64)
    timeline: str = Field(default="", max_length=64)
    message: str = Field(min_length=15, max_length=4000)


def _load_gate_inputs(db: Session, project: Project) -> dict:
    reqs_count = db.query(ProjectRequirement).filter(ProjectRequirement.project_id == project.id).count()
    research_doc = (
        db.query(ResearchDocument)
        .filter(ResearchDocument.project_id == project.id)
        .order_by(ResearchDocument.created_at.desc())
        .first()
    )
    first_meeting = (
        db.query(Meeting)
        .filter(Meeting.project_id == project.id, Meeting.meeting_type == "FIRST_MEETING")
        .order_by(Meeting.created_at.desc())
        .first()
    )
    stages = db.query(ProjectStage).filter(ProjectStage.project_id == project.id).all()
    stages_map = {s.stage_key: s.status for s in stages}
    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    builds_count = db.query(BuildExecution).filter(BuildExecution.project_id == project.id).count()
    latest_test = (
        db.query(TestExecution)
        .filter(TestExecution.project_id == project.id)
        .order_by(TestExecution.executed_at.desc())
        .first()
    )
    artifacts_count = db.query(GeneratedArtifact).filter(GeneratedArtifact.project_id == project.id).count()
    uploads_count = db.query(Screenshot).filter(Screenshot.project_id == project.id).count()
    return {
        "project": project,
        "reqs_count": reqs_count,
        "research_doc": research_doc,
        "first_meeting": first_meeting,
        "stages_map": stages_map,
        "prototype_version": proto.active_version if proto else 0,
        "builds_count": builds_count,
        "latest_test": latest_test,
        "artifacts_count": artifacts_count,
        "uploads_count": uploads_count,
    }


class AgentChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


class TeamActionRequest(BaseModel):
    hint_text: str = Field(default="", max_length=2000)
    initiated_by: str = Field(default="ceo", max_length=64)


def _sync_team_roster_in_db() -> None:
    """Idempotently syncs all existing projects to the current 13-person roster
    (renaming specialists and adding Co-Founder Sarika inside the CEO Cabin)."""
    from .agents_catalog import AGENTS_CATALOG
    db = SessionLocal()
    try:
        projects = db.query(Project).all()
        for proj in projects:
            existing = {
                a.agent_key: a
                for a in db.query(AIAgent).filter(AIAgent.project_id == proj.id).all()
            }
            for spec in AGENTS_CATALOG:
                ak = spec["agent_key"]
                if ak in existing:
                    ag = existing[ak]
                    ag.name = spec["name"]
                    ag.role_title = spec["role_title"]
                    ag.role_description = spec["role_description"]
                    # Keep CEO & home-room desk positions aligned with CEO Cabin layout
                    old_desk = ag.desk_pos or [0, 0, 0]
                    ag.desk_pos = list(spec["desk_pos"])
                    if ag.current_room == spec["home_room"] and ag.target_pos == old_desk:
                        ag.target_pos = list(spec["desk_pos"])
                else:
                    db.add(
                        AIAgent(
                            project_id=proj.id,
                            agent_key=ak,
                            name=spec["name"],
                            role_title=spec["role_title"],
                            role_description=spec["role_description"],
                            accent_color=spec["accent_color"],
                            home_room=spec["home_room"],
                            current_room=spec["home_room"],
                            desk_pos=list(spec["desk_pos"]),
                            target_pos=list(spec["desk_pos"]),
                            state="IDLE",
                            current_task_title="Welcoming founder inside CEO Cabin" if ak == "cofounder" else "",
                            permissions=list(spec["permissions"]),
                            progress=0.0,
                        )
                    )
        db.commit()
    finally:
        db.close()


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings.ensure_dirs()
    if IS_VERCEL and not settings.is_durable_database:
        msg = (
            "DATABASE_URL is not configured on Vercel — SQLite under /tmp/newstars is ephemeral "
            "and accounts/projects/artifacts will disappear across serverless instances. Configure managed PostgreSQL."
        )
        if settings.require_durable_db:
            raise RuntimeError(msg)
        logger.warning(msg)
    init_db()
    ensure_pgvector_schema(engine)
    _sync_team_roster_in_db()
    yield


def _client_ip(request: Request) -> str:
    """Rate-limit IP resolver immune to client-spoofed X-Forwarded-For headers.
    Only trusts forwarding headers when arriving from a configured trusted proxy or Vercel edge."""
    direct_host = request.client.host if request.client else "unknown"
    if IS_VERCEL:
        vfwd = request.headers.get("x-vercel-forwarded-for", "").strip()
        if vfwd:
            return vfwd.split(",")[0].strip()
    if direct_host in settings.trusted_proxy_set:
        fwd = request.headers.get("x-forwarded-for", "")
        if fwd:
            hops = [h.strip() for h in fwd.split(",") if h.strip()]
            # Pick the rightmost hop not owned by our trusted proxy chain
            for hop in reversed(hops):
                if hop not in settings.trusted_proxy_set:
                    return hop
    return direct_host


_rate_limit_uri = settings.redis_url.strip() or "memory://"
_rate_limit_storage_opts: dict = (
    {"socket_connect_timeout": 3, "socket_timeout": 3}
    if _rate_limit_uri.startswith(("redis://", "rediss://"))
    else {}
)
limiter = Limiter(
    key_func=_client_ip,
    default_limits=[],
    storage_uri=_rate_limit_uri,
    storage_options=_rate_limit_storage_opts,
    in_memory_fallback_enabled=True,
    swallow_errors=True,
)

app = FastAPI(title="NEWSTARS Autonomous AI Company API", version="1.0.0", lifespan=lifespan)
app.state.limiter = limiter


@app.exception_handler(RateLimitExceeded)
async def _rate_limit_handler(_: Request, __: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests — please wait a moment and try again."},
    )


app.add_middleware(SlowAPIMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _serialize_project(p: Project) -> dict:
    return {
        "id": p.id,
        "owner_id": p.owner_id,
        "name": p.name,
        "tagline": p.tagline,
        "idea_text": p.idea_text,
        "reference_url": p.reference_url,
        "target_platforms": p.target_platforms,
        "current_stage": p.current_stage,
        "status": p.status,
        "health": p.health,
        "current_version": p.current_version,
        "provider_used": p.provider_used,
        "git_commit_sha": p.git_commit_sha,
        "idea_analysis": p.idea_analysis,
        "strategy_plan": p.strategy_plan,
        "created_at": p.created_at,
        "updated_at": p.updated_at,
    }


def _project_snapshot(db: Session, project: Project) -> dict:
    agents = db.query(AIAgent).filter(AIAgent.project_id == project.id).all()
    stages = db.query(ProjectStage).filter(ProjectStage.project_id == project.id).order_by(ProjectStage.order_index).all()
    tasks = db.query(AgentTask).filter(AgentTask.project_id == project.id).order_by(AgentTask.created_at.desc()).limit(60).all()
    logs = db.query(AgentExecutionLog).filter(AgentExecutionLog.project_id == project.id).order_by(AgentExecutionLog.created_at.desc()).limit(80).all()
    reqs = db.query(ProjectRequirement).filter(ProjectRequirement.project_id == project.id).all()
    research = db.query(ResearchDocument).filter(ResearchDocument.project_id == project.id).order_by(ResearchDocument.created_at.desc()).first()
    meetings = db.query(Meeting).filter(Meeting.project_id == project.id).order_by(Meeting.created_at.desc()).all()
    transcripts_by_meeting: dict[str, list[dict]] = {}
    for m in meetings:
        rows = db.query(MeetingTranscript).filter(MeetingTranscript.meeting_id == m.id).order_by(MeetingTranscript.created_at).all()
        transcripts_by_meeting[m.id] = [
            {"id": r.id, "speaker": r.speaker, "speaker_role": r.speaker_role, "content": r.content, "created_at": r.created_at}
            for r in rows
        ]
    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    proto_versions = (
        db.query(PrototypeVersion)
        .filter(PrototypeVersion.project_id == project.id)
        .order_by(PrototypeVersion.version_number.desc())
        .all()
    )
    feedback = db.query(Feedback).filter(Feedback.project_id == project.id).order_by(Feedback.created_at.desc()).all()
    tests = db.query(TestExecution).filter(TestExecution.project_id == project.id).order_by(TestExecution.executed_at.desc()).all()
    builds = db.query(BuildExecution).filter(BuildExecution.project_id == project.id).order_by(BuildExecution.created_at.desc()).all()
    artifacts = db.query(GeneratedArtifact).filter(GeneratedArtifact.project_id == project.id).order_by(GeneratedArtifact.created_at.desc()).all()
    decisions = db.query(UserDecision).filter(UserDecision.project_id == project.id).order_by(UserDecision.created_at.desc()).all()
    screenshots = db.query(Screenshot).filter(Screenshot.project_id == project.id).order_by(Screenshot.created_at.desc()).all()
    deployments = db.query(DeploymentRecord).filter(DeploymentRecord.project_id == project.id).order_by(DeploymentRecord.created_at.desc()).all()
    events = db.query(ProjectEvent).filter(ProjectEvent.project_id == project.id).order_by(ProjectEvent.created_at.desc()).limit(50).all()

    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or project.tagline or "", project.target_platforms or ["web"]
    )
    bb_packets = get_blackboard_packets(project)
    flow_metrics = compute_flow_and_dora_metrics(db, project)
    flow_metrics["llm_routing"] = llm_provider.routing_telemetry()
    gate_inputs = _load_gate_inputs(db, project)
    recommended_next = get_recommended_next_from_gates(**gate_inputs)
    relay_visited = list((project.strategy_plan or {}).get("relay_visited") or [])
    appearances = dict((project.strategy_plan or {}).get("agent_appearances") or {})
    return {
        "project": _serialize_project(project),
        "rooms": ROOMS,
        "provider": llm_provider.active_provider(),
        "team_topology": topology,
        "metrics": flow_metrics,
        "blackboard_count": len(bb_packets),
        "latest_handoffs": bb_packets[-6:],
        "relay_visited": relay_visited,
        "recommended_next": recommended_next,
        "relay_steps": RELAY_STEPS,
        "agents": [
            {
                "id": a.id,
                "agent_key": a.agent_key,
                "name": a.name,
                "role_title": a.role_title,
                "role_description": a.role_description,
                "accent_color": a.accent_color,
                "home_room": a.home_room,
                "current_room": a.current_room,
                "desk_pos": a.desk_pos,
                "target_pos": a.target_pos,
                "state": a.state,
                "current_task_title": a.current_task_title,
                "permissions": a.permissions,
                "progress": a.progress,
                "appearance": appearances.get(a.agent_key),
            }
            for a in agents
        ],
        "stages": [
            {
                "order_index": s.order_index,
                "stage_key": s.stage_key,
                "title": s.title,
                "room_key": s.room_key,
                "status": s.status,
                "summary": s.summary,
                "completed_at": s.completed_at,
            }
            for s in stages
        ],
        "tasks": [
            {
                "id": t.id,
                "agent_key": t.agent_key,
                "stage": t.stage,
                "title": t.title,
                "description": t.description,
                "status": t.status,
                "iteration": t.iteration,
                "created_at": t.created_at,
                "completed_at": t.completed_at,
            }
            for t in tasks
        ],
        "logs": [
            {"id": l.id, "agent_key": l.agent_key, "level": l.level, "message": l.message, "created_at": l.created_at}
            for l in logs
        ],
        "requirements": [
            {"id": r.id, "category": r.category, "title": r.title, "priority": r.priority, "approved": r.approved}
            for r in reqs
        ],
        "research": (
            {
                "id": research.id,
                "title": research.title,
                "provider": research.provider,
                "summary": research.summary,
                "sections": research.sections,
                "sources": research.sources,
                "approved": research.approved,
            }
            if research
            else None
        ),
        "meetings": [
            {
                "id": m.id,
                "meeting_type": m.meeting_type,
                "title": m.title,
                "status": m.status,
                "questions": m.questions,
                "summary": m.summary,
                "action_items": m.action_items,
                "transcript": transcripts_by_meeting.get(m.id, []),
                "created_at": m.created_at,
            }
            for m in meetings
        ],
        "prototype": (
            {
                "id": proto.id,
                "title": proto.title,
                "active_version": proto.active_version,
                "versions": [
                    {
                        "id": v.id,
                        "version_number": v.version_number,
                        "theme": v.theme,
                        "changelog": v.changelog,
                        "screens": v.screens,
                        "created_at": v.created_at,
                    }
                    for v in proto_versions
                ],
            }
            if proto
            else None
        ),
        "feedback": [
            {
                "id": f.id,
                "feedback_type": f.feedback_type,
                "message": f.message,
                "target_version": f.target_version,
                "status": f.status,
                "created_at": f.created_at,
            }
            for f in feedback
        ],
        "tests": [
            {
                "id": te.id,
                "version_number": te.version_number,
                "suite_name": te.suite_name,
                "status": te.status,
                "passed_count": te.passed_count,
                "failed_count": te.failed_count,
                "checks": te.checks,
                "evidence_log": te.evidence_log,
                "executed_at": te.executed_at,
            }
            for te in tests
        ],
        "builds": [
            {
                "id": b.id,
                "version_number": b.version_number,
                "status": b.status,
                "git_commit_sha": b.git_commit_sha,
                "files_generated": b.files_generated,
                "log_output": b.log_output,
                "created_at": b.created_at,
            }
            for b in builds
        ],
        "artifacts": [
            {
                "id": ar.id,
                "artifact_type": ar.artifact_type,
                "title": ar.title,
                "filename": ar.filename,
                "mime_type": ar.mime_type,
                "size_bytes": ar.size_bytes,
                "version_number": ar.version_number,
                "sha256": ar.sha256,
                "download_url": f"/api/projects/{project.id}/artifacts/{ar.id}/download",
            }
            for ar in artifacts
        ],
        "decisions": [
            {"id": d.id, "decision_type": d.decision_type, "status": d.status, "notes": d.notes, "created_at": d.created_at}
            for d in decisions
        ],
        "screenshots": [
            {"id": sc.id, "filename": sc.filename, "caption": sc.caption, "created_at": sc.created_at}
            for sc in screenshots
        ],
        "deployments": [
            {"id": dp.id, "version_number": dp.version_number, "target": dp.target, "status": dp.status, "created_at": dp.created_at}
            for dp in deployments
        ],
        "events": [
            {"id": ev.id, "event_type": ev.event_type, "agent_key": ev.agent_key, "stage": ev.stage, "message": ev.message, "created_at": ev.created_at}
            for ev in events
        ],
    }


@app.post("/api/contact", status_code=201)
@limiter.limit("6/minute")
def submit_contact_inquiry(
    request: Request,
    body: ContactInquiryRequest,
    db: Session = Depends(get_db),
):
    """Persists public /contact project briefs in PostgreSQL/SQLite."""
    email = body.email.strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    record = ContactInquiry(
        name=body.name.strip(),
        email=email,
        company=body.company.strip(),
        project_type=body.project_type.strip(),
        budget=body.budget.strip(),
        timeline=body.timeline.strip(),
        message=body.message.strip(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return {
        "id": record.id,
        "status": "received",
        "message": "Your project brief has been saved — our team will reply within 24 hours.",
    }


# ── HEALTH ──────────────────────────────────────────────────────────────────
@app.get("/api/health")
def health():
    active_p = llm_provider.active_provider()
    return {
        "status": "ok",
        "service": "NEWSTARS Autonomous AI Company",
        "database": "postgresql" if settings.is_durable_database else "sqlite",
        "database_durable": settings.is_durable_database,
        "llm_provider": active_p,
        "llm_provider_kind": classify_provider_kind(active_p),
        "llm_provider_chain": llm_provider.provider_chain(),
        "storage": get_storage_status(),
        "realtime": get_realtime_status(),
        "rate_limit_storage": "redis" if _rate_limit_uri.startswith(("redis://", "rediss://")) else "memory",
        "memory": get_memory_status(),
    }


@app.get("/api/health/live")
@limiter.limit("12/minute")
async def health_live(request: Request, db: Session = Depends(get_db)):
    """Real-time connectivity probe for the Studio Hub UI (zero secrets exposed).
    Actually pings Neon PostgreSQL, pgvector, Upstash Redis, and Backblaze B2 / Storage."""
    import time as _time
    from datetime import datetime as _dt, timezone as _tz
    from sqlalchemy import text as _sql_text
    from .models import AgentMemory as _AgentMemory
    from .services.storage import _sigv4_headers

    checks: dict[str, dict] = {}

    # 1. Database live SELECT 1 + row counts
    t0 = _time.monotonic()
    try:
        db.execute(_sql_text("SELECT 1"))
        users_n = db.query(User).count()
        projects_n = db.query(Project).count()
        memories_n = db.query(_AgentMemory).count()
        checks["database"] = {
            "ok": True,
            "engine": "postgresql" if settings.is_durable_database else "sqlite",
            "durable": settings.is_durable_database,
            "latency_ms": round((_time.monotonic() - t0) * 1000, 1),
            "counts": {"users": users_n, "projects": projects_n, "memories": memories_n},
        }
    except Exception as exc:
        checks["database"] = {
            "ok": False,
            "engine": "postgresql" if settings.is_durable_database else "sqlite",
            "durable": settings.is_durable_database,
            "latency_ms": round((_time.monotonic() - t0) * 1000, 1),
            "error": str(exc)[:120],
        }

    # 2. pgvector extension live check
    mem_status = get_memory_status()
    if settings.is_durable_database and checks["database"]["ok"]:
        try:
            row = db.execute(_sql_text("SELECT extversion FROM pg_extension WHERE extname = 'vector'")).fetchone()
            checks["pgvector"] = {
                "ok": bool(row),
                "mode": mem_status["mode"],
                "version": str(row[0]) if row else None,
                "embedding_provider": mem_status["embedding_provider"],
            }
        except Exception as exc:
            checks["pgvector"] = {"ok": False, "mode": mem_status["mode"], "error": str(exc)[:120]}
    else:
        checks["pgvector"] = {
            "ok": False,
            "mode": mem_status["mode"],
            "version": None,
            "embedding_provider": mem_status["embedding_provider"],
            "detail": "SQLite local mode — pgvector runs on Neon PostgreSQL",
        }

    # 3. Upstash Redis live PING
    if settings.redis_url.strip():
        t1 = _time.monotonic()
        try:
            import redis.asyncio as aioredis  # type: ignore[import-not-found]
            rc = aioredis.from_url(settings.redis_url.strip(), socket_connect_timeout=4, socket_timeout=4)
            try:
                pong = await rc.ping()
            finally:
                await rc.aclose()
            checks["redis"] = {
                "ok": bool(pong),
                "mode": "upstash-redis",
                "latency_ms": round((_time.monotonic() - t1) * 1000, 1),
            }
        except Exception as exc:
            checks["redis"] = {
                "ok": False,
                "mode": "upstash-redis",
                "latency_ms": round((_time.monotonic() - t1) * 1000, 1),
                "error": str(exc)[:120],
            }
    else:
        checks["redis"] = {"ok": False, "mode": "memory", "detail": "REDIS_URL not configured"}

    # 4. Backblaze B2 / S3 / Vercel Blob live probe (signed HEAD — zero writes/deletes)
    st_info = get_storage_status()
    if settings.s3_configured:
        t2 = _time.monotonic()
        try:
            url, headers = _sigv4_headers(
                "HEAD",
                settings.s3_endpoint_url.strip(),
                settings.s3_bucket.strip(),
                "health/_live_probe",
                b"",
                settings.s3_access_key_id.strip(),
                settings.s3_secret_access_key.strip(),
                settings.resolved_s3_region,
            )
            async with httpx.AsyncClient(timeout=httpx.Timeout(6.0, connect=4.0)) as client:
                resp = await client.head(url, headers=headers)
            # 200 or 404 confirms valid auth & reachable private bucket; 403/5xx indicates failure
            ok_b2 = resp.status_code in {200, 404}
            checks["storage"] = {
                "ok": ok_b2,
                "mode": st_info["mode"],
                "bucket": settings.s3_bucket.strip(),
                "http_status": resp.status_code,
                "latency_ms": round((_time.monotonic() - t2) * 1000, 1),
            }
        except Exception as exc:
            checks["storage"] = {
                "ok": False,
                "mode": st_info["mode"],
                "latency_ms": round((_time.monotonic() - t2) * 1000, 1),
                "error": str(exc)[:120],
            }
    elif settings.blob_read_write_token.strip():
        checks["storage"] = {"ok": True, "mode": "vercel-blob", "detail": "BLOB_READ_WRITE_TOKEN configured"}
    else:
        checks["storage"] = {"ok": not IS_VERCEL, "mode": st_info["mode"], "detail": st_info["detail"]}

    # 5. Active LLM Provider summary
    active_p = llm_provider.active_provider()
    checks["llm"] = {
        "ok": active_p != "local-engine",
        "provider": active_p,
        "provider_kind": classify_provider_kind(active_p),
        "chain": llm_provider.provider_chain(),
    }

    core_ok = checks["database"]["ok"] and (not settings.redis_url.strip() or checks["redis"]["ok"]) and (not settings.s3_configured or checks["storage"]["ok"])
    return {
        "all_ok": core_ok,
        "checked_at": _dt.now(_tz.utc).isoformat(),
        "checks": checks,
    }


# ── AUTH ────────────────────────────────────────────────────────────────────
@app.post("/api/auth/register", response_model=AuthResponse)
@limiter.limit("10/minute")
def register(request: Request, body: RegisterRequest, db: Session = Depends(get_db)):
    email = body.email.lower().strip()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="Email is already registered")
    user = User(name=body.name.strip(), email=email, password_hash=hash_password(body.password), role="founder")
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user.id, user.email, user.role)
    return AuthResponse(access_token=token, user={"id": user.id, "name": user.name, "email": user.email, "role": user.role})


@app.post("/api/auth/login", response_model=AuthResponse)
@limiter.limit("20/minute")
def login(request: Request, body: LoginRequest, db: Session = Depends(get_db)):
    email = body.email.lower().strip()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user.id, user.email, user.role)
    return AuthResponse(access_token=token, user={"id": user.id, "name": user.name, "email": user.email, "role": user.role})


@app.get("/api/auth/me")
def me(user: User = Depends(get_current_user)):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}


# ── PROJECTS ────────────────────────────────────────────────────────────────
@app.get("/api/projects")
def list_projects(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Project).filter(Project.owner_id == user.id).order_by(Project.updated_at.desc()).all()
    return {"projects": [_serialize_project(p) for p in rows]}


@app.post("/api/projects", status_code=201)
async def create_project(body: CreateProjectRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = Project(
        owner_id=user.id,
        name=body.name.strip(),
        tagline=body.tagline.strip(),
        target_platforms=body.target_platforms or ["web"],
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    await orchestrator.bootstrap_project(db, project)
    return _project_snapshot(db, project)


@app.get("/api/projects/{project_id}")
def get_project_detail(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    return _project_snapshot(db, project)


# ── WORKFLOW STAGES ─────────────────────────────────────────────────────────
@app.post("/api/projects/{project_id}/idea")
async def submit_idea(project_id: str, body: SubmitIdeaRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    if project.status == "PAUSED":
        raise HTTPException(status_code=409, detail="Project is paused. Resume before running actions.")
    await orchestrator.run_idea_and_research(db, project, body.idea_text, body.reference_url, body.target_platforms)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/research/approve")
async def approve_research(project_id: str, body: ApproveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    if not body.approved:
        db.add(UserDecision(project_id=project.id, user_id=user.id, decision_type="RESEARCH_APPROVAL", status="REJECTED", notes=body.notes))
        db.commit()
        return _project_snapshot(db, project)
    await orchestrator.approve_research_and_open_meeting(db, project, body.notes)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/meetings/{meeting_id}/answers")
async def submit_meeting_answers(
    project_id: str,
    meeting_id: str,
    body: MeetingAnswerRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id, Meeting.project_id == project.id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    await orchestrator.submit_meeting_answers_and_plan(db, project, meeting, body.answers)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/plan/approve")
async def approve_plan(project_id: str, body: ApproveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    await orchestrator.approve_plan_and_create_prototype(db, project, body.notes)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/prototype/update")
async def update_prototype(project_id: str, body: PrototypeUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    await orchestrator.update_prototype_theme(db, project, body.theme, body.change_request)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/prototype/{version_number}/preview-token")
def issue_preview_token(
    project_id: str,
    version_number: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    tok, ttl = create_scoped_token(user.id, user.role, scope="preview", resource_id=f"{project.id}:{version_number}", ttl_seconds=120)
    return {"preview_token": tok, "expires_in": ttl}


@app.get("/api/projects/{project_id}/prototype/{version_number}", response_class=HTMLResponse)
def get_prototype_html(
    project_id: str,
    version_number: int,
    preview_token: str = "",
    token: str = "",
    request: Request = None,
    db: Session = Depends(get_db),
):
    # Accept Authorization: Bearer OR short-lived scoped ?preview_token= (NEVER long-lived session JWT in URL)
    if token:
        raise HTTPException(
            status_code=401,
            detail="Session JWTs are not accepted in URL query parameters; request /preview-token instead",
        )
    if preview_token:
        payload = decode_scoped_token(preview_token, expected_scope="preview", expected_resource_id=f"{project_id}:{version_number}")
    else:
        auth_h = request.headers.get("authorization", "") if request is not None else ""
        if not auth_h.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Authentication token required")
        payload = decode_token(auth_h[7:].strip())
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    project = get_owned_project(project_id, user, db)
    pv = (
        db.query(PrototypeVersion)
        .filter(PrototypeVersion.project_id == project.id, PrototypeVersion.version_number == version_number)
        .first()
    )
    if not pv:
        raise HTTPException(status_code=404, detail="Prototype version not found")
    return HTMLResponse(content=pv.html_content)


@app.post("/api/projects/{project_id}/develop")
async def trigger_development(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    next_ver = max(project.current_version, 0) + 1
    await orchestrator.run_development_and_testing(db, project, iteration=next_ver)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/feedback")
async def submit_feedback(project_id: str, body: FeedbackRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    await orchestrator.process_feedback_iteration(db, project, body.feedback_type, body.message)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/deliver")
async def approve_final_delivery(project_id: str, body: ApproveRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    if not body.approved:
        raise HTTPException(status_code=400, detail="Explicit human approval is required for final release packaging.")
    await orchestrator.finalize_delivery(db, project, body.notes)
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/lifecycle")
async def lifecycle_action(project_id: str, body: LifecycleRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    if body.action == "pause":
        project.status = "PAUSED"
    elif body.action == "resume":
        project.status = "ACTIVE"
    elif body.action == "cancel":
        project.status = "CANCELLED"
    elif body.action == "restart":
        project.status = "ACTIVE"
        project.current_stage = "IDEA_DISCOVERY"
        project.current_version = 0
        for st in db.query(ProjectStage).filter(ProjectStage.project_id == project.id).all():
            st.status = "ACTIVE" if st.stage_key == "IDEA_DISCOVERY" else "LOCKED"
    db.commit()
    await emit_event(db, project.id, f"project.{body.action}", f"Project lifecycle updated to {project.status}.", agent_key="ceo", stage=project.current_stage)
    return _project_snapshot(db, project)


# ── SECURE FILE UPLOAD (DOCUMENTS / SCREENSHOTS) ────────────────────────────
@app.post("/api/projects/{project_id}/uploads")
async def upload_project_file(
    project_id: str,
    file: UploadFile = File(...),
    caption: str = Form(""),
    auto_analyze: bool = False,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    allowed = {".png", ".jpg", ".jpeg", ".webp", ".txt", ".md", ".pdf", ".json"}
    orig_name = Path(file.filename or "upload.bin").name
    ext = Path(orig_name).suffix.lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"File type {ext} not allowed")
    safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", orig_name)[:120]
    proj_dir = settings.uploads_dir / project.id
    proj_dir.mkdir(parents=True, exist_ok=True)
    data = await file.read()
    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 5MB limit")
    dest = proj_dir / safe_name
    dest.write_bytes(data)
    remote_ref = await put_object_if_configured(
        f"uploads/{project.id}/{safe_name}",
        data,
        content_type=file.content_type or "application/octet-stream",
    )
    stored_ref = remote_ref or str(dest)

    sc = Screenshot(project_id=project.id, filename=safe_name, stored_path=stored_ref, caption=caption[:280])
    db.add(sc)
    db.commit()
    await emit_event(db, project.id, "upload.received", f"Uploaded file '{safe_name}' ({len(data)} bytes).", agent_key="ba", stage=project.current_stage)

    # Auto-extract text briefs (.txt/.md/.json) right into Idea Discovery when uploaded inside bot chat!
    if auto_analyze and ext in {".txt", ".md", ".json"} and len(data) > 0:
        extracted = data.decode("utf-8", errors="ignore").strip()
        if len(extracted) >= 10:
            brief = extracted[:4000]
            plan = dict(project.strategy_plan or {})
            plan["ceo_brief_confirmed"] = True
            project.strategy_plan = plan
            db.commit()
            if project.current_stage == "IDEA_DISCOVERY":
                await orchestrator.run_idea_and_research(
                    db, project, brief, project.reference_url or "", project.target_platforms or ["web", "saas"]
                )
            else:
                project.idea_text = brief
                db.commit()
    elif auto_analyze and caption.strip() and len(caption.strip()) >= 10 and project.current_stage == "IDEA_DISCOVERY":
        await orchestrator.run_idea_and_research(
            db, project, caption.strip(), project.reference_url or "", project.target_platforms or ["web", "saas"]
        )

    return _project_snapshot(db, project)


# ── REAL ARTIFACT DOWNLOADS (scoped ticket tokens, no session JWT in URLs) ──
@app.post("/api/projects/{project_id}/artifacts/{artifact_id}/download-token")
def issue_artifact_download_token(
    project_id: str,
    artifact_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    art = (
        db.query(GeneratedArtifact)
        .filter(GeneratedArtifact.id == artifact_id, GeneratedArtifact.project_id == project.id)
        .first()
    )
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")
    tok, ttl = create_scoped_token(user.id, user.role, scope="download", resource_id=f"{project.id}:{art.id}", ttl_seconds=120)
    return {
        "dl_token": tok,
        "expires_in": ttl,
        "url": f"/api/projects/{project.id}/artifacts/{art.id}/download?dl_token={tok}",
    }


@app.get("/api/projects/{project_id}/artifacts/{artifact_id}/download")
async def download_artifact(
    project_id: str,
    artifact_id: str,
    dl_token: str = "",
    token: str = "",
    request: Request = None,
    db: Session = Depends(get_db),
):
    if token:
        raise HTTPException(
            status_code=401,
            detail="Session JWTs are not accepted in download URLs; request /download-token instead",
        )
    if dl_token:
        payload = decode_scoped_token(dl_token, expected_scope="download", expected_resource_id=f"{project_id}:{artifact_id}")
    else:
        auth_h = request.headers.get("authorization", "") if request is not None else ""
        if not auth_h.lower().startswith("bearer "):
            raise HTTPException(status_code=401, detail="Authentication token required")
        payload = decode_token(auth_h[7:].strip())
    user = db.query(User).filter(User.id == payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    project = get_owned_project(project_id, user, db)
    art = db.query(GeneratedArtifact).filter(GeneratedArtifact.id == artifact_id, GeneratedArtifact.project_id == project.id).first()
    if not art:
        raise HTTPException(status_code=404, detail="Artifact not found")
    if art.stored_path.startswith(("s3://", "https://")):
        blob = await get_object_bytes(art.stored_path)
        if blob is None:
            raise HTTPException(status_code=404, detail="Remote artifact unavailable")
        safe_fn = re.sub(r"[^a-zA-Z0-9._-]", "_", art.filename)
        return Response(
            content=blob,
            media_type=art.mime_type,
            headers={"Content-Disposition": f'attachment; filename="{safe_fn}"'},
        )
    path = Path(art.stored_path).resolve()
    allowed_root = settings.artifacts_dir.resolve()
    if allowed_root not in path.parents or not path.exists():
        raise HTTPException(status_code=404, detail="Artifact file unavailable")
    return FileResponse(path=path, filename=art.filename, media_type=art.mime_type)


# ── PERSISTED EVENT CURSOR POLLING (multi-instance safe) ────────────────────
@app.get("/api/projects/{project_id}/events")
def list_project_events(
    project_id: str,
    since_id: str = "",
    limit: int = 50,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    bounded = max(1, min(limit, 200))
    query = db.query(ProjectEvent).filter(ProjectEvent.project_id == project.id)
    if since_id:
        anchor = (
            db.query(ProjectEvent)
            .filter(ProjectEvent.project_id == project.id, ProjectEvent.id == since_id)
            .first()
        )
        if anchor:
            query = query.filter(ProjectEvent.created_at > anchor.created_at)
    rows = query.order_by(ProjectEvent.created_at.asc()).limit(bounded).all()
    return {
        "events": [
            {
                "id": e.id,
                "event_type": e.event_type,
                "project_id": e.project_id,
                "agent_key": e.agent_key,
                "stage": e.stage,
                "message": e.message,
                "payload": e.payload or {},
                "created_at": e.created_at,
            }
            for e in rows
        ],
        "last_id": rows[-1].id if rows else since_id,
    }


# ── BLACKBOARD & DORA/FLOW METRICS ──────────────────────────────────────────
@app.get("/api/projects/{project_id}/blackboard")
def get_project_blackboard(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    packets = get_blackboard_packets(project)
    return {"count": len(packets), "packets": packets}


@app.get("/api/projects/{project_id}/metrics")
def get_project_metrics(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    data = compute_flow_and_dora_metrics(db, project)
    data["llm_routing"] = llm_provider.routing_telemetry()
    return data


# ── DYNAMIC SDLC TEAM TOPOLOGY & REAL-TIME EXECUTION ────────────────────────
@app.get("/api/projects/{project_id}/team")
def get_project_team(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    project = get_owned_project(project_id, user, db)
    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or project.tagline or "", project.target_platforms or ["web"]
    )
    return {"team_topology": topology}


@app.post("/api/projects/{project_id}/team/assemble")
async def assemble_project_team(
    project_id: str,
    body: TeamActionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    await assemble_team_realtime(
        db,
        project,
        hint_text=body.hint_text,
        triggered_by=body.initiated_by if body.initiated_by in BOT_SCRIPTS else "ceo",
        emit_ws=True,
    )
    return _project_snapshot(db, project)


@app.post("/api/projects/{project_id}/team/execute")
async def execute_project_team_script(
    project_id: str,
    body: TeamActionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    result = await run_realtime_sdlc_script(
        db,
        project,
        hint_text=body.hint_text,
        initiated_by=body.initiated_by if body.initiated_by in BOT_SCRIPTS else "ceo",
        step_delay=0.05,
    )
    snap = _project_snapshot(db, project)
    snap["execution"] = result
    return snap


# ── HUMAN-LIKE DIRECT AGENT CHAT & SCRIPTS ──────────────────────────────────
@app.get("/api/projects/{project_id}/scripts")
def list_bot_scripts(project_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    get_owned_project(project_id, user, db)
    return {"scripts": [s.to_public_dict() for s in BOT_SCRIPTS.values()]}


@app.get("/api/projects/{project_id}/agents/{agent_key}/script")
def get_agent_script(project_id: str, agent_key: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    get_owned_project(project_id, user, db)
    script = get_bot_script(agent_key)
    if not script:
        raise HTTPException(status_code=404, detail="Bot script not found")
    return script.to_public_dict()


@app.patch("/api/projects/{project_id}/agents/{agent_key}/appearance")
async def update_agent_appearance(
    project_id: str,
    agent_key: str,
    body: AgentAppearanceRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Customize an agent's 3D character appearance without changing its AI identity or role."""
    project = get_owned_project(project_id, user, db)
    agent = db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    glb = body.glb_url.strip()
    if glb:
        if glb.startswith("/"):
            if glb.startswith("//") or ".." in glb or not glb.startswith("/models/"):
                raise HTTPException(status_code=400, detail="Local GLB asset paths must reside inside /models/ without traversal")
            if not glb.lower().endswith((".glb", ".gltf")):
                raise HTTPException(status_code=400, detail="Asset must be a .glb or .gltf file")
        else:
            if not settings.allow_external_glb_urls:
                raise HTTPException(
                    status_code=400,
                    detail="External GLB URLs are disabled for security. Use local /models/*.gltf assets or set ALLOW_EXTERNAL_GLB_URLS=true.",
                )
            parsed_url = urlsplit(glb)
            host = (parsed_url.hostname or "").lower()
            if parsed_url.scheme != "https" or not host or host in {"localhost", "127.0.0.1", "0.0.0.0", "::1"}:
                raise HTTPException(status_code=400, detail="External GLB URL must use HTTPS and a public hostname")
            try:
                ip_obj = ipaddress.ip_address(host)
                if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
                    raise HTTPException(status_code=400, detail="Private/reserved IP hosts are not allowed for GLB assets")
            except ValueError:
                pass

    plan = dict(project.strategy_plan or {})
    appearances = dict(plan.get("agent_appearances") or {})
    payload = body.model_dump()
    payload["glb_url"] = glb
    appearances[agent_key] = payload
    plan["agent_appearances"] = appearances
    project.strategy_plan = plan
    db.commit()

    await emit_event(
        db,
        project.id,
        "agent.appearance_updated",
        f"Updated 3D character model for {agent.name}.",
        agent_key=agent_key,
        stage=project.current_stage,
        payload={"preset": body.model_preset},
    )
    return {"agent_key": agent_key, "appearance": payload, "snapshot": _project_snapshot(db, project)}


@app.get("/api/projects/{project_id}/agents/{agent_key}/chat")
def get_agent_chat_history(
    project_id: str,
    agent_key: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    agent = db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    rows = (
        db.query(AgentExecutionLog)
        .filter(
            AgentExecutionLog.project_id == project.id,
            AgentExecutionLog.agent_key == agent_key,
            AgentExecutionLog.level.in_(["chat_user", "chat_agent"]),
        )
        .order_by(AgentExecutionLog.created_at.asc())
        .all()
    )
    messages = [
        {
            "id": r.id,
            "role": "user" if r.level == "chat_user" else "agent",
            "speaker": user.name if r.level == "chat_user" else agent.name,
            "content": r.message,
            "created_at": r.created_at,
        }
        for r in rows
    ]
    script = get_bot_script(agent_key)
    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    active_p = llm_provider.active_provider()
    return {
        "agent_key": agent_key,
        "agent_name": agent.name,
        "provider": active_p,
        "provider_kind": classify_provider_kind(active_p),
        "gate": gate,
        # STRICT GATE: next_person is null until this bot's real work is complete!
        "next_person": gate["next_person"],
        "script": script.to_public_dict() if script else None,
        "messages": messages,
    }


@app.post("/api/projects/{project_id}/agents/{agent_key}/gate-action")
async def execute_agent_gate_action(
    project_id: str,
    agent_key: str,
    body: GateActionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Lightweight inline action endpoint executed directly from inside a bot's chat widget."""
    project = get_owned_project(project_id, user, db)
    agent = db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    action = body.action.strip().lower()
    plan = dict(project.strategy_plan or {})
    note_msg = ""

    if action == "confirm_ceo_vision":
        plan["ceo_brief_confirmed"] = True
        project.strategy_plan = plan
        agent.state = "COMPLETED"
        note_msg = "Vision confirmed by Siva (CEO)."
    elif action == "confirm_cofounder":
        plan["cofounder_confirmed"] = True
        project.strategy_plan = plan
        agent.state = "COMPLETED"
        note_msg = "Co-Founder vision aligned with Sarika."
    elif action == "confirm_schema":
        plan["db_confirmed"] = True
        project.strategy_plan = plan
        agent.state = "COMPLETED"
        note_msg = "Database schema confirmed by Prajith."
    elif action == "approve_prototype":
        plan["prototype_approved"] = True
        project.strategy_plan = plan
        agent.state = "COMPLETED"
        note_msg = "Prototype approved with Samiksha — ready to build."
    elif action == "approve_security":
        plan["security_approved"] = True
        project.strategy_plan = plan
        agent.state = "COMPLETED"
        note_msg = "Security audit signed off by Kavin Kumar."
    elif action == "run_qa":
        from .services.workspace_builder import run_real_qa_and_security
        qa_result = run_real_qa_and_security(project.id)
        te = TestExecution(
            project_id=project.id,
            version_number=max(project.current_version, 1),
            suite_name=f"Inline QA Check v{max(project.current_version, 1)}",
            status=qa_result["status"],
            passed_count=qa_result["passed_count"],
            failed_count=qa_result["failed_count"],
            checks=qa_result["checks"],
            evidence_log=qa_result["evidence_log"],
        )
        db.add(te)
        agent.state = "COMPLETED" if qa_result["status"] == "PASSED" else "FAILED"
        note_msg = f"QA checks {qa_result['status']} ({qa_result['passed_count']} passed / {qa_result['failed_count']} failed)."
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported gate action: {action}")

    db.add(AgentExecutionLog(project_id=project.id, agent_key=agent_key, level="chat_agent", message=f"**Completed:** {note_msg}"))
    db.commit()

    await emit_event(db, project.id, "agent.completed", note_msg, agent_key=agent_key, stage=project.current_stage, payload={"gate_action": action})
    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    return {"snapshot": _project_snapshot(db, project), "gate": gate, "message": note_msg}


async def _chat_with_agent_impl(
    project_id: str,
    agent_key: str,
    body: AgentChatRequest,
    user: User,
    db: Session,
):
    project = get_owned_project(project_id, user, db)
    agent = db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    user_msg = body.message.strip()
    user_log = AgentExecutionLog(
        project_id=project.id,
        agent_key=agent_key,
        level="chat_user",
        message=user_msg,
    )
    db.add(user_log)
    db.commit()
    db.refresh(user_log)

    prior = (
        db.query(AgentExecutionLog)
        .filter(
            AgentExecutionLog.project_id == project.id,
            AgentExecutionLog.agent_key == agent_key,
            AgentExecutionLog.level.in_(["chat_user", "chat_agent"]),
        )
        .order_by(AgentExecutionLog.created_at.asc())
        .all()
    )
    # Exclude the current user_msg just committed above so history holds ONLY prior turns
    history = [
        {"role": "user" if r.level == "chat_user" else "agent", "content": r.message}
        for r in prior[-13:-1]
    ]

    latest_test = (
        db.query(TestExecution)
        .filter(TestExecution.project_id == project.id)
        .order_by(TestExecution.executed_at.desc())
        .first()
    )
    # Check input guardrail & prerequisite flow gate BEFORE executing any real-time action!
    guardrail_verdict = check_input_guardrail(user_msg, agent.name, agent.role_title, project.name)
    story = detect_story_moment(user_msg, agent.name, project.name, project.idea_text or project.tagline or "") if guardrail_verdict.allowed else None
    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    if not guardrail_verdict.allowed:
        executed_action = None
    elif story is not None:
        executed_action = {
            "type": "story_moment",
            "summary": story.action_summary,
            "moment_id": story.moment_id,
            "title": story.title,
            "badge": story.badge,
            "prop": story.prop,
        }
    elif gate.get("is_blocked"):
        executed_action = None
    else:
        executed_action = await execute_bot_realtime_action(db, project, agent, user_msg)

    all_agents = db.query(AIAgent).filter(AIAgent.project_id == project.id).all()
    all_stages = (
        db.query(ProjectStage)
        .filter(ProjectStage.project_id == project.id)
        .order_by(ProjectStage.order_index.asc())
        .all()
    )
    builds_count = db.query(BuildExecution).filter(BuildExecution.project_id == project.id).count()
    artifacts_count = db.query(GeneratedArtifact).filter(GeneratedArtifact.project_id == project.id).count()
    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    research_doc = (
        db.query(ResearchDocument)
        .filter(ResearchDocument.project_id == project.id)
        .order_by(ResearchDocument.created_at.desc())
        .first()
    )
    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or project.tagline or "", project.target_platforms or ["web"]
    )
    bb_ctx = format_blackboard_context(get_agent_blackboard_slice(project, agent_key))
    query_vec = await embed_text(user_msg)
    memory_ctx = build_memory_context(db, project.id, agent_key, user_msg, query_embedding=query_vec)
    enriched_ctx = f"{bb_ctx}\n\n{memory_ctx}" if bb_ctx else memory_ctx
    world_ctx = build_agent_world_context(
        agent=agent,
        all_agents=all_agents,
        stages=all_stages,
        project=project,
        topology=topology,
        latest_test=latest_test,
        builds_count=builds_count,
        artifacts_count=artifacts_count,
        prototype_version=proto.active_version if proto else 0,
        research_summary=research_doc.summary if research_doc else "",
        blackboard_summary=enriched_ctx,
    )

    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    next_person = gate["next_person"]  # STRICT: None until is_done == True!

    # Record founder's guided relay visit only once that bot's step is genuinely completed
    plan = dict(project.strategy_plan or {})
    visited = list(plan.get("relay_visited") or [])
    if gate["is_done"] and agent_key not in visited:
        visited.append(agent_key)
        plan["relay_visited"] = visited
        project.strategy_plan = plan
        db.commit()

    reply_text, suggestions, provider_used = await llm_provider.chat_with_agent(
        agent_key=agent.agent_key,
        agent_name=agent.name,
        role_title=agent.role_title,
        role_description=agent.role_description,
        project_name=project.name,
        project_stage=project.current_stage,
        idea_text=project.idea_text,
        idea_analysis=project.idea_analysis or {},
        current_version=project.current_version,
        user_message=user_msg,
        history=history,
        latest_test_status=latest_test.status if latest_test else "",
        blackboard_context=bb_ctx,
        world_context=world_ctx,
        next_person=next_person,
        gate_info=gate,
    )

    if story is not None:
        reply_text = f"{story.reply_addon}\n\n**Live in Office:** {story.action_summary}"
        suggestions = story.suggestions
    elif executed_action and executed_action.get("type") in {"sdlc_script_executed", "team_assembled", "handoff", "task_created"}:
        reply_text = f"{reply_text}\n\n**Executed live:** {executed_action['summary']}"

    agent_log = AgentExecutionLog(
        project_id=project.id,
        agent_key=agent_key,
        level="chat_agent",
        message=reply_text,
    )
    db.add(agent_log)
    # Mark agent as collaborating so the 3D character visibly gestures while talking
    if agent.state == "IDLE":
        agent.state = "COLLABORATING"
    db.commit()
    db.refresh(agent_log)
    try:
        await store_memory(db, project.id, agent_key, "chat_user", user_msg, importance=0.72)
        await store_memory(db, project.id, agent_key, "chat_agent", reply_text, importance=0.55)
    except Exception as mem_exc:
        logger.warning("Non-fatal memory store skipped: %s", mem_exc)

    await emit_event(
        db,
        project.id,
        "agent.progress",
        f"{agent.name} replied to {user.name}.",
        agent_key=agent_key,
        stage=project.current_stage,
        payload={"chat": True, "action": executed_action["type"] if executed_action else None},
    )

    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or project.tagline or "", project.target_platforms or ["web"]
    )

    return {
        "agent_key": agent_key,
        "agent_name": agent.name,
        "provider": provider_used,
        "provider_kind": classify_provider_kind(provider_used),
        "failover_attempts": llm_provider.last_failover_attempts(),
        "suggestions": suggestions,
        "executed_action": executed_action,
        "team_topology": topology,
        "gate": gate,
        "next_person": next_person,
        "relay_visited": visited,
        "reply": {
            "id": agent_log.id,
            "role": "agent",
            "speaker": agent.name,
            "content": agent_log.message,
            "created_at": agent_log.created_at,
        },
        "user_message": {
            "id": user_log.id,
            "role": "user",
            "speaker": user.name,
            "content": user_log.message,
            "created_at": user_log.created_at,
        },
    }


@app.post("/api/projects/{project_id}/agents/{agent_key}/chat")
@limiter.limit("30/minute")
async def chat_with_agent(
    request: Request,
    project_id: str,
    agent_key: str,
    body: AgentChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return await _chat_with_agent_impl(project_id, agent_key, body, user, db)


@app.post("/api/projects/{project_id}/agents/{agent_key}/chat/stream")
@limiter.limit("30/minute")
async def stream_chat_with_agent(
    request: Request,
    project_id: str,
    agent_key: str,
    body: AgentChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """TRUE provider-level SSE streaming endpoint: forwards live tokens directly from
    Gemini/Groq/OpenAI/Ollama as they arrive, falling back honestly to local-engine."""
    project = get_owned_project(project_id, user, db)
    agent = db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    user_msg = body.message.strip()
    if not user_msg:
        raise HTTPException(status_code=400, detail="Empty message")

    user_log = AgentExecutionLog(project_id=project.id, agent_key=agent_key, level="chat_user", message=user_msg)
    db.add(user_log)
    db.commit()
    db.refresh(user_log)

    prior = (
        db.query(AgentExecutionLog)
        .filter(
            AgentExecutionLog.project_id == project.id,
            AgentExecutionLog.agent_key == agent_key,
            AgentExecutionLog.level.in_(["chat_user", "chat_agent"]),
        )
        .order_by(AgentExecutionLog.created_at.asc())
        .all()
    )
    history = [{"role": "user" if r.level == "chat_user" else "agent", "content": r.message} for r in prior[-13:-1]]

    guardrail_verdict = check_input_guardrail(user_msg, agent.name, agent.role_title, project.name)
    story = detect_story_moment(user_msg, agent.name, project.name, project.idea_text or project.tagline or "") if guardrail_verdict.allowed else None
    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    if not guardrail_verdict.allowed:
        executed_action = None
    elif story is not None:
        executed_action = {
            "type": "story_moment",
            "summary": story.action_summary,
            "moment_id": story.moment_id,
            "title": story.title,
            "badge": story.badge,
            "prop": story.prop,
        }
    elif gate.get("is_blocked"):
        executed_action = None
    else:
        executed_action = await execute_bot_realtime_action(db, project, agent, user_msg)

    gate = evaluate_bot_gate(agent_key, **_load_gate_inputs(db, project))
    next_person = gate["next_person"]
    plan = dict(project.strategy_plan or {})
    visited = list(plan.get("relay_visited") or [])
    if gate["is_done"] and agent_key not in visited:
        visited.append(agent_key)
        plan["relay_visited"] = visited
        project.strategy_plan = plan
        db.commit()

    # Build world context for live provider prompt
    all_agents = db.query(AIAgent).filter(AIAgent.project_id == project.id).all()
    all_stages = db.query(ProjectStage).filter(ProjectStage.project_id == project.id).order_by(ProjectStage.order_index.asc()).all()
    latest_test = db.query(TestExecution).filter(TestExecution.project_id == project.id).order_by(TestExecution.executed_at.desc()).first()
    builds_count = db.query(BuildExecution).filter(BuildExecution.project_id == project.id).count()
    artifacts_count = db.query(GeneratedArtifact).filter(GeneratedArtifact.project_id == project.id).count()
    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    research_doc = db.query(ResearchDocument).filter(ResearchDocument.project_id == project.id).order_by(ResearchDocument.created_at.desc()).first()
    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or project.tagline or "", project.target_platforms or ["web"]
    )
    bb_ctx = format_blackboard_context(get_agent_blackboard_slice(project, agent_key))
    query_vec = await embed_text(user_msg)
    memory_ctx = build_memory_context(db, project.id, agent_key, user_msg, query_embedding=query_vec)
    enriched_ctx = f"{bb_ctx}\n\n{memory_ctx}" if bb_ctx else memory_ctx
    world_ctx = build_agent_world_context(
        agent=agent,
        all_agents=all_agents,
        stages=all_stages,
        project=project,
        topology=topology,
        latest_test=latest_test,
        builds_count=builds_count,
        artifacts_count=artifacts_count,
        prototype_version=proto.active_version if proto else 0,
        research_summary=research_doc.summary if research_doc else "",
        blackboard_summary=enriched_ctx,
    )

    async def _finalize_and_persist(reply_text: str, suggestions: list[str], provider_used: str, real_stream: bool) -> dict:
        s_db = SessionLocal()
        try:
            proj_row = s_db.query(Project).filter(Project.id == project.id).first()
            ag_row = s_db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == agent_key).first()
            agent_log = AgentExecutionLog(project_id=project.id, agent_key=agent_key, level="chat_agent", message=reply_text)
            s_db.add(agent_log)
            if ag_row and ag_row.state == "IDLE":
                ag_row.state = "COLLABORATING"
            s_db.commit()
            s_db.refresh(agent_log)
            try:
                await store_memory(s_db, project.id, agent_key, "chat_user", user_msg, importance=0.72)
                await store_memory(s_db, project.id, agent_key, "chat_agent", reply_text, importance=0.55)
            except Exception as mem_exc:
                logger.warning("Non-fatal memory store skipped: %s", mem_exc)
            await emit_event(
                s_db,
                project.id,
                "agent.progress",
                f"{agent.name} replied to {user.name}.",
                agent_key=agent_key,
                stage=proj_row.current_stage if proj_row else project.current_stage,
                payload={"chat": True, "real_stream": real_stream, "action": executed_action["type"] if executed_action else None},
            )
            return {
                "agent_key": agent_key,
                "agent_name": agent.name,
                "provider": provider_used,
                "provider_kind": classify_provider_kind(provider_used),
                "real_stream": real_stream,
                "failover_attempts": llm_provider.last_failover_attempts(),
                "suggestions": suggestions,
                "executed_action": executed_action,
                "team_topology": topology,
                "gate": gate,
                "next_person": next_person,
                "relay_visited": visited,
                "reply": {
                    "id": agent_log.id,
                    "role": "agent",
                    "speaker": agent.name,
                    "content": agent_log.message,
                    "created_at": agent_log.created_at,
                },
                "user_message": {
                    "id": user_log.id,
                    "role": "user",
                    "speaker": user.name,
                    "content": user_log.message,
                    "created_at": user_log.created_at,
                },
            }
        finally:
            s_db.close()

    async def event_gen():
        if story is not None:
            reply_text = f"{story.reply_addon}\n\n**Live in Office:** {story.action_summary}"
            async for piece in llm_provider.stream_text_chunks(reply_text, chunk_words=3):
                yield f"data: {json.dumps({'type': 'chunk', 'text': piece})}\n\n"
            payload = await _finalize_and_persist(reply_text, story.suggestions, "story-moment", False)
            yield f"data: {json.dumps({'type': 'done', 'payload': payload}, default=str)}\n\n"
            return

        final_info: dict = {"reply": "", "suggestions": [], "provider": "local-engine", "real_stream": False}
        async for kind, val in llm_provider.stream_chat_with_agent(
            agent_key=agent.agent_key,
            agent_name=agent.name,
            role_title=agent.role_title,
            role_description=agent.role_description,
            project_name=project.name,
            project_stage=project.current_stage,
            idea_text=project.idea_text,
            idea_analysis=project.idea_analysis or {},
            current_version=project.current_version,
            user_message=user_msg,
            history=history,
            latest_test_status=latest_test.status if latest_test else "",
            blackboard_context=bb_ctx,
            world_context=world_ctx,
            next_person=next_person,
            gate_info=gate,
        ):
            if kind == "chunk":
                yield f"data: {json.dumps({'type': 'chunk', 'text': val})}\n\n"
            elif kind == "final":
                final_info = val

        reply_text = final_info["reply"]
        if executed_action and executed_action.get("type") in {"sdlc_script_executed", "team_assembled", "handoff", "task_created"}:
            suffix = f"\n\n**Executed live:** {executed_action['summary']}"
            reply_text += suffix
            yield f"data: {json.dumps({'type': 'chunk', 'text': suffix})}\n\n"

        payload = await _finalize_and_persist(
            reply_text,
            final_info["suggestions"],
            final_info["provider"],
            bool(final_info.get("real_stream")),
        )
        yield f"data: {json.dumps({'type': 'done', 'payload': payload}, default=str)}\n\n"

    return StreamingResponse(
        event_gen(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


# ── TELEMETRY, MEMORY, STANDUP, PREVIEW & GITHUB EXPORT (v2.0) ─────────────
@app.get("/api/projects/{project_id}/telemetry")
def get_project_telemetry(
    project_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    db_chat_counts = {}
    for row in db.query(AgentExecutionLog).filter(AgentExecutionLog.project_id == project.id).all():
        db_chat_counts[row.agent_key] = db_chat_counts.get(row.agent_key, 0) + 1
    return {
        "project_id": project.id,
        "runtime": telemetry.snapshot(),
        "llm_routing": llm_provider.routing_telemetry(),
        "db_log_counts_by_agent": db_chat_counts,
        "reflections": build_reflections(db, project.id),
        "top_memories": retrieve_memories(db, project.id, "ceo", project.idea_text or project.name, limit=5),
        "storage": get_storage_status(),
        "realtime": get_realtime_status(),
        "rate_limit_storage": "redis" if _rate_limit_uri.startswith(("redis://", "rediss://")) else "memory",
        "memory": get_memory_status(),
    }


@app.post("/api/projects/{project_id}/standup")
@limiter.limit("12/minute")
async def run_conference_standup(
    request: Request,
    project_id: str,
    body: StandupRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Runs a structured multi-agent Conference Room standup across 5 core leads."""
    project = get_owned_project(project_id, user, db)
    topic = body.topic.strip() or "Align MVP scope, architecture, and next milestone"
    topic_verdict = check_input_guardrail(topic, "Siva", "CEO / Project Orchestrator", project.name)
    if not topic_verdict.allowed:
        topic = "Align MVP scope, architecture, and next milestone"
    participants = ["ceo", "cofounder", "ba", "architect", "designer"]
    agents = {
        a.agent_key: a
        for a in db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key.in_(participants)).all()
    }

    reflections = build_reflections(db, project.id)
    summary_hint = "; ".join(reflections[:2])

    def fallback_turns() -> dict:
        idea = (project.idea_text or project.tagline or project.name)[:140]
        return {
            "summary": f"Core leads aligned on {project.name} around: {topic}.",
            "action_items": [
                "Finalize v1 requirements & user stories with Sakthi.",
                "Lock API contract and DB schema with Boopathi & Prajith.",
                "Validate interactive theme prototype with Samiksha.",
            ],
            "turns": [
                {"agent_key": "ceo", "statement": f"Team, our focus for {project.name} is '{topic}'. Keep scope tight so we ship a working v1 fast."},
                {"agent_key": "cofounder", "statement": f"Agreed — let's measure v1 success by real user value around {idea}."},
                {"agent_key": "ba", "statement": "I'll capture every must-have story and keep nice-to-haves cleanly parked for v2."},
                {"agent_key": "architect", "statement": "Backend stays modular (FastAPI + PostgreSQL + clear OpenAPI contract) with automated QA gates."},
                {"agent_key": "designer", "statement": "I'll make the first prototype interactive and responsive so the founder can review flows visually."},
            ],
        }

    parsed, provider_used = await llm_provider.complete_json(
        system_prompt=(
            "You orchestrate a crisp, realistic 5-person software studio standup meeting.\n"
            "Participants: ceo (Siva), cofounder (Sarika), ba (Sakthi), architect (Boopathi), designer (Samiksha).\n"
            f"{GUARDRAIL_PROMPT_BLOCK}"
            "Respond ONLY with JSON: {\"summary\": str, \"action_items\": [str, str, str], "
            "\"turns\": [{\"agent_key\": str, \"statement\": str}, ...]} — exactly 5 short, distinct, practical turns."
        ),
        user_prompt=(
            f"Project: {project.name} | Stage: {project.current_stage} | v{project.current_version}\n"
            f"Idea: {(project.idea_text or project.tagline or '')[:320]}\n"
            f"Reflections: {summary_hint}\n"
            f"Standup Topic: {topic}"
        ),
        fallback_factory=fallback_turns,
        tier="fast",
        agent_key="ceo",
    )

    turns_raw = parsed.get("turns") if isinstance(parsed.get("turns"), list) else fallback_turns()["turns"]
    meeting = Meeting(
        project_id=project.id,
        meeting_type="STANDUP",
        title=f"Standup: {topic[:120]}",
        room_key="conference",
        status="COMPLETED",
        questions=[],
        summary=str(parsed.get("summary") or f"Standup aligned on {topic}")[:400],
        action_items=[str(x)[:200] for x in (parsed.get("action_items") or [])[:5]],
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    saved_turns = []
    for item in turns_raw[:6]:
        ak = str(item.get("agent_key") or "ceo")
        ag = agents.get(ak)
        speaker = ag.name if ag else ak.upper()
        role = ag.role_title if ag else "Lead"
        statement, _ = sanitize_output_text(str(item.get("statement") or "").strip(), speaker, role, project.name, max_chars=520)
        if not statement:
            continue
        db.add(
            MeetingTranscript(
                meeting_id=meeting.id,
                speaker=speaker,
                speaker_role=role,
                content=statement,
            )
        )
        saved_turns.append({"agent_key": ak, "speaker": speaker, "role": role, "statement": statement})
    db.commit()

    await emit_event(
        db,
        project.id,
        "handoff.executed",
        f"Conference standup completed ({len(saved_turns)} leads).",
        agent_key="ceo",
        stage=project.current_stage,
        payload={"lead": "ceo", "reviewer": "architect", "standup_id": meeting.id},
    )
    return {
        "meeting_id": meeting.id,
        "topic": topic,
        "provider": provider_used,
        "summary": meeting.summary,
        "action_items": meeting.action_items,
        "turns": saved_turns,
    }


@app.get("/api/projects/{project_id}/workspace/preview")
def get_workspace_preview(
    project_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns sandboxable live HTML preview plus generated workspace file snippets."""
    project = get_owned_project(project_id, user, db)
    workspace = settings.workspaces_dir / project.id
    files = []
    preview_html = ""
    source_kind = "none"

    if workspace.exists():
        for fp in sorted(workspace.rglob("*")):
            if fp.is_file() and ".git" not in fp.parts:
                rel = fp.relative_to(workspace).as_posix()
                content = read_safe_text(fp, max_bytes=24_000)
                files.append({"path": rel, "size_bytes": fp.stat().st_size, "content": content})
                if rel == "frontend/index.html" and content:
                    preview_html = content
                    source_kind = "workspace"

    if not preview_html:
        proto_ver = (
            db.query(PrototypeVersion)
            .filter(PrototypeVersion.project_id == project.id)
            .order_by(PrototypeVersion.version_number.desc())
            .first()
        )
        if proto_ver and proto_ver.html_content:
            preview_html = proto_ver.html_content
            source_kind = f"prototype-v{proto_ver.version_number}"

    return {
        "project_id": project.id,
        "source_kind": source_kind,
        "preview_html": preview_html,
        "files": files[:40],
        "storage": get_storage_status(),
    }


@app.post("/api/projects/{project_id}/export/github")
@limiter.limit("6/minute")
async def export_workspace_to_github(
    request: Request,
    project_id: str,
    body: GitHubExportRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Exports generated workspace files to a founder's GitHub repo branch via REST API.
    The provided github_token is used strictly for this single request and NEVER persisted."""
    project = get_owned_project(project_id, user, db)
    owner = re.sub(r"[^A-Za-z0-9._-]", "", body.repo_owner.strip())
    repo = re.sub(r"[^A-Za-z0-9._-]", "", body.repo_name.strip())
    branch = re.sub(r"[^A-Za-z0-9._/-]", "", body.branch.strip()) or "newstars-export"
    if not owner or not repo:
        raise HTTPException(status_code=400, detail="Valid repo_owner and repo_name are required.")

    workspace = settings.workspaces_dir / project.id
    export_files: list[tuple[str, bytes]] = []
    if workspace.exists():
        for fp in sorted(workspace.rglob("*")):
            if fp.is_file() and ".git" not in fp.parts:
                rel = fp.relative_to(workspace).as_posix()
                export_files.append((rel, fp.read_bytes()))
    if not export_files:
        readme = f"# {project.name}\n\n{project.idea_text or project.tagline or 'Generated by NEWSTARS AI Studio.'}\n"
        export_files.append(("README.md", readme.encode("utf-8")))

    token = body.github_token.strip()
    if not token:
        return {
            "pushed": False,
            "mode": "manifest-only",
            "repo": f"{owner}/{repo}",
            "branch": branch,
            "file_count": len(export_files),
            "files": [p for p, _ in export_files[:40]],
            "message": "No GitHub token supplied — preview manifest returned. Provide a fine-grained repo token (contents:write) to push directly.",
        }

    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    base = f"https://api.github.com/repos/{owner}/{repo}"
    pushed_paths: list[str] = []
    async with httpx.AsyncClient(timeout=25.0) as client:
        repo_res = await client.get(base, headers=headers)
        if repo_res.status_code != 200:
            raise HTTPException(status_code=400, detail=f"GitHub repository check failed (HTTP {repo_res.status_code}). Verify repo name and token contents:write scope.")
        default_branch = repo_res.json().get("default_branch") or "main"

        # Ensure target branch exists (create from default_branch SHA if missing)
        ref_res = await client.get(f"{base}/git/ref/heads/{branch}", headers=headers)
        if ref_res.status_code == 404:
            base_ref = await client.get(f"{base}/git/ref/heads/{default_branch}", headers=headers)
            if base_ref.status_code == 200:
                sha = base_ref.json()["object"]["sha"]
                await client.post(
                    f"{base}/git/refs",
                    headers=headers,
                    json={"ref": f"refs/heads/{branch}", "sha": sha},
                )

        for rel_path, content in export_files[:25]:
            existing = await client.get(f"{base}/contents/{rel_path}", headers=headers, params={"ref": branch})
            payload: dict = {
                "message": f"NEWSTARS export: {rel_path}",
                "content": base64.b64encode(content).decode("ascii"),
                "branch": branch,
            }
            if existing.status_code == 200 and existing.json().get("sha"):
                payload["sha"] = existing.json()["sha"]
            put_res = await client.put(f"{base}/contents/{rel_path}", headers=headers, json=payload)
            if put_res.status_code in (200, 201):
                pushed_paths.append(rel_path)

    return {
        "pushed": len(pushed_paths) > 0,
        "mode": "github-rest",
        "repo": f"{owner}/{repo}",
        "branch": branch,
        "branch_url": f"https://github.com/{owner}/{repo}/tree/{branch}",
        "file_count": len(pushed_paths),
        "files": pushed_paths,
        "message": f"Pushed {len(pushed_paths)} file(s) to {owner}/{repo}@{branch}.",
    }


@app.post("/api/projects/{project_id}/presentation/ask")
@limiter.limit("20/minute")
async def ask_presentation_query(
    request: Request,
    project_id: str,
    body: PresentationAskRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Answers a live mid-presentation founder question using the best-fit specialist."""
    project = get_owned_project(project_id, user, db)
    q = body.question.strip()
    ql = q.lower()

    # Smart routing: direct name mention first, then best word-boundary keyword match
    direct_names = [
        ("cofounder", ("sarika", "co-founder", "cofounder")),
        ("ceo", ("siva", "ceo")),
        ("ba", ("sakthi",)),
        ("researcher", ("sunil",)),
        ("ai_eng", ("prapachan",)),
        ("architect", ("boopathi",)),
        ("database", ("prajith",)),
        ("designer", ("samiksha",)),
        ("frontend", ("jammu",)),
        ("backend", ("gokul",)),
        ("qa", ("sagashram",)),
        ("security", ("kavin",)),
        ("devops", ("dharani",)),
    ]
    route_map = [
        ("security", ("security", "secret", "hack", "owasp", "vulnerab", "encrypt", "upload")),
        ("qa", ("test", "qa", "bug", "error", "quality", "coverage")),
        ("database", ("database", "sql", "postgres", "sqlite", "schema", "table", "migration")),
        ("devops", ("deploy", "docker", "zip", "git", "vercel", "release", "hosting", "ci/cd")),
        ("architect", ("architect", "stack", "api", "endpoint", "scale", "system", "microservice")),
        ("ai_eng", ("llm", "rag", "prompt", "model", "groq", "openai", "ai", "agent")),
        ("designer", ("design", "ui", "ux", "color", "theme", "prototype", "layout", "screen")),
        ("frontend", ("frontend", "react", "css", "mobile", "browser", "animation")),
        ("backend", ("backend", "fastapi", "jwt", "auth", "websocket", "server", "rate limit")),
        ("researcher", ("market", "competitor", "pricing", "revenue", "demand", "customer", "audience")),
        ("ba", ("requirement", "user stor", "scope", "abstract", "feature")),
        ("cofounder", ("mvp focus", "priority", "strategy", "vision")),
        ("ceo", ("timeline", "roadmap", "team", "milestone", "budget", "launch")),
    ]
    chosen_key = ""
    for key, names in direct_names:
        if any(re.search(rf"\b{re.escape(nm)}\b", ql) for nm in names):
            chosen_key = key
            break
    if not chosen_key:
        best_score = 0
        for key, kws in route_map:
            score = 0
            for kw in kws:
                if len(kw) <= 3:
                    if re.search(rf"\b{re.escape(kw)}\b", ql):
                        score += 1
                elif kw in ql:
                    score += 1
            if score > best_score:
                best_score = score
                chosen_key = key
    if not chosen_key:
        chosen_key = body.speaker_key or "ceo"

    ag = (
        db.query(AIAgent)
        .filter(AIAgent.project_id == project.id, AIAgent.agent_key == chosen_key)
        .first()
    ) or db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == "ceo").first()

    speaker_name = ag.name if ag else "Siva"
    speaker_role = ag.role_title if ag else "CEO / Project Orchestrator"
    speaker_key = ag.agent_key if ag else "ceo"

    verdict = check_input_guardrail(q, speaker_name, speaker_role, project.name)
    if not verdict.allowed:
        if body.meeting_id:
            meeting = db.query(Meeting).filter(Meeting.id == body.meeting_id, Meeting.project_id == project.id).first()
            if meeting:
                db.add(MeetingTranscript(meeting_id=meeting.id, speaker=user.name, speaker_role="founder", content=f"[Blocked] {verdict.category}"))
                db.add(MeetingTranscript(meeting_id=meeting.id, speaker=speaker_name, speaker_role=speaker_role, content=verdict.reply))
                db.commit()
        return {
            "agent_key": speaker_key,
            "speaker": speaker_name,
            "role": speaker_role,
            "answer": verdict.reply,
            "provider": "guardrail",
        }

    mem_ctx = build_memory_context(db, project.id, speaker_key, q)

    def fallback_answer() -> dict:
        return {
            "answer": (
                f"Great question — speaking as {speaker_name} ({speaker_role}): for **{project.name}**, "
                f"we handle '{q[:120]}' directly during {project.current_stage.replace('_', ' ').title()} "
                "using clear requirements, modular FastAPI + PostgreSQL engineering, and verified QA checks before release."
            )
        }

    parsed, provider_used = await llm_provider.complete_json(
        system_prompt=(
            f"You are {speaker_name}, {speaker_role} at NEWSTARS AI Software Studio, answering a founder's "
            f"live mid-presentation raised-hand question during '{body.slide_title or 'Conference Presentation'}'.\n"
            f"{GUARDRAIL_PROMPT_BLOCK}"
            "Speak warmly, directly, concisely (2–4 natural human sentences, easy to read aloud). "
            "Ground everything in the project facts below — never invent metrics or tools.\n"
            'Respond ONLY with JSON: {"answer": "..."}.'
        ),
        user_prompt=(
            f"Project: {project.name} | Stage: {project.current_stage} | v{project.current_version}\n"
            f"Idea: {(project.idea_text or project.tagline or '')[:360]}\n"
            f"{mem_ctx}\n\n"
            f"Founder's raised-hand question: {q}"
        ),
        fallback_factory=fallback_answer,
        tier="fast",
        agent_key=speaker_key,
    )
    answer, _ = sanitize_output_text(
        str(parsed.get("answer") or fallback_answer()["answer"]).strip(),
        speaker_name,
        speaker_role,
        project.name,
        max_chars=700,
    )

    if body.meeting_id:
        meeting = db.query(Meeting).filter(Meeting.id == body.meeting_id, Meeting.project_id == project.id).first()
        if meeting:
            db.add(MeetingTranscript(meeting_id=meeting.id, speaker=user.name, speaker_role="founder", content=f"[Raised Hand] {q}"))
            db.add(MeetingTranscript(meeting_id=meeting.id, speaker=speaker_name, speaker_role=speaker_role, content=answer))
            db.commit()

    await emit_event(
        db,
        project.id,
        "agent.progress",
        f"{speaker_name} answered {user.name}'s presentation question.",
        agent_key=speaker_key,
        stage=project.current_stage,
        payload={"presentation_qa": True},
    )

    return {
        "agent_key": speaker_key,
        "speaker": speaker_name,
        "role": speaker_role,
        "answer": answer,
        "provider": provider_used,
    }


@app.post("/api/projects/{project_id}/conference/debate")
@limiter.limit("12/minute")
async def run_conference_debate(
    request: Request,
    project_id: str,
    body: ConferenceDebateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Runs an interactive 5-lead Conference Hall roundtable debate with concrete proposed decisions."""
    project = get_owned_project(project_id, user, db)
    topic = body.topic.strip() or "MVP Scope"
    topic_verdict = check_input_guardrail(topic, "Siva", "CEO / Project Orchestrator", project.name)
    if not topic_verdict.allowed:
        topic = "MVP Scope"
    participants = ["ceo", "cofounder", "ba", "researcher", "architect"]
    agents = {
        a.agent_key: a
        for a in db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key.in_(participants)).all()
    }
    reflections = build_reflections(db, project.id)
    summary_hint = "; ".join(reflections[:2])

    def fallback_debate() -> dict:
        idea = (project.idea_text or project.tagline or project.name)[:120]
        return {
            "summary": f"Leadership debated '{topic}' for {project.name} and converged on a lean, verified rollout.",
            "action_items": [
                f"Capture acceptance criteria for '{topic[:60]}' with Sakthi.",
                "Confirm modular architecture boundaries and data model with Boopathi.",
                "Validate demand and pricing assumptions with Sunil Kumar.",
            ],
            "proposed_decisions": [
                {
                    "title": f"Lock lean v1 scope for {topic[:60]}",
                    "rationale": "Ship the core user value first and defer secondary options to v2.",
                    "owner_key": "ba",
                },
                {
                    "title": "Keep FastAPI + PostgreSQL modular architecture",
                    "rationale": "Zero vendor lock-in with clean API boundaries and automated QA checks.",
                    "owner_key": "architect",
                },
                {
                    "title": "Validate top 3 buyer objections before launch",
                    "rationale": f"Ground positioning around {idea or 'real customer pain'}.",
                    "owner_key": "researcher",
                },
            ],
            "turns": [
                {"agent_key": "researcher", "stance": "Market Evidence", "statement": f"On '{topic}', buyers care most about speed to value — let's prove one clear win before expanding."},
                {"agent_key": "ba", "stance": "Lean Scope", "statement": "Building on Sunil's point, I'd cut non-essential settings for v1 so Sakthi's backlog stays crisp and testable."},
                {"agent_key": "architect", "stance": "Modular Design", "statement": "Agreed with Sakthi — keeping FastAPI + PostgreSQL modular lets us add v2 features later without a rewrite."},
                {"agent_key": "cofounder", "stance": "Founder Focus", "statement": "I love that balance. Fast validation protects our runway while Boopathi keeps technical quality rock solid."},
                {"agent_key": "ceo", "stance": "Tie-Breaker", "statement": f"Great debate, team. Let's lock the lean v1 decision on '{topic}' and start moving straight into execution."},
            ],
        }

    parsed, provider_used = await llm_provider.complete_json(
        system_prompt=(
            "You run a sharp, realistic 5-lead Conference Hall roundtable debate where leads RESPOND TO EACH OTHER by name.\n"
            "Participants: ceo (Siva), cofounder (Sarika), ba (Sakthi), researcher (Sunil Kumar), architect (Boopathi).\n"
            f"{GUARDRAIL_PROMPT_BLOCK}"
            "Respond ONLY with JSON:\n"
            '{"summary": str, "action_items": [str, str, str], '
            '"proposed_decisions": [{"title": str, "rationale": str, "owner_key": "ceo|cofounder|ba|researcher|architect"}], '
            '"turns": [{"agent_key": str, "stance": str, "statement": str}, ...]} — exactly 5 concise turns + 3 proposed_decisions.'
        ),
        user_prompt=(
            f"Project: {project.name} | Stage: {project.current_stage} | v{project.current_version}\n"
            f"Idea: {(project.idea_text or project.tagline or '')[:320]}\n"
            f"Reflections: {summary_hint}\n"
            f"Mode: {body.mode} | Debate Topic: {topic}"
        ),
        fallback_factory=fallback_debate,
        tier="fast",
        agent_key="ceo",
    )

    fb = fallback_debate()
    turns_raw = parsed.get("turns") if isinstance(parsed.get("turns"), list) and parsed.get("turns") else fb["turns"]
    raw_decisions = (
        parsed.get("proposed_decisions")
        if isinstance(parsed.get("proposed_decisions"), list) and parsed.get("proposed_decisions")
        else fb["proposed_decisions"]
    )
    proposed_decisions = [
        {
            "title": str(d.get("title") or "")[:160],
            "rationale": str(d.get("rationale") or "")[:360],
            "owner_key": str(d.get("owner_key") or "ceo") if str(d.get("owner_key") or "ceo") in ("ceo", "cofounder", "ba", "researcher", "architect", "designer", "frontend", "backend", "database", "ai_eng", "qa", "security", "devops") else "ceo",
        }
        for d in raw_decisions[:4]
        if isinstance(d, dict) and str(d.get("title") or "").strip()
    ]
    action_items = [str(x)[:200] for x in (parsed.get("action_items") or fb["action_items"])[:5]]
    summary = str(parsed.get("summary") or fb["summary"])[:420]

    meeting = Meeting(
        project_id=project.id,
        meeting_type="CONFERENCE_DEBATE",
        title=f"Roundtable: {topic[:120]}",
        room_key="conference",
        status="COMPLETED",
        questions=proposed_decisions,
        summary=summary,
        action_items=action_items,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    saved_turns = []
    for item in turns_raw[:6]:
        ak = str(item.get("agent_key") or "ceo")
        ag = agents.get(ak)
        speaker = ag.name if ag else ak.upper()
        role = ag.role_title if ag else "Lead"
        stance = str(item.get("stance") or "Perspective")[:36]
        statement, _ = sanitize_output_text(str(item.get("statement") or "").strip(), speaker, role, project.name, max_chars=520)
        if not statement:
            continue
        db.add(
            MeetingTranscript(
                meeting_id=meeting.id,
                speaker=speaker,
                speaker_role=f"{role} · {stance}",
                content=statement,
            )
        )
        saved_turns.append(
            {"agent_key": ak, "speaker": speaker, "role": role, "stance": stance, "statement": statement}
        )
    db.commit()

    await emit_event(
        db,
        project.id,
        "agent.progress",
        f"Conference roundtable debated '{topic[:80]}' ({len(saved_turns)} leads).",
        agent_key="ceo",
        stage=project.current_stage,
        payload={"meeting_id": meeting.id},
    )
    return {
        "meeting_id": meeting.id,
        "topic": topic,
        "provider": provider_used,
        "summary": summary,
        "action_items": action_items,
        "proposed_decisions": proposed_decisions,
        "turns": saved_turns,
    }


@app.post("/api/projects/{project_id}/conference/decision")
@limiter.limit("20/minute")
async def lock_conference_decision(
    request: Request,
    project_id: str,
    body: ConferenceDecisionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Persists a founder-approved decision from the Conference Hall and optionally assigns a real AgentTask."""
    project = get_owned_project(project_id, user, db)
    owner_ag = (
        db.query(AIAgent)
        .filter(AIAgent.project_id == project.id, AIAgent.agent_key == body.owner_key)
        .first()
    ) or db.query(AIAgent).filter(AIAgent.project_id == project.id, AIAgent.agent_key == "ceo").first()
    owner_key = owner_ag.agent_key if owner_ag else "ceo"
    owner_name = owner_ag.name if owner_ag else "Siva"

    decision = UserDecision(
        project_id=project.id,
        user_id=user.id,
        decision_type="CONFERENCE_DECISION",
        status="APPROVED",
        notes=body.rationale.strip(),
        payload={
            "title": body.title.strip(),
            "owner_key": owner_key,
            "owner_name": owner_name,
            "meeting_id": body.meeting_id,
        },
    )
    db.add(decision)

    created_task = None
    if body.create_task:
        task = AgentTask(
            project_id=project.id,
            agent_key=owner_key,
            stage=project.current_stage,
            title=body.title.strip()[:220],
            description=body.rationale.strip() or "Assigned directly during Conference Hall roundtable.",
            status="PENDING",
            input_payload={"source": "conference_hall", "meeting_id": body.meeting_id},
        )
        db.add(task)
        db.commit()
        db.refresh(task)
        db.refresh(decision)
        created_task = {
            "id": task.id,
            "agent_key": task.agent_key,
            "title": task.title,
            "status": task.status,
        }
    else:
        db.commit()
        db.refresh(decision)

    if body.meeting_id:
        meeting = db.query(Meeting).filter(Meeting.id == body.meeting_id, Meeting.project_id == project.id).first()
        if meeting:
            tag = "[Decision + Task]" if body.create_task else "[Decision Locked]"
            db.add(
                MeetingTranscript(
                    meeting_id=meeting.id,
                    speaker=user.name,
                    speaker_role="founder",
                    content=f"{tag} {body.title.strip()} — Owner: {owner_name}. {body.rationale.strip()}",
                )
            )
            db.commit()

    await emit_event(
        db,
        project.id,
        "handoff.executed" if body.create_task else "decision.recorded",
        f"Decision locked: '{body.title.strip()[:80]}' (Owner: {owner_name}).",
        agent_key="ceo",
        stage=project.current_stage,
        payload={"lead": "ceo", "reviewer": owner_key, "task_created": body.create_task},
    )
    return {
        "decision": {
            "id": decision.id,
            "title": body.title.strip(),
            "rationale": decision.notes,
            "owner_key": owner_key,
            "owner_name": owner_name,
            "task_created": body.create_task,
            "created_at": decision.created_at.isoformat() if decision.created_at else "",
        },
        "task": created_task,
        "owner_key": owner_key,
        "owner_name": owner_name,
    }


@app.get("/api/projects/{project_id}/conference/latest")
def get_latest_conference(
    project_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the latest Conference Hall roundtable so founders can resume seamlessly."""
    project = get_owned_project(project_id, user, db)
    meeting = (
        db.query(Meeting)
        .filter(Meeting.project_id == project.id, Meeting.meeting_type.in_(["CONFERENCE_DEBATE", "STANDUP"]))
        .order_by(Meeting.created_at.desc())
        .first()
    )
    decisions = (
        db.query(UserDecision)
        .filter(UserDecision.project_id == project.id, UserDecision.decision_type == "CONFERENCE_DECISION")
        .order_by(UserDecision.created_at.desc())
        .limit(20)
        .all()
    )
    locked = [
        {
            "id": d.id,
            "title": str((d.payload or {}).get("title") or d.notes[:80] or "Decision"),
            "rationale": d.notes or "",
            "owner_key": str((d.payload or {}).get("owner_key") or "ceo"),
            "owner_name": str((d.payload or {}).get("owner_name") or "Siva"),
            "created_at": d.created_at.isoformat() if d.created_at else "",
        }
        for d in decisions
    ]
    if not meeting:
        return {"meeting": None, "locked_decisions": locked}

    rows = (
        db.query(MeetingTranscript)
        .filter(MeetingTranscript.meeting_id == meeting.id)
        .order_by(MeetingTranscript.created_at.asc())
        .all()
    )
    return {
        "meeting": {
            "meeting_id": meeting.id,
            "title": meeting.title,
            "summary": meeting.summary,
            "action_items": meeting.action_items or [],
            "proposed_decisions": meeting.questions if isinstance(meeting.questions, list) else [],
            "transcript": [
                {
                    "id": r.id,
                    "speaker": r.speaker,
                    "speaker_role": r.speaker_role,
                    "content": r.content,
                }
                for r in rows
            ],
        },
        "locked_decisions": locked,
    }


# ── REAL-TIME WEBSOCKET (short-lived scoped ticket, no session JWT in URLs) ─
@app.post("/api/projects/{project_id}/ws-token")
def issue_ws_token(
    project_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = get_owned_project(project_id, user, db)
    tok, ttl = create_scoped_token(user.id, user.role, scope="ws", resource_id=project.id, ttl_seconds=60)
    return {"ws_token": tok, "expires_in": ttl}


@app.websocket("/ws/projects/{project_id}")
async def project_ws(websocket: WebSocket, project_id: str, ws_token: str = "", token: str = ""):
    db = SessionLocal()
    try:
        # Reject legacy long-lived session JWTs in WebSocket query strings
        if token or not ws_token:
            await websocket.close(code=4401)
            return
        try:
            payload = decode_scoped_token(ws_token, expected_scope="ws", expected_resource_id=project_id)
        except HTTPException:
            await websocket.close(code=4401)
            return
        user = db.query(User).filter(User.id == payload.get("sub")).first()
        project = db.query(Project).filter(Project.id == project_id).first()
        if not user or not project or (project.owner_id != user.id and user.role != "admin"):
            await websocket.close(code=4403)
            return
    finally:
        db.close()

    await event_hub.connect(project_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        event_hub.disconnect(project_id, websocket)
