"""Structured Shared Blackboard & HandoffPacket store.

Replaces bloated raw chat transcripts between agents with typed, compact JSON
handoff packets stored deterministically inside project.strategy_plan['blackboard'].
Downstream agents pull only the slice relevant to their role/phase.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
import uuid

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..models import Project

MAX_PACKETS = 40


class HandoffPacket(BaseModel):
    packet_id: str = Field(default_factory=lambda: uuid.uuid4().hex[:10])
    phase: str
    from_agent: str
    to_agent: str
    objective: str
    verified_artifacts: list[str] = Field(default_factory=list)
    open_risks: list[str] = Field(default_factory=list)
    dor_checks: list[str] = Field(default_factory=list)
    dod_checks: list[str] = Field(default_factory=list)
    verification_status: str = "UNVERIFIED"
    next_owner: str = ""
    route: str = "full_sdlc"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


def record_handoff_packet(
    db: Session,
    project: Project,
    *,
    phase: str,
    from_agent: str,
    to_agent: str,
    objective: str,
    verified_artifacts: list[str] | None = None,
    open_risks: list[str] | None = None,
    dor_checks: list[str] | None = None,
    dod_checks: list[str] | None = None,
    verification_status: str = "UNVERIFIED",
    route: str = "full_sdlc",
) -> HandoffPacket:
    """Appends a validated HandoffPacket to the project's persistent Blackboard."""
    packet = HandoffPacket(
        phase=phase,
        from_agent=from_agent,
        to_agent=to_agent,
        objective=objective[:300],
        verified_artifacts=(verified_artifacts or [])[:8],
        open_risks=(open_risks or [])[:6],
        dor_checks=(dor_checks or [])[:6],
        dod_checks=(dod_checks or [])[:6],
        verification_status=verification_status,
        next_owner=to_agent,
        route=route,
    )
    plan = dict(project.strategy_plan or {})
    board: list[dict[str, Any]] = list(plan.get("blackboard") or [])
    board.append(packet.model_dump())
    plan["blackboard"] = board[-MAX_PACKETS:]
    project.strategy_plan = plan
    db.commit()
    return packet


def get_blackboard_packets(project: Project) -> list[dict[str, Any]]:
    board = (project.strategy_plan or {}).get("blackboard") or []
    return list(board) if isinstance(board, list) else []


def get_agent_blackboard_slice(project: Project, agent_key: str, limit: int = 4) -> list[dict[str, Any]]:
    """Returns only the most recent handoff packets addressed to, from, or involving this agent."""
    packets = get_blackboard_packets(project)
    relevant = [
        p for p in packets
        if p.get("from_agent") == agent_key
        or p.get("to_agent") == agent_key
        or p.get("next_owner") == agent_key
    ]
    return (relevant or packets)[-limit:]


def format_blackboard_context(packets: list[dict[str, Any]]) -> str:
    """Compact deterministic summary of relevant Blackboard packets for LLM prompts."""
    if not packets:
        return "No handoff packets recorded yet."
    lines: list[str] = []
    for p in packets:
        arts = ", ".join(p.get("verified_artifacts") or []) or "none"
        risks = ", ".join(p.get("open_risks") or []) or "none"
        lines.append(
            f"- [{p.get('phase')}] ({p.get('verification_status', 'UNVERIFIED')}) {p.get('from_agent')}->{p.get('to_agent')}: "
            f"{p.get('objective')} | artifacts={arts} | risks={risks}"
        )
    return "\n".join(lines)
