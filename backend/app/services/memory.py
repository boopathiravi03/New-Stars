"""Hybrid Semantic (pgvector on Neon PostgreSQL) + Keyword Memory Stream & Reflection retriever.

- Uses native PostgreSQL `pgvector` cosine distance (`embedding <=> :qvec`) whenever the
  `vector` extension is enabled on Neon and an embedding provider is configured.
- Gracefully falls back to portable `embedding_json` cosine similarity on SQLite and
  recency x importance x keyword relevance over `agent_execution_logs` & `project_events`.
"""

from __future__ import annotations

from datetime import datetime, timezone
import logging
import re
from typing import Any
from sqlalchemy import text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from ..models import AgentExecutionLog, AgentMemory, ProjectEvent
from .embeddings import (
    EMBEDDING_DIM,
    active_embedding_provider,
    cosine_similarity,
    embed_text,
    format_pgvector_literal,
)

logger = logging.getLogger(__name__)

_pgvector_ready = False

_IMPORTANCE_BY_LEVEL: dict[str, float] = {
    "chat_user": 0.72,
    "chat_agent": 0.55,
    "error": 0.92,
    "warning": 0.80,
    "info": 0.45,
}

_STOP_WORDS = {
    "the", "and", "for", "with", "that", "this", "from", "your", "have", "into",
    "about", "what", "when", "where", "which", "will", "would", "could", "should",
    "just", "very", "also", "then", "than", "here", "there", "please", "tell", "give",
}


def ensure_pgvector_schema(engine: Engine) -> bool:
    """Enables pgvector & adds the `vector(768)` column on PostgreSQL idempotently.
    Safe no-op on SQLite or when the Postgres account lacks extension permission."""
    global _pgvector_ready
    if engine.dialect.name != "postgresql":
        _pgvector_ready = False
        return False
    try:
        with engine.begin() as conn:
            conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
            conn.execute(text(f"ALTER TABLE agent_memories ADD COLUMN IF NOT EXISTS embedding vector({EMBEDDING_DIM})"))
            conn.execute(
                text(
                    "CREATE INDEX IF NOT EXISTS idx_agent_memories_project_agent "
                    "ON agent_memories (project_id, agent_key)"
                )
            )
        _pgvector_ready = True
        return True
    except Exception as exc:
        _pgvector_ready = False
        logger.warning("pgvector setup skipped (falling back to hybrid keyword memory): %s", exc)
        return False


def get_memory_status() -> dict[str, Any]:
    emb = active_embedding_provider()
    if _pgvector_ready and emb != "none":
        return {"mode": "pgvector-semantic", "pgvector_enabled": True, "embedding_provider": emb}
    if _pgvector_ready:
        return {
            "mode": "pgvector-ready+keyword",
            "pgvector_enabled": True,
            "embedding_provider": emb,
            "detail": "pgvector column ready — add GEMINI_API_KEY, OPENAI_API_KEY, or OLLAMA_BASE_URL for embeddings.",
        }
    return {
        "mode": "hybrid-keyword",
        "pgvector_enabled": False,
        "embedding_provider": emb,
        "detail": "Recency x importance x keyword ranking active (SQLite/fallback).",
    }


def _tokens(text_val: str) -> set[str]:
    return {w for w in re.findall(r"[a-z0-9]{3,}", text_val.lower()) if w not in _STOP_WORDS}


def _recency_score(ts: datetime | None, now: datetime) -> float:
    if ts is None:
        return 0.3
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)
    hours = max(0.0, (now - ts).total_seconds() / 3600.0)
    return 1.0 / (1.0 + hours / 12.0)


async def store_memory(
    db: Session,
    project_id: str,
    agent_key: str,
    source: str,
    content: str,
    importance: float = 0.6,
) -> AgentMemory | None:
    """Persists a memory row and populates embedding_json + native pgvector column when available."""
    cleaned = (content or "").strip()
    if len(cleaned) < 4:
        return None
    vec = await embed_text(cleaned)
    mem = AgentMemory(
        project_id=project_id,
        agent_key=agent_key,
        source=source[:64],
        content=cleaned[:2000],
        importance=max(0.0, min(1.0, float(importance))),
        embedding_json=vec,
    )
    db.add(mem)
    db.commit()
    db.refresh(mem)
    if _pgvector_ready and vec is not None:
        try:
            lit = format_pgvector_literal(vec)
            db.execute(
                text("UPDATE agent_memories SET embedding = CAST(:vec AS vector) WHERE id = :id"),
                {"vec": lit, "id": mem.id},
            )
            db.commit()
        except Exception as exc:
            db.rollback()
            logger.warning("Failed updating pgvector embedding column: %s", exc)
    return mem


