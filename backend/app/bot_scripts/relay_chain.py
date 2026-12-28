"""Strict LangGraph/Rasa-inspired Task Completion Gates & Generative UI descriptors.

Rule: NO bot may recommend the next specialist until its real database deliverable
is genuinely finished (`is_done == True`). While incomplete (`is_done == False`),
the bot returns an inline interactive widget descriptor (`upload`, `approve`,
`meeting_qa`, `prototype_picker`, `run_build`, `run_qa`, `final_delivery`) so the
founder completes every workflow step directly inside human-to-human 3D chat
without needing the separate Control Mode dashboard.
"""

from __future__ import annotations

from typing import Any

from .world_context import format_room_label

RELAY_STEPS: list[dict[str, str]] = [
    {"agent_key": "ceo",        "name": "Siva",           "role_title": "CEO / Project Orchestrator", "room_key": "reception",   "mission": "Welcome you inside the CEO Cabin, capture your kickoff vision, and introduce Co-Founder Sarika."},
    {"agent_key": "cofounder",  "name": "Sarika",         "role_title": "Co-Founder",                 "room_key": "reception",   "mission": "Align MVP focus, priorities, and target outcomes with Siva inside the CEO Cabin."},
    {"agent_key": "ba",         "name": "Sakthi",         "role_title": "Business Analyst",           "room_key": "discovery",   "mission": "Capture your project abstract/file and turn it into requirements & user stories."},
    {"agent_key": "researcher", "name": "Sunil Kumar",    "role_title": "Product Researcher",         "room_key": "research",    "mission": "Validate market demand, competitors, pricing, and risks — then get your approval."},
    {"agent_key": "ai_eng",     "name": "Prapachan",      "role_title": "AI Engineer",                "room_key": "research",    "mission": "Run the discovery Q&A and confirm AI/LLM feasibility & constraints."},
    {"agent_key": "architect",  "name": "Boopathi",       "role_title": "Technical Architect",        "room_key": "strategy",    "mission": "Present stack, OpenAPI contract & roadmap for your architecture approval."},
    {"agent_key": "database",   "name": "Prajith",        "role_title": "Database Engineer",          "room_key": "development", "mission": "Review and confirm the normalized SQL schema (SQLite/PostgreSQL)."},
    {"agent_key": "designer",   "name": "Samiksha",       "role_title": "UI/UX Designer",             "room_key": "design",      "mission": "Preview themes on the live prototype and approve the design."},
    {"agent_key": "frontend",   "name": "Jammu",          "role_title": "Frontend Developer",         "room_key": "development", "mission": "Build the responsive frontend screens inside the isolated workspace."},
    {"agent_key": "backend",    "name": "Gokul Kannan",   "role_title": "Backend Developer",          "room_key": "development", "mission": "Build FastAPI endpoints, JWT auth, and WebSocket events with a Git checkpoint."},
    {"agent_key": "qa",         "name": "Sagashram",      "role_title": "QA Engineer",                "room_key": "testing",     "mission": "Run all 6 automated static checks (with auto-repair) until green."},
    {"agent_key": "security",   "name": "Kavin Kumar",    "role_title": "Security Engineer",          "room_key": "testing",     "mission": "Audit secret leaks, unsafe calls, upload caps & isolation and sign off."},
    {"agent_key": "devops",     "name": "Dharani Priyan", "role_title": "DevOps Engineer",            "room_key": "delivery",    "mission": "Package and deliver your verified source ZIP & docs with SHA-256 checksums."},
]

RELAY_INDEX: dict[str, int] = {step["agent_key"]: idx for idx, step in enumerate(RELAY_STEPS)}


