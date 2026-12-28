"""Spatial World Perception context builder (inspired by Stanford Generative Agents / AI Town).

Converts database state (agent coordinates, room boundaries, teammates in the same
room, active tasks, stage progress, builds, tests, artifacts, and Blackboard handoffs)
into a clean structured fact packet so NO bot is ever blind to where it stands or
what is happening inside the virtual office.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from ..agents_catalog import ROOMS

ROOM_NUMBERS: dict[str, str] = {
    "reception": "01",
    "discovery": "02",
    "research": "03",
    "strategy": "04",
    "conference": "05",
    "design": "06",
    "development": "07",
    "testing": "08",
    "presentation": "09",
    "delivery": "10",
}

ROOM_PURPOSES: dict[str, str] = {
    "reception": "CEO Cabin where Siva (CEO) and Sarika (Co-Founder) welcome founders and launch projects.",
    "discovery": "Idea capture, requirements, and initial MVP scoping.",
    "research": "Market demand, competitor gaps, URL probing, and AI feasibility.",
    "strategy": "PRD, system architecture, OpenAPI contracts, and SQL schema planning.",
    "conference": "Founder & leadership meetings with saved transcripts and decisions.",
    "design": "Interactive HTML5/CSS/JS prototypes and visual theme iteration.",
    "development": "Frontend, backend, database, and DevOps workspace coding & Git commits.",
    "testing": "Automated parallel AST, JSON, HTML5, and security static checks.",
    "presentation": "Product demo review and continuous improvement feedback.",
    "delivery": "Verified source ZIP bundle, docs, SHA-256 checksums, and release sign-off.",
}


@dataclass
class AgentWorldContext:
    agent_key: str
    agent_name: str
    role_title: str
    current_room: str
    home_room: str
    state: str
    current_task_title: str
    progress: float
    room_peers: list[tuple[str, str, str]] = field(default_factory=list)  # (key, name, role)
    all_agent_locations: dict[str, tuple[str, str, str]] = field(default_factory=dict)  # key -> (name, room, state)
    completed_stages: int = 0
    total_stages: int = 10
    waiting_stage_titles: list[str] = field(default_factory=list)
    active_stage_title: str = ""
    topology_label: str = ""
    methodology: str = ""
    git_commit_sha: str = ""
    builds_count: int = 0
    artifacts_count: int = 0
    prototype_version: int = 0
    latest_test_status: str = ""
    latest_test_passed: int = 0
    latest_test_failed: int = 0
    research_summary: str = ""
    blackboard_summary: str = ""

    @property
    def room_label(self) -> str:
        num = ROOM_NUMBERS.get(self.current_room, "")
        title = ROOMS.get(self.current_room, {}).get("title", self.current_room.title())
        return f"{num} · {title}" if num else title

    @property
    def room_purpose(self) -> str:
        return ROOM_PURPOSES.get(self.current_room, "Virtual studio department.")

    def to_llm_perception_block(self) -> str:
        peers = (
            ", ".join(f"{name} ({role})" for _, name, role in self.room_peers)
            if self.room_peers
            else "nobody else right now"
        )
        waiting = ", ".join(self.waiting_stage_titles) if self.waiting_stage_titles else "none"
        return (
            f"Physical Location: Room {self.room_label} — {self.room_purpose}\n"
            f"Your Live State: {self.state} | Active Task: {self.current_task_title or 'none'} | Progress: {round(self.progress * 100)}%\n"
            f"Teammates in Your Room: {peers}\n"
            f"Workflow Progress: {self.completed_stages}/{self.total_stages} stages complete | Active: {self.active_stage_title or 'Idea Discovery'} | Waiting Approval: {waiting}\n"
            f"Squad: {self.topology_label or 'Cross-Functional Squad'} ({self.methodology})\n"
            f"Build/QA/Artifacts: builds={self.builds_count}, git={self.git_commit_sha or 'none'}, prototype=v{self.prototype_version}, "
            f"tests={self.latest_test_status or 'not run'} ({self.latest_test_passed} passed/{self.latest_test_failed} failed), artifacts={self.artifacts_count}\n"
            f"Shared Project Notes:\n{self.blackboard_summary or 'none'}"
        )


def build_agent_world_context(
    *,
    agent: Any,
    all_agents: list[Any],
    stages: list[Any],
    project: Any,
    topology: dict[str, Any] | None,
    latest_test: Any | None,
    builds_count: int,
    artifacts_count: int,
    prototype_version: int,
    research_summary: str,
    blackboard_summary: str,
) -> AgentWorldContext:
    peers: list[tuple[str, str, str]] = []
    locations: dict[str, tuple[str, str, str]] = {}
    for ag in all_agents:
        locations[ag.agent_key] = (ag.name, ag.current_room, ag.state)
        if ag.agent_key != agent.agent_key and ag.current_room == agent.current_room:
            peers.append((ag.agent_key, ag.name, ag.role_title))

    completed = sum(1 for s in stages if s.status == "COMPLETED")
    waiting = [s.title for s in stages if s.status == "WAITING_APPROVAL"]
    active = next((s.title for s in stages if s.status == "ACTIVE"), "")

    return AgentWorldContext(
        agent_key=agent.agent_key,
        agent_name=agent.name,
        role_title=agent.role_title,
        current_room=agent.current_room,
        home_room=agent.home_room,
        state=agent.state,
        current_task_title=agent.current_task_title or "",
        progress=float(agent.progress or 0.0),
        room_peers=peers,
        all_agent_locations=locations,
        completed_stages=completed,
        total_stages=len(stages) or 10,
        waiting_stage_titles=waiting,
        active_stage_title=active,
        topology_label=(topology or {}).get("label", ""),
        methodology=(topology or {}).get("methodology", ""),
        git_commit_sha=project.git_commit_sha or "",
        builds_count=builds_count,
        artifacts_count=artifacts_count,
        prototype_version=prototype_version,
        latest_test_status=latest_test.status if latest_test else "",
        latest_test_passed=latest_test.passed_count if latest_test else 0,
        latest_test_failed=latest_test.failed_count if latest_test else 0,
        research_summary=research_summary[:260] if research_summary else "",
        blackboard_summary=blackboard_summary,
    )


def format_room_label(room_key: str) -> str:
    num = ROOM_NUMBERS.get(room_key, "")
    title = ROOMS.get(room_key, {}).get("title", room_key.title())
    return f"{num} · {title}" if num else title