def retrieve_memories(
    db: Session,
    project_id: str,
    agent_key: str,
    query: str,
    limit: int = 5,
    query_embedding: list[float] | None = None,
) -> list[dict[str, Any]]:
    now = datetime.now(timezone.utc)
    q_toks = _tokens(query)
    scored: list[dict[str, Any]] = []

    # 1. Native PostgreSQL pgvector cosine-distance search when embedding vector is ready
    if _pgvector_ready and query_embedding is not None:
        try:
            lit = format_pgvector_literal(query_embedding)
            rows = db.execute(
                text(
                    "SELECT source, content, importance, created_at, "
                    "1 - (embedding <=> CAST(:vec AS vector)) AS sim "
                    "FROM agent_memories "
                    "WHERE project_id = :pid AND embedding IS NOT NULL "
                    "ORDER BY embedding <=> CAST(:vec AS vector) ASC "
                    "LIMIT :lim"
                ),
                {"vec": lit, "pid": project_id, "lim": limit * 2},
            ).fetchall()
            for src, content, imp, ts, sim in rows:
                rec = _recency_score(ts, now)
                score = round(0.25 * rec + 0.20 * float(imp or 0.5) + 0.55 * max(0.0, float(sim or 0.0)), 4)
                scored.append(
                    {
                        "source": f"vec:{src}",
                        "text": str(content)[:200],
                        "score": score,
                        "created_at": ts.isoformat() if ts else "",
                    }
                )
        except Exception as exc:
            logger.warning("pgvector query fallback triggered: %s", exc)

    # 2. Portable cosine similarity over stored embedding_json rows (works on SQLite too)
    if not scored and query_embedding is not None:
        mem_rows = (
            db.query(AgentMemory)
            .filter(AgentMemory.project_id == project_id)
            .order_by(AgentMemory.created_at.desc())
            .limit(80)
            .all()
        )
        for m in mem_rows:
            sim = cosine_similarity(query_embedding, m.embedding_json)
            if sim <= 0.0:
                continue
            rec = _recency_score(m.created_at, now)
            score = round(0.25 * rec + 0.20 * float(m.importance or 0.5) + 0.55 * sim, 4)
            scored.append(
                {
                    "source": f"mem:{m.source}",
                    "text": m.content[:200],
                    "score": score,
                    "created_at": m.created_at.isoformat() if m.created_at else "",
                }
            )

    # 3. Always include recency x importance x keyword memories from logs & events
    logs = (
        db.query(AgentExecutionLog)
        .filter(AgentExecutionLog.project_id == project_id)
        .order_by(AgentExecutionLog.created_at.desc())
        .limit(80)
        .all()
    )
    events = (
        db.query(ProjectEvent)
        .filter(ProjectEvent.project_id == project_id)
        .order_by(ProjectEvent.created_at.desc())
        .limit(40)
        .all()
    )

    for row in logs:
        msg = (row.message or "").strip()
        if not msg:
            continue
        m_toks = _tokens(msg)
        overlap = len(q_toks & m_toks) / max(1, len(q_toks)) if q_toks else 0.0
        same_agent_bonus = 0.12 if row.agent_key == agent_key else 0.0
        imp = _IMPORTANCE_BY_LEVEL.get(row.level, 0.45)
        rec = _recency_score(row.created_at, now)
        score = round(0.35 * rec + 0.30 * imp + 0.35 * min(1.0, overlap + same_agent_bonus), 4)
        scored.append(
            {
                "source": f"{row.agent_key}:{row.level}",
                "text": msg[:200],
                "score": score,
                "created_at": row.created_at.isoformat() if row.created_at else "",
            }
        )

    for ev in events:
        msg = (ev.message or "").strip()
        if not msg:
            continue
        m_toks = _tokens(msg)
        overlap = len(q_toks & m_toks) / max(1, len(q_toks)) if q_toks else 0.0
        imp = 0.85 if ev.event_type in {"stage.completed", "handoff.executed", "qa.failed", "delivery.completed"} else 0.6
        rec = _recency_score(ev.created_at, now)
        score = round(0.35 * rec + 0.30 * imp + 0.35 * min(1.0, overlap), 4)
        scored.append(
            {
                "source": f"event:{ev.event_type}",
                "text": msg[:200],
                "score": score,
                "created_at": ev.created_at.isoformat() if ev.created_at else "",
            }
        )

    scored.sort(key=lambda item: item["score"], reverse=True)
    seen: set[str] = set()
    picked: list[dict[str, Any]] = []
    for item in scored:
        key = item["text"][:64].lower()
        if key in seen:
            continue
        seen.add(key)
        picked.append(item)
        if len(picked) >= limit:
            break
    return picked


def build_reflections(db: Session, project_id: str) -> list[str]:
    events = (
        db.query(ProjectEvent)
        .filter(ProjectEvent.project_id == project_id)
        .order_by(ProjectEvent.created_at.desc())
        .limit(50)
        .all()
    )
    user_notes = (
        db.query(AgentExecutionLog)
        .filter(AgentExecutionLog.project_id == project_id, AgentExecutionLog.level == "chat_user")
        .order_by(AgentExecutionLog.created_at.desc())
        .limit(25)
        .all()
    )
    reflections: list[str] = []
    completed_events = [e.message for e in events if "completed" in (e.event_type or "").lower() or "approved" in (e.event_type or "").lower()]
    if completed_events:
        reflections.append(f"Recent milestones reached ({len(completed_events)}): {completed_events[0][:140]}")
    handoffs = [e for e in events if e.event_type == "handoff.executed"]
    if handoffs:
        reflections.append(f"Active cross-team handoffs logged: {len(handoffs)} peer reviews.")
    if user_notes:
        focus_words: dict[str, int] = {}
        for n in user_notes:
            for tok in _tokens(n.message or ""):
                focus_words[tok] = focus_words.get(tok, 0) + 1
        top_terms = [w for w, _ in sorted(focus_words.items(), key=lambda kv: kv[1], reverse=True)[:4]]
        if top_terms:
            reflections.append(f"Founder keeps emphasizing: {', '.join(top_terms)}.")
    if not reflections:
        reflections.append("Fresh project — awaiting kickoff vision, abstract, and founder priorities.")
    return reflections


def build_memory_context(
    db: Session,
    project_id: str,
    agent_key: str,
    query: str,
    query_embedding: list[float] | None = None,
) -> str:
    memories = retrieve_memories(db, project_id, agent_key, query, limit=4, query_embedding=query_embedding)
    reflections = build_reflections(db, project_id)
    lines = ["Long-Term Reflections:"] + [f"- {r}" for r in reflections[:3]]
    if memories:
        lines.append("Retrieved Relevant Memories (Semantic + Recency x Importance x Relevance):")
        for m in memories:
            lines.append(f"- [{m['source']}] {m['text']}")
    return "\n".join(lines)