def get_next_in_relay(agent_key: str) -> dict[str, Any]:
    """Raw next step metadata (caller MUST gate exposure on `is_done == True`!)."""
    idx = RELAY_INDEX.get(agent_key, 0)
    total = len(RELAY_STEPS)
    if idx < total - 1:
        nxt = RELAY_STEPS[idx + 1]
        return {
            "current_step": idx + 1,
            "next_step": idx + 2,
            "total_steps": total,
            "agent_key": nxt["agent_key"],
            "name": nxt["name"],
            "role_title": nxt["role_title"],
            "room_key": nxt["room_key"],
            "room_label": format_room_label(nxt["room_key"]),
            "reason": nxt["mission"],
            "is_final": False,
        }
    ceo = RELAY_STEPS[0]
    return {
        "current_step": total,
        "next_step": 1,
        "total_steps": total,
        "agent_key": ceo["agent_key"],
        "name": ceo["name"],
        "role_title": ceo["role_title"],
        "room_key": "delivery",
        "room_label": format_room_label("delivery"),
        "reason": "All 13 specialists finished — review downloads or submit feedback for another version!",
        "is_final": True,
    }


def _evaluate_single_gate(
    agent_key: str,
    *,
    project: Any,
    reqs_count: int,
    research_doc: Any | None,
    first_meeting: Any | None,
    stages_map: dict[str, str],
    prototype_version: int,
    builds_count: int,
    latest_test: Any | None,
    artifacts_count: int,
    uploads_count: int,
) -> dict[str, Any]:
    """Evaluates whether `agent_key`'s own deliverable is done (ignoring earlier steps)."""
    idx = RELAY_INDEX.get(agent_key, 0)
    total = len(RELAY_STEPS)
    plan = project.strategy_plan or {}
    has_idea = bool((project.idea_text or "").strip()) and reqs_count > 0
    research_approved = bool(research_doc is not None and research_doc.approved)
    meeting_done = bool(first_meeting is not None and first_meeting.status == "COMPLETED")
    plan_approved = stages_map.get("STRATEGY_PLANNING") == "COMPLETED"
    db_confirmed = bool(plan.get("db_confirmed")) or builds_count >= 1
    proto_ready = prototype_version >= 1
    proto_approved = bool(plan.get("prototype_approved")) or stages_map.get("UI_UX_PROTOTYPE") == "COMPLETED" or builds_count >= 1
    built = builds_count >= 1
    qa_passed = bool(latest_test is not None and latest_test.status == "PASSED")
    sec_approved = bool(plan.get("security_approved")) and qa_passed
    delivered = project.status == "COMPLETED" and artifacts_count >= 1
    ceo_welcomed = bool(plan.get("ceo_brief_confirmed")) or has_idea
    cofounder_aligned = bool(plan.get("cofounder_confirmed")) or has_idea

    is_done = False
    missing_reason = ""
    widget: dict[str, Any] | None = None

    if agent_key == "ceo":
        is_done = ceo_welcomed
        if not is_done:
            missing_reason = "Start your project kickoff with Siva inside the CEO Cabin, then meet Co-Founder Sarika right beside him."
            widget = {
                "type": "confirm_vision",
                "title": "Welcome · Kick Off With Siva",
                "subtitle": "Click below to confirm your kickoff and meet Co-Founder Sarika right beside Siva in the CEO Cabin.",
            }
    elif agent_key == "cofounder":
        is_done = cofounder_aligned
        if not is_done:
            missing_reason = "Confirm MVP focus and v1 vision alignment with Sarika in the CEO Cabin before heading to Sakthi in 02 · Discovery."
            widget = {
                "type": "confirm_cofounder",
                "title": "Co-Founder Vision Alignment",
                "subtitle": "Align your top v1 goal with Sarika inside the CEO Cabin, then head to 02 · Discovery (Sakthi) to upload your abstract.",
            }
    elif agent_key == "ba":
        is_done = has_idea
        if not is_done:
            missing_reason = "Please upload your project abstract/requirements document or paste a short description below so I can extract user stories & MVP features."
            widget = {
                "type": "idea_upload",
                "title": "Upload Project Abstract / Description",
                "subtitle": "Attach .pdf, .md, .txt, .png, or .json (up to 5 MB) — .txt/.md files auto-populate your brief.",
                "uploads_count": uploads_count,
                "platforms": project.target_platforms or ["web", "saas"],
            }
    elif agent_key == "researcher":
        is_done = research_approved
        if not has_idea:
            missing_reason = "I need the project abstract from Sakthi first before I can run market research."
            widget = {
                "type": "idea_upload",
                "title": "Need Project Brief First",
                "subtitle": "Upload your abstract or describe your product here to trigger market research immediately.",
                "uploads_count": uploads_count,
                "platforms": project.target_platforms or ["web", "saas"],
            }
        elif not is_done:
            missing_reason = "Review the market & feasibility report below and click Approve Research so we can open the discovery meeting."
            widget = {
                "type": "approve_research",
                "title": research_doc.title if research_doc else "Research Report Ready",
                "summary": research_doc.summary if research_doc else "Ready for founder approval.",
                "risks": ((research_doc.sections or {}).get("risks") if research_doc else [])[:3],
            }
    elif agent_key == "ai_eng":
        is_done = meeting_done
        if not research_approved:
            missing_reason = "Research needs approval first — approve it below to unlock our discovery meeting questions."
            widget = {
                "type": "approve_research",
                "title": "Approve Research to Open Meeting",
                "summary": research_doc.summary if research_doc else "Approve Stage 02 research first.",
                "risks": [],
            } if research_doc else {
                "type": "idea_upload",
                "title": "Submit Project Abstract First",
                "subtitle": "Upload or enter your project idea to begin.",
                "uploads_count": uploads_count,
                "platforms": project.target_platforms or ["web", "saas"],
            }
        elif not is_done:
            missing_reason = "Answer the discovery meeting questions right here so Boopathi and I can lock AI feasibility and architecture."
            widget = {
                "type": "meeting_qa",
                "title": "Discovery Meeting Questions",
                "meeting_id": first_meeting.id if first_meeting else "",
                "questions": first_meeting.questions if first_meeting else [],
            }
    elif agent_key == "architect":
        is_done = plan_approved
        if not meeting_done:
            missing_reason = "Answer the discovery meeting questions first so I can draft your PRD, OpenAPI spec & architecture."
            widget = {
                "type": "meeting_qa",
                "title": "Complete Discovery Q&A First",
                "meeting_id": first_meeting.id if first_meeting else "",
                "questions": first_meeting.questions if first_meeting else [],
            } if first_meeting else {
                "type": "idea_upload",
                "title": "Submit Idea First",
                "subtitle": "Upload or enter your project idea to start discovery.",
                "uploads_count": uploads_count,
                "platforms": project.target_platforms or ["web", "saas"],
            }
        elif not is_done:
            missing_reason = "Review the architecture stack, stories & security controls below and approve to build your prototype."
            widget = {
                "type": "approve_plan",
                "title": "Approve Architecture & PRD",
                "stories_count": len(plan.get("user_stories") or []),
                "stack": plan.get("tech_stack") or {},
                "security": (plan.get("security_architecture") or [])[:3],
            }
    elif agent_key == "database":
        is_done = db_confirmed
        if not is_done:
            missing_reason = "Review the normalized SQL tables below and click Confirm Schema so Samiksha & Jammu can wire against locked models."
            widget = {
                "type": "confirm_schema",
                "title": "Confirm Relational Database Schema",
                "tables": ["users (id, email, password_hash, role)", "items (id, owner_id, title, status, created_at)"],
                "note": "Portable SQLite (local) → PostgreSQL (via DATABASE_URL).",
            }
    elif agent_key == "designer":
        is_done = proto_ready and proto_approved
        if not proto_ready:
            missing_reason = "Approve the Strategy Plan first so I can generate your interactive HTML5 prototype."
            widget = {
                "type": "approve_plan",
                "title": "Generate Prototype (Approve Plan)",
                "stories_count": len(plan.get("user_stories") or []),
                "stack": plan.get("tech_stack") or {},
                "security": [],
            } if meeting_done else None
        elif not is_done:
            missing_reason = "Try a visual theme on the live prototype preview below, then click Approve Prototype to start coding."
            widget = {
                "type": "prototype_picker",
                "title": f"Interactive Prototype v{prototype_version}",
                "version": prototype_version,
                "themes": ["obsidian", "aurora", "amber", "light"],
            }
    elif agent_key in {"frontend", "backend"}:
        is_done = built
        if not is_done:
            missing_reason = "Click Build Workspace below so Jammu, Gokul Kannan, Prajith & Dharani Priyan generate real code and commit a Git checkpoint."
            widget = {
                "type": "run_build",
                "title": "Build Real Project Workspace",
                "subtitle": "Generates frontend/, backend/, database/, docs/, tests/, Dockerfile & Git SHA.",
            }
    elif agent_key == "qa":
        is_done = qa_passed
        if not built:
            missing_reason = "No build exists yet — trigger the workspace build below first, then I'll run all 6 QA checks."
            widget = {
                "type": "run_build",
                "title": "Build Required Before QA",
                "subtitle": "Click to generate workspace code & run automated checks.",
            }
        elif not is_done:
            missing_reason = "Run the 6 automated checks below until all checks pass."
            widget = {
                "type": "run_qa",
                "title": "Run Automated QA & Security Suite",
                "last_status": latest_test.status if latest_test else "NOT RUN",
                "failed_count": latest_test.failed_count if latest_test else 0,
            }
    elif agent_key == "security":
        is_done = sec_approved
        if not qa_passed:
            missing_reason = "QA static checks must pass first before I sign off the security audit."
            widget = {
                "type": "run_qa",
                "title": "Run QA & Secret Scan First",
                "last_status": latest_test.status if latest_test else "NOT RUN",
                "failed_count": latest_test.failed_count if latest_test else 0,
            }
        elif not is_done:
            missing_reason = "Review the active security controls below and click Sign Off Security Audit."
            widget = {
                "type": "approve_security",
                "title": "Security Audit Sign-Off",
                "checks": [
                    "bcrypt password hashing + HS256 JWT",
                    "403 per-user project isolation",
                    "Zero leaked API keys or eval/exec calls",
                    "5 MB upload cap + file extension allowlist",
                ],
            }
    elif agent_key == "devops":
        is_done = delivered
        if not is_done:
            missing_reason = "Approve Final Release below so I package your verified source ZIP, docs & SHA-256 checksums."
            widget = {
                "type": "final_delivery",
                "title": "Approve Final Release & Package ZIP",
                "subtitle": "Generates downloadable source bundle, PRD, Architecture, API Spec, SQL Schema & Test Report.",
            }
        else:
            widget = {
                "type": "downloads_ready",
                "title": f"Release Packaged ({artifacts_count} artifacts ready)",
                "subtitle": "Download your verified ZIP and documentation right here in chat!",
            }

    return {
        "agent_key": agent_key,
        "step": idx + 1,
        "total_steps": total,
        "is_done": is_done,
        "is_blocked": False,
        "blocked_by": None,
        "missing_reason": "" if is_done else missing_reason,
        "widget": widget,
        # STRICT GATE: Never expose next_person until THIS bot's real work is complete!
        "next_person": get_next_in_relay(agent_key) if is_done else None,
    }


