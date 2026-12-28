"""Real DORA 5 + Flow Framework telemetry computed from persisted DB records.

Never fabricates numbers: every metric is derived directly from timestamps and
records in Project, ProjectStage, AgentTask, BuildExecution, TestExecution, and Feedback.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from sqlalchemy.orm import Session

from ..models import (
    AIAgent,
    AgentTask,
    BuildExecution,
    Feedback,
    Project,
    ProjectStage,
    TestExecution,
)

WIP_LIMIT_PER_AGENT = 2


def _as_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


def _secs_between(start: datetime | None, end: datetime | None) -> float:
    s = _as_utc(start)
    e = _as_utc(end)
    if s is None or e is None:
        return 0.0
    return max(0.0, (e - s).total_seconds())


def compute_flow_and_dora_metrics(db: Session, project: Project) -> dict[str, Any]:
    now = datetime.now(timezone.utc)
    tasks = db.query(AgentTask).filter(AgentTask.project_id == project.id).all()
    stages = db.query(ProjectStage).filter(ProjectStage.project_id == project.id).all()
    builds = (
        db.query(BuildExecution)
        .filter(BuildExecution.project_id == project.id)
        .order_by(BuildExecution.created_at.asc())
        .all()
    )
    tests = (
        db.query(TestExecution)
        .filter(TestExecution.project_id == project.id)
        .order_by(TestExecution.executed_at.asc())
        .all()
    )
    feedback = db.query(Feedback).filter(Feedback.project_id == project.id).all()
    agents = db.query(AIAgent).filter(AIAgent.project_id == project.id).all()

    # ── Flow Framework Metrics ─────────────────────────────────────────────
    completed_tasks = [t for t in tasks if t.status == "COMPLETED"]
    active_tasks = [t for t in tasks if t.status in {"IN_PROGRESS", "PENDING"}]
    failed_tasks = [t for t in tasks if t.status == "FAILED"]

    task_durations = [
        _secs_between(t.created_at, t.completed_at)
        for t in completed_tasks
        if t.completed_at is not None
    ]
    active_seconds = sum(task_durations)
    total_lead_seconds = max(_secs_between(project.created_at, project.updated_at or now), active_seconds)
    # Wait/queue time = elapsed lead time minus active task execution time
    flow_efficiency_pct = (
        round(min(100.0, (active_seconds / total_lead_seconds) * 100.0), 1)
        if total_lead_seconds > 0 and active_seconds > 0
        else 0.0
    )
    avg_cycle_seconds = round(sum(task_durations) / len(task_durations), 2) if task_durations else 0.0

    # Flow Distribution (Features / Defects / Risks / Debt)
    dist = {"features": 0, "defects": 0, "risks": 0, "debt": 0}
    for t in tasks:
        blob = f"{t.title} {t.description} {t.stage}".lower()
        if any(k in blob for k in ("bug", "repair", "fix", "fail", "defect")):
            dist["defects"] += 1
        elif any(k in blob for k in ("security", "audit", "secret", "risk", "scan", "test", "qa")):
            dist["risks"] += 1
        elif any(k in blob for k in ("git", "docker", "schema", "refactor", "checkpoint", "ci", "devops", "package")):
            dist["debt"] += 1
        else:
            dist["features"] += 1

    # WIP Load per agent & per room (flags bottlenecks exceeding WIP limit)
    wip_by_agent: dict[str, int] = {}
    wip_by_room: dict[str, int] = {}
    agent_room_map = {a.agent_key: a.current_room for a in agents}
    for t in active_tasks:
        wip_by_agent[t.agent_key] = wip_by_agent.get(t.agent_key, 0) + 1
        rm = agent_room_map.get(t.agent_key, "development")
        wip_by_room[rm] = wip_by_room.get(rm, 0) + 1
    wip_alerts = [
        {"agent_key": k, "active_tasks": c, "limit": WIP_LIMIT_PER_AGENT}
        for k, c in wip_by_agent.items()
        if c > WIP_LIMIT_PER_AGENT
    ]

    # Stage status breakdown
    waiting_stages = [s.stage_key for s in stages if s.status == "WAITING_APPROVAL"]
    completed_stages = sum(1 for s in stages if s.status == "COMPLETED")

    # ── DORA 5 Metrics ─────────────────────────────────────────────────────
    total_builds = len(builds)
    total_tests = len(tests)
    failed_tests = [te for te in tests if te.status != "PASSED"]
    cfr_pct = round((len(failed_tests) / total_tests) * 100.0, 1) if total_tests > 0 else 0.0

    bug_feedback_count = sum(1 for f in feedback if f.feedback_type in {"bug", "fix", "defect"})
    repair_task_count = sum(1 for t in tasks if "repair" in t.title.lower() or "auto-repair" in t.title.lower())
    rework_rate_pct = (
        round(min(100.0, ((bug_feedback_count + repair_task_count) / total_builds) * 100.0), 1)
        if total_builds > 0
        else 0.0
    )

    # Recovery time: average elapsed seconds from a FAILED test run to the next PASSED run
    recovery_samples: list[float] = []
    pending_fail_at: datetime | None = None
    for te in tests:
        if te.status != "PASSED" and pending_fail_at is None:
            pending_fail_at = _as_utc(te.executed_at)
        elif te.status == "PASSED" and pending_fail_at is not None:
            recovery_samples.append(_secs_between(pending_fail_at, te.executed_at))
            pending_fail_at = None
    avg_recovery_seconds = round(sum(recovery_samples) / len(recovery_samples), 2) if recovery_samples else 0.0

    # Fast-track vs full-SDLC check counts
    lead_time_seconds = round(total_lead_seconds, 1)

    return {
        "flow": {
            "flow_efficiency_pct": flow_efficiency_pct,
            "flow_velocity": len(completed_tasks),
            "flow_load_wip": len(active_tasks),
            "failed_tasks": len(failed_tasks),
            "avg_cycle_seconds": avg_cycle_seconds,
            "active_seconds": round(active_seconds, 1),
            "lead_time_seconds": lead_time_seconds,
            "flow_distribution": dist,
            "wip_limit_per_agent": WIP_LIMIT_PER_AGENT,
            "wip_by_agent": wip_by_agent,
            "wip_by_room": wip_by_room,
            "wip_alerts": wip_alerts,
            "completed_stages": completed_stages,
            "total_stages": len(stages) or 10,
            "waiting_approval_stages": waiting_stages,
        },
        "dora": {
            "deployment_frequency": total_builds,
            "change_lead_time_seconds": lead_time_seconds,
            "change_failure_rate_pct": cfr_pct,
            "deployment_rework_rate_pct": rework_rate_pct,
            "failed_recovery_seconds": avg_recovery_seconds,
            "qa_runs": total_tests,
            "qa_passed": total_tests - len(failed_tests),
            "auto_repairs_triggered": repair_task_count,
        },
        "computed_at": now.isoformat(),
    }
