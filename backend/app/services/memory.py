"""Generative-Agents-inspired Memory Stream & Reflection retriever.

Ranks past project logs and events purely in Python using:
    score = 0.35 * recency + 0.30 * importance + 0.35 * relevance
No extra ML dependencies or schema migrations required — works identically on
local SQLite and production Neon PostgreSQL.
"""

from __future__ import annotations

from datetime import datetime, timezone
import re
from typing import Any
from sqlalchemy.orm import Session

from ..models import AgentExecutionLog, ProjectEvent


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


def _tokens(text: str) -> set[str]:
    return {w for w in re.findall(r"[a-z0-9]{3,}", text.lower()) if w not in _STOP_WORDS}


def _recency_score(ts: datetime | None, now: datetime) -> float:
    if ts is None:
        return 0.3
    if ts.tzinfo is None:
        ts = ts.replace(tzinfo=timezone.utc)
    hours = max(0.0, (now - ts).total_seconds() / 3600.0)
    # Exponential decay (~0.92 per 6h)
    return 1.0 / (1.0 + hours / 12.0)


def retrieve_memories(
    db: Session,
    project_id: str,
    agent_key: str,
    query: str,
    limit: int = 5,
) -> list[dict[str, Any]]:
    now = datetime.now(timezone.utc)
    q_toks = _tokens(query)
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

    scored: list[dict[str, Any]] = []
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

    # Deduplicate near-identical texts before returning top memories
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


def build_memory_context(db: Session, project_id: str, agent_key: str, query: str) -> str:
    memories = retrieve_memories(db, project_id, agent_key, query, limit=4)
    reflections = build_reflections(db, project_id)
    lines = ["Long-Term Reflections:"] + [f"- {r}" for r in reflections[:3]]
    if memories:
        lines.append("Retrieved Relevant Memories (Recency x Importance x Relevance):")
        for m in memories:
            lines.append(f"- [{m['source']}] {m['text']}")
    return "\n".join(lines)