def evaluate_bot_gate(
    agent_key: str,
    *,
    project: Any,
    reqs_count: int,
    research_doc: Any | None,
    first_meeting: Any | None,
    stages_map: dict[str, str],
    prototype_version: int,
    builds_count: int,
    latest_test: Any | None,
    artifacts_count: int,
    uploads_count: int,
) -> dict[str, Any]:
    """Deterministically checks BOTH prerequisite steps AND `agent_key`'s own deliverable.

    - If any earlier step in the 1->12 sequence is unfinished, returns `is_blocked=True`,
      `blocked_by=<first unfinished step>`, `widget={"type": "redirect", ...}`, and
      `next_person=None` so bots strictly enforce the flow order.
    - Otherwise returns the bot's own completion gate and inline interactive widget.
    """
    inputs = dict(
        project=project,
        reqs_count=reqs_count,
        research_doc=research_doc,
        first_meeting=first_meeting,
        stages_map=stages_map,
        prototype_version=prototype_version,
        builds_count=builds_count,
        latest_test=latest_test,
        artifacts_count=artifacts_count,
        uploads_count=uploads_count,
    )
    idx = RELAY_INDEX.get(agent_key, 0)
    total = len(RELAY_STEPS)
    my_step = RELAY_STEPS[idx] if 0 <= idx < total else RELAY_STEPS[0]
    my_room_label = format_room_label(my_step["room_key"])

    for prev_idx in range(idx):
        prev = RELAY_STEPS[prev_idx]
        prev_gate = _evaluate_single_gate(prev["agent_key"], **inputs)
        if not prev_gate["is_done"]:
            prev_room_label = format_room_label(prev["room_key"])
            prev_mission = prev["mission"].rstrip(".")
            redirect_reason = (
                f"First please finish Step {prev_idx + 1}/{total} with {prev['name']} "
                f"({prev['role_title']}) in {prev_room_label}: {prev_mission}. "
                f"Once that's done, come back to {my_room_label} and I'll help you!"
            )
            return {
                "agent_key": agent_key,
                "step": idx + 1,
                "total_steps": total,
                "is_done": False,
                "is_blocked": True,
                "blocked_by": {
                    "current_step": idx + 1,
                    "next_step": prev_idx + 1,
                    "total_steps": total,
                    "agent_key": prev["agent_key"],
                    "name": prev["name"],
                    "role_title": prev["role_title"],
                    "room_key": prev["room_key"],
                    "room_label": prev_room_label,
                    "reason": prev_mission,
                    "is_final": False,
                },
                "missing_reason": redirect_reason,
                "widget": {
                    "type": "redirect",
                    "title": f"Complete Step {prev_idx + 1}/{total} First",
                    "subtitle": redirect_reason,
                    "target_agent_key": prev["agent_key"],
                    "target_name": prev["name"],
                    "target_role": prev["role_title"],
                    "target_room_key": prev["room_key"],
                    "target_room_label": prev_room_label,
                },
                "next_person": None,
            }

    return _evaluate_single_gate(agent_key, **inputs)


def get_recommended_next_from_gates(
    *,
    project: Any,
    reqs_count: int,
    research_doc: Any | None,
    first_meeting: Any | None,
    stages_map: dict[str, str],
    prototype_version: int,
    builds_count: int,
    latest_test: Any | None,
    artifacts_count: int,
    uploads_count: int,
) -> dict[str, Any]:
    """Returns the FIRST bot in the 1->12 sequence whose real work is NOT done yet."""
    total = len(RELAY_STEPS)
    for idx, step in enumerate(RELAY_STEPS):
        gate = _evaluate_single_gate(
            step["agent_key"],
            project=project,
            reqs_count=reqs_count,
            research_doc=research_doc,
            first_meeting=first_meeting,
            stages_map=stages_map,
            prototype_version=prototype_version,
            builds_count=builds_count,
            latest_test=latest_test,
            artifacts_count=artifacts_count,
            uploads_count=uploads_count,
        )
        if not gate["is_done"]:
            return {
                "current_step": idx,
                "next_step": idx + 1,
                "total_steps": total,
                "agent_key": step["agent_key"],
                "name": step["name"],
                "role_title": step["role_title"],
                "room_key": step["room_key"],
                "room_label": format_room_label(step["room_key"]),
                "reason": gate["missing_reason"] or step["mission"],
                "is_final": False,
            }
    return get_next_in_relay("devops")
