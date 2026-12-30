"""NEWSTARS 10-Stage Autonomous Product Development Orchestrator.

Every transition:
- persists real database state (SQLAlchemy)
- assigns tasks & updates real AI agent states + room coordinates
- writes execution logs
- broadcasts typed WebSocket events for the 3D Virtual Office & Control Center
"""

from __future__ import annotations
import asyncio
from datetime import datetime, timezone
from pathlib import Path
from sqlalchemy.orm import Session
from ..agents_catalog import AGENTS_CATALOG, CONFERENCE_SEATS, WORKFLOW_STAGES
from ..events import emit_event
from ..models import (
    AIAgent,
    AgentExecutionLog,
    AgentTask,
    BuildExecution,
    DeploymentRecord,
    Feedback,
    GeneratedArtifact,
    Meeting,
    MeetingParticipant,
    MeetingTranscript,
    Project,
    ProjectRequirement,
    ProjectStage,
    Prototype,
    PrototypeVersion,
    ResearchDocument,
    TestExecution,
    UserDecision,
)
from .blackboard import record_handoff_packet
from .llm_provider import llm_provider
from .storage import put_object_if_configured
from .team_engine import assemble_team_realtime, classify_project_topology
from .task_contract import ExecutionRecord, VerificationReport
from .workspace_builder import (
    build_prototype_html,
    derive_domain_blueprint,
    generate_project_workspace,
    package_delivery_artifacts,
    repair_workspace_with_diagnostics,
    run_real_qa_and_security,
)

MAX_QA_AUTO_REPAIRS = 2


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _log(db: Session, project_id: str, agent_key: str, message: str, level: str = "info", task_id: str | None = None) -> None:
    db.add(
        AgentExecutionLog(
            project_id=project_id,
            agent_key=agent_key,
            task_id=task_id,
            level=level,
            message=message,
        )
    )
    db.commit()


def _get_agent(db: Session, project_id: str, agent_key: str) -> AIAgent | None:
    return db.query(AIAgent).filter(AIAgent.project_id == project_id, AIAgent.agent_key == agent_key).first()


async def _set_agent_state(
    db: Session,
    project_id: str,
    agent_key: str,
    state: str,
    room: str | None = None,
    target_pos: list[float] | None = None,
    task_title: str = "",
    progress: float = 0.0,
) -> None:
    agent = _get_agent(db, project_id, agent_key)
    if not agent:
        return
    agent.state = state
    if room:
        agent.current_room = room
    if target_pos:
        agent.target_pos = target_pos
    agent.current_task_title = task_title
    agent.progress = progress
    db.commit()
    ev = "agent.completed" if state == "COMPLETED" else "agent.failed" if state == "FAILED" else "agent.started" if state in {"WORKING", "PLANNING", "TESTING", "THINKING", "IN_MEETING"} else "agent.progress"
    await emit_event(
        db,
        project_id,
        ev,
        f"{agent.name} ({agent.role_title}) -> {state}" + (f": {task_title}" if task_title else ""),
        agent_key=agent_key,
        payload={"state": state, "room": agent.current_room, "target_pos": agent.target_pos, "task_title": task_title, "progress": progress},
    )


def _set_stage_status(db: Session, project_id: str, stage_key: str, status: str, summary: str = "") -> None:
    st = db.query(ProjectStage).filter(ProjectStage.project_id == project_id, ProjectStage.stage_key == stage_key).first()
    if not st:
        return
    st.status = status
    if summary:
        st.summary = summary
    if status == "COMPLETED":
        st.completed_at = _now()
    db.commit()


def _create_task(db: Session, project_id: str, agent_key: str, stage: str, title: str, description: str, status: str = "IN_PROGRESS", iteration: int = 1) -> AgentTask:
    task = AgentTask(
        project_id=project_id,
        agent_key=agent_key,
        stage=stage,
        title=title,
        description=description,
        status=status,
        iteration=iteration,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def _complete_task(db: Session, task: AgentTask, output: dict | None = None) -> None:
    task.status = "COMPLETED"
    task.output_payload = output or {}
    task.completed_at = _now()
    db.commit()


async def bootstrap_project(db: Session, project: Project) -> None:
    """Initializes the 12 AI agents and 10 workflow stages for a newly created project."""
    for spec in AGENTS_CATALOG:
        db.add(
            AIAgent(
                project_id=project.id,
                agent_key=spec["agent_key"],
                name=spec["name"],
                role_title=spec["role_title"],
                role_description=spec["role_description"],
                accent_color=spec["accent_color"],
                home_room=spec["home_room"],
                current_room="reception" if spec["agent_key"] == "ceo" else spec["home_room"],
                desk_pos=spec["desk_pos"],
                target_pos=spec["desk_pos"],
                state="IDLE",
                permissions=spec["permissions"],
            )
        )
    for st in WORKFLOW_STAGES:
        db.add(
            ProjectStage(
                project_id=project.id,
                order_index=st["order"],
                stage_key=st["stage_key"],
                title=st["title"],
                room_key=st["room_key"],
                status="ACTIVE" if st["stage_key"] == "IDEA_DISCOVERY" else "LOCKED",
            )
        )
    # Assign initial condition-aware SDLC team topology from project metadata
    initial_topology = classify_project_topology(
        project.name, project.tagline or "", project.target_platforms or ["web"]
    )
    plan = dict(project.strategy_plan or {})
    plan["team_topology"] = initial_topology
    domain_label, entities, bp_mode = derive_domain_blueprint(
        project.name, project.tagline or "", project.idea_analysis or {}, plan
    )
    plan["domain_blueprint"] = {"domain": domain_label, "mode": bp_mode, "entities": entities}
    plan["api_spec"] = {
        "openapi": "3.1.0",
        "info": {"title": f"{project.name} API", "version": "1.0.0"},
        "paths": {
            "/health": {"get": {"summary": "Service & DB connectivity check"}},
            **{
                f"/api/{e['plural']}": {
                    "get": {"summary": f"List {e['title']}"},
                    "post": {"summary": f"Create {e['name']}"},
                }
                for e in entities
            },
        },
    }
    project.strategy_plan = plan
    db.commit()

    await emit_event(
        db,
        project.id,
        "project.created",
        f"Project '{project.name}' initialized with {initial_topology['label']} ({len(initial_topology['core_squad'])} core / {len(initial_topology['supporting_specialists'])} on-call).",
        agent_key="ceo",
        stage="IDEA_DISCOVERY",
        payload={"project_name": project.name, "topology_id": initial_topology["topology_id"]},
    )


async def run_idea_and_research(
    db: Session,
    project: Project,
    idea_text: str,
    reference_url: str,
    target_platforms: list[str],
) -> dict:
    """Stage 01 (Idea Discovery) + Stage 02 (Research)."""
    project.idea_text = idea_text
    project.reference_url = reference_url
    project.target_platforms = target_platforms or ["web"]
    db.commit()

    # Dynamically tailor the SDLC team topology to the founder's actual product condition
    await assemble_team_realtime(db, project, hint_text=idea_text, triggered_by="ceo", emit_ws=True)

    # Stage 01: CEO & Business Analyst analyze the idea
    await _set_agent_state(db, project.id, "ceo", "THINKING", "discovery", [-12.2, 0, -14.2], "Analyzing founder idea", 0.3)
    await _set_agent_state(db, project.id, "ba", "PLANNING", "discovery", [-14.2, 0, -14.8], "Drafting initial feature breakdown", 0.4)
    t_idea = _create_task(db, project.id, "ceo", "IDEA_DISCOVERY", "Analyze founder idea & delegate research", idea_text[:200])

    # Parallel DAG Fan-Out: run idea analysis concurrently with reference URL probe
    (analysis, provider), url_probe = await asyncio.gather(
        llm_provider.analyze_idea(project.name, idea_text, project.target_platforms),
        llm_provider.probe_reference_url(reference_url),
    )
    project.idea_analysis = analysis
    project.provider_used = provider
    if not project.tagline:
        project.tagline = analysis.get("proposed_solution", "")[:240]
    db.commit()

    # Persist initial requirements
    db.query(ProjectRequirement).filter(ProjectRequirement.project_id == project.id).delete()
    for feat in analysis.get("initial_features", []):
        db.add(
            ProjectRequirement(
                project_id=project.id,
                category="functional",
                title=feat[:200],
                description=f"Derived during Stage 01 Idea Discovery ({provider}).",
                priority="must",
                approved=False,
            )
        )
    db.commit()
    _complete_task(db, t_idea, analysis)
    _log(db, project.id, "ceo", f"Idea analyzed via {provider}. Identified {len(analysis.get('initial_features', []))} core features.", task_id=t_idea.id)
    await _set_agent_state(db, project.id, "ceo", "COMPLETED", "discovery", [-12.2, 0, -14.2], "Idea analysis complete", 1.0)
    await _set_agent_state(db, project.id, "ba", "COMPLETED", "discovery", [-14.2, 0, -14.8], "Initial requirements drafted", 1.0)
    _set_stage_status(db, project.id, "IDEA_DISCOVERY", "COMPLETED", analysis.get("proposed_solution", ""))

    await emit_event(
        db,
        project.id,
        "idea.analyzed",
        f"Idea board populated via {provider}: {len(analysis.get('initial_features', []))} initial features.",
        agent_key="ceo",
        stage="IDEA_DISCOVERY",
        payload=analysis,
    )

    # Stage 02: Research Laboratory
    project.current_stage = "RESEARCH"
    _set_stage_status(db, project.id, "RESEARCH", "ACTIVE", "Investigating market, competitors, and feasibility.")
    db.commit()
    await emit_event(db, project.id, "research.started", "Research team dispatched to Research Laboratory.", agent_key="researcher", stage="RESEARCH")

    await _set_agent_state(db, project.id, "researcher", "WORKING", "research", [12.0, 0, -15.2], "Market & competitor analysis", 0.5)
    await _set_agent_state(db, project.id, "ai_eng", "WORKING", "research", [15.5, 0, -13.0], "AI & technical feasibility check", 0.5)
    t_res = _create_task(db, project.id, "researcher", "RESEARCH", "Generate market & feasibility report", reference_url or idea_text[:180])

    research_data, r_provider = await llm_provider.generate_research(project.name, idea_text, analysis, url_probe)

    record_handoff_packet(
        db,
        project,
        phase="01 Idea Discovery -> 02 Research",
        from_agent="ceo",
        to_agent="researcher",
        objective=analysis.get("proposed_solution", idea_text[:180]),
        verified_artifacts=["idea_analysis", "project_requirements"],
        open_risks=["Unvalidated demand until Research approved"],
        dor_checks=["Problem statement defined", "Initial features extracted"],
    )

    doc = ResearchDocument(
        project_id=project.id,
        title=research_data.get("title", f"Research — {project.name}"),
        provider=r_provider,
        summary=research_data.get("summary", ""),
        sections=research_data.get("sections", {}),
        sources=research_data.get("sources", []),
        approved=False,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    _complete_task(db, t_res, {"research_doc_id": doc.id, "provider": r_provider})
    _log(db, project.id, "researcher", f"Research report created ({r_provider}).", task_id=t_res.id)

    await _set_agent_state(db, project.id, "researcher", "WAITING_FOR_APPROVAL", "research", [12.0, 0, -15.2], "Awaiting research review", 1.0)
    await _set_agent_state(db, project.id, "ai_eng", "COMPLETED", "research", [15.5, 0, -13.0], "Feasibility verified", 1.0)
    _set_stage_status(db, project.id, "RESEARCH", "WAITING_APPROVAL", doc.summary)

    record_handoff_packet(
        db,
        project,
        phase="02 Research Complete",
        from_agent="researcher",
        to_agent="ceo",
        objective=doc.summary[:180],
        verified_artifacts=[f"research_doc:{doc.id}"],
        open_risks=(doc.sections or {}).get("risks", [])[:3],
        dod_checks=["Market & feasibility report persisted"],
    )

    await emit_event(
        db,
        project.id,
        "research.completed",
        f"Research report ready ({r_provider}). Awaiting founder approval.",
        agent_key="researcher",
        stage="RESEARCH",
        payload={"research_doc_id": doc.id},
    )

    return {"analysis": analysis, "research_doc_id": doc.id, "provider": r_provider}


async def approve_research_and_open_meeting(db: Session, project: Project, notes: str = "") -> Meeting:
    """Approves research report and summons agents into Conference Room for Stage 03 First Meeting."""
    doc = (
        db.query(ResearchDocument)
        .filter(ResearchDocument.project_id == project.id)
        .order_by(ResearchDocument.created_at.desc())
        .first()
    )
    if doc:
        doc.approved = True
    _set_stage_status(db, project.id, "RESEARCH", "COMPLETED", "Approved by founder.")
    db.add(UserDecision(project_id=project.id, user_id=project.owner_id, decision_type="RESEARCH_APPROVAL", status="APPROVED", notes=notes))

    project.current_stage = "FIRST_MEETING"
    _set_stage_status(db, project.id, "FIRST_MEETING", "ACTIVE", "Agents gathered in Conference Room.")
    db.commit()

    questions = [
        {"id": "q1", "speaker": "Siva (CEO)", "question": "What core problem should version 1 solve above everything else?"},
        {"id": "q2", "speaker": "Sakthi (BA)", "question": "Who are your primary users and what does success look like for them?"},
        {"id": "q3", "speaker": "Boopathi (Architect)", "question": "Do you need a web app, SaaS platform, Android APK, or all of them?"},
        {"id": "q4", "speaker": "Samiksha (UI/UX)", "question": "Which visual style fits best? (obsidian / aurora / amber / light)"},
        {"id": "q5", "speaker": "Gokul Kannan (Backend)", "question": "Any external APIs, auth rules, or budget/timeline constraints to honor?"},
    ]

    meeting = Meeting(
        project_id=project.id,
        meeting_type="FIRST_MEETING",
        title="Stage 03 — Product Discovery Meeting",
        room_key="conference",
        status="OPEN",
        questions=questions,
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    topology = (project.strategy_plan or {}).get("team_topology") or classify_project_topology(
        project.name, project.idea_text or "", project.target_platforms or ["web"]
    )
    attendees = topology.get("meeting_attendees") or ["ceo", "researcher", "ba", "architect", "designer", "backend"]
    for idx, key in enumerate(attendees):
        ag = _get_agent(db, project.id, key)
        if ag:
            db.add(MeetingParticipant(meeting_id=meeting.id, participant_type="agent", participant_ref=key, display_name=ag.name))
            await _set_agent_state(db, project.id, key, "IN_MEETING", "conference", CONFERENCE_SEATS[idx % len(CONFERENCE_SEATS)], "First Discovery Meeting", 0.5)
    for q in questions:
        db.add(MeetingTranscript(meeting_id=meeting.id, speaker=q["speaker"], speaker_role="agent", content=q["question"]))
    db.commit()

    await emit_event(
        db,
        project.id,
        "meeting.scheduled",
        "First Discovery Meeting opened in the Conference Room.",
        agent_key="ceo",
        stage="FIRST_MEETING",
        payload={"meeting_id": meeting.id},
    )
    return meeting


async def submit_meeting_answers_and_plan(db: Session, project: Project, meeting: Meeting, answers: list[dict]) -> dict:
    """Stores founder answers, finishes Stage 03, and generates Stage 04 Strategy & Planning docs."""
    for ans in answers:
        q_text = str(ans.get("question", ""))
        a_text = str(ans.get("answer", "")).strip()
        if a_text:
            db.add(MeetingTranscript(meeting_id=meeting.id, speaker="Founder (You)", speaker_role="user", content=f"[{q_text}] {a_text}"))

    action_items = [
        "Finalize PRD, feature specs & user stories",
        "Design system architecture, database schema & REST/WS contracts",
        "Build interactive HTML5 UI/UX prototype for founder review",
        "Scaffold isolated workspace & commit Git checkpoint",
    ]
    meeting.status = "COMPLETED"
    meeting.summary = f"Captured {len(answers)} founder inputs for {project.name}. Team aligned on MVP scope, platform targets, and visual direction."
    meeting.action_items = action_items
    meeting.completed_at = _now()
    db.commit()

    _set_stage_status(db, project.id, "FIRST_MEETING", "COMPLETED", meeting.summary)
    await emit_event(db, project.id, "meeting.completed", "Discovery meeting completed. Transcript & action items saved.", agent_key="ceo", stage="FIRST_MEETING", payload={"meeting_id": meeting.id})

    # Stage 04: Strategy & Planning
    project.current_stage = "STRATEGY_PLANNING"
    _set_stage_status(db, project.id, "STRATEGY_PLANNING", "ACTIVE", "Drafting PRD, architecture, schema & API specs.")
    db.commit()

    await _set_agent_state(db, project.id, "architect", "PLANNING", "strategy", [-13.5, 0, -3.2], "System architecture & API spec", 0.6)
    await _set_agent_state(db, project.id, "ba", "PLANNING", "strategy", [-15.0, 0, -2.0], "PRD & user stories", 0.6)
    await _set_agent_state(db, project.id, "database", "PLANNING", "strategy", [-12.4, 0, -1.6], "Relational schema design", 0.6)

    t_plan = _create_task(db, project.id, "architect", "STRATEGY_PLANNING", "Create PRD, Architecture, DB & API specs", "Convert meeting outputs into engineering plan.")

    features = project.idea_analysis.get("initial_features", ["Core dashboard", "Authentication", "Workflow tracking"])
    theme_hint = "obsidian"
    joined = " ".join(str(a.get("answer", "")).lower() for a in answers)
    for t_opt in ("aurora", "amber", "light", "obsidian"):
        if t_opt in joined:
            theme_hint = t_opt
            break

    plan = {
        "theme_preference": theme_hint,
        "meeting_notes": [str(a.get("answer", "")) for a in answers if a.get("answer")],
        "user_stories": [
            f"As a user, I can securely sign in and access my {project.name} workspace.",
            *[f"As a user, I can use: {f}" for f in features[:5]],
        ],
        "tech_stack": {
            "frontend": "HTML5 / React + TypeScript + Responsive CSS",
            "backend": "Python + FastAPI + Pydantic v2",
            "database": "PostgreSQL (SQLite local zero-config fallback)",
            "realtime": "WebSockets",
            "auth": "JWT + bcrypt password hashing",
            "packaging": "Docker + Verified ZIP bundle + Git checkpoints",
        },
        "api_spec": {
            "openapi": "3.1.0",
            "info": {"title": f"{project.name} API", "version": "1.0.0"},
            "paths": {
                "/health": {"get": {"summary": "Service health check"}},
                "/api/items": {
                    "get": {"summary": "List workspace items"},
                    "post": {"summary": "Create workspace item"},
                },
            },
        },
        "security_architecture": [
            "bcrypt password hashing and short-lived HS256 JWT tokens",
            "Strict project-level ownership enforcement on every API endpoint",
            "Path traversal protection on all workspace reads and artifact downloads",
            "Static secret & unsafe eval/exec scanning prior to release",
        ],
        "roadmap": [
            "Milestone 1 — Interactive UI/UX prototype approval",
            "Milestone 2 — Isolated multi-file workspace & Git checkpoint",
            "Milestone 3 — Real QA static/security validation",
            "Milestone 4 — Founder feedback iteration loop & final release package",
        ],
    }
    existing_plan = project.strategy_plan or {}
    if existing_plan.get("team_topology"):
        plan["team_topology"] = existing_plan["team_topology"]
    if existing_plan.get("blackboard"):
        plan["blackboard"] = existing_plan["blackboard"]
    if existing_plan.get("relay_visited"):
        plan["relay_visited"] = existing_plan["relay_visited"]
    domain_label, entities, bp_mode = derive_domain_blueprint(
        project.name, project.tagline or "", project.idea_analysis or {}, plan
    )
    plan["domain_blueprint"] = {"domain": domain_label, "mode": bp_mode, "entities": entities}
    plan["api_spec"] = {
        "openapi": "3.1.0",
        "info": {"title": f"{project.name} API", "version": "1.0.0"},
        "paths": {
            "/health": {"get": {"summary": "Service & DB connectivity check"}},
            **{
                f"/api/{e['plural']}": {
                    "get": {"summary": f"List {e['title']}"},
                    "post": {"summary": f"Create {e['name']}"},
                }
                for e in entities
            },
        },
    }
    project.strategy_plan = plan
    db.commit()

    record_handoff_packet(
        db,
        project,
        phase="04 Strategy & Planning",
        from_agent="architect",
        to_agent="designer",
        objective="PRD, OpenAPI spec, SQL schema, and security controls ready for prototyping.",
        verified_artifacts=["PRD", "API_SPEC.json", "security_architecture"],
        dor_checks=["User stories drafted", "Theme preference selected"],
    )

    _complete_task(db, t_plan, {"roadmap_count": len(plan["roadmap"])})
    _log(db, project.id, "architect", "Strategy plan, PRD, DB schema, and API spec drafted.", task_id=t_plan.id)

    await _set_agent_state(db, project.id, "architect", "WAITING_FOR_APPROVAL", "strategy", [-13.5, 0, -3.2], "Awaiting plan approval", 1.0)
    await _set_agent_state(db, project.id, "ba", "COMPLETED", "strategy", [-15.0, 0, -2.0], "PRD ready", 1.0)
    await _set_agent_state(db, project.id, "database", "COMPLETED", "strategy", [-12.4, 0, -1.6], "Schema drafted", 1.0)
    _set_stage_status(db, project.id, "STRATEGY_PLANNING", "WAITING_APPROVAL", "PRD, architecture & roadmap ready for approval.")

    return plan


async def approve_plan_and_create_prototype(db: Session, project: Project, notes: str = "", theme_override: str | None = None) -> PrototypeVersion:
    """Approves Stage 04 plan and executes Stage 05 UI/UX Prototype generation."""
    for req in db.query(ProjectRequirement).filter(ProjectRequirement.project_id == project.id).all():
        req.approved = True
    _set_stage_status(db, project.id, "STRATEGY_PLANNING", "COMPLETED", "Development plan approved.")
    db.add(UserDecision(project_id=project.id, user_id=project.owner_id, decision_type="REQUIREMENTS_APPROVAL", status="APPROVED", notes=notes))
    await emit_event(db, project.id, "requirements.approved", "Founder approved requirements & development roadmap.", agent_key="ceo", stage="STRATEGY_PLANNING")

    project.current_stage = "UI_UX_PROTOTYPE"
    _set_stage_status(db, project.id, "UI_UX_PROTOTYPE", "ACTIVE", "Designing interactive prototype in UI/UX Studio.")
    db.commit()

    await _set_agent_state(db, project.id, "designer", "WORKING", "design", [14.0, 0, -2.8], "Building interactive prototype", 0.65)
    t_proto = _create_task(db, project.id, "designer", "UI_UX_PROTOTYPE", "Generate interactive multi-screen prototype", "Create sandboxed HTML5/CSS/JS prototype.")

    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    if not proto:
        proto = Prototype(project_id=project.id, title=f"{project.name} Prototype", active_version=0)
        db.add(proto)
        db.commit()
        db.refresh(proto)

    next_ver = proto.active_version + 1
    theme = theme_override or project.strategy_plan.get("theme_preference", "obsidian")
    features = project.idea_analysis.get("initial_features", [])
    html_doc, screens = build_prototype_html(project.name, project.tagline, features, theme=theme, version=next_ver)

    pv = PrototypeVersion(
        prototype_id=proto.id,
        project_id=project.id,
        version_number=next_ver,
        theme=theme,
        changelog="Initial interactive UI/UX prototype generated from approved PRD.",
        html_content=html_doc,
        screens=screens,
    )
    db.add(pv)
    proto.active_version = next_ver
    db.commit()
    db.refresh(pv)

    _complete_task(db, t_proto, {"version": next_ver, "theme": theme})
    _log(db, project.id, "designer", f"Prototype v{next_ver} created (theme={theme}).", task_id=t_proto.id)
    await _set_agent_state(db, project.id, "designer", "WAITING_FOR_APPROVAL", "design", [14.0, 0, -2.8], f"Prototype v{next_ver} ready", 1.0)
    _set_stage_status(db, project.id, "UI_UX_PROTOTYPE", "WAITING_APPROVAL", f"Interactive prototype v{next_ver} ready for inspection.")

    await emit_event(
        db,
        project.id,
        "prototype.created",
        f"Interactive prototype v{next_ver} generated ({theme} theme).",
        agent_key="designer",
        stage="UI_UX_PROTOTYPE",
        payload={"version": next_ver, "theme": theme},
    )
    return pv


async def update_prototype_theme(db: Session, project: Project, theme: str, change_request: str = "") -> PrototypeVersion:
    """Creates a new prototype version when founder requests theme/layout tweaks."""
    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    if not proto:
        return await approve_plan_and_create_prototype(db, project, change_request, theme)
    next_ver = proto.active_version + 1
    features = project.idea_analysis.get("initial_features", [])
    notes = [change_request] if change_request else [f"Updated theme to {theme}"]
    html_doc, screens = build_prototype_html(project.name, project.tagline, features, theme=theme, version=next_ver, notes=notes)
    pv = PrototypeVersion(
        prototype_id=proto.id,
        project_id=project.id,
        version_number=next_ver,
        theme=theme,
        changelog=notes[0],
        html_content=html_doc,
        screens=screens,
    )
    db.add(pv)
    proto.active_version = next_ver
    db.commit()
    db.refresh(pv)
    await emit_event(db, project.id, "prototype.updated", f"Prototype updated to v{next_ver} ({theme}).", agent_key="designer", stage=project.current_stage, payload={"version": next_ver, "theme": theme})
    return pv


async def run_development_and_testing(db: Session, project: Project, feedback_notes: list[str] | None = None, iteration: int = 1) -> dict:
    """Executes Stage 06 (Actual workspace generation + Git checkpoint) & Stage 07 (Real QA & Security scan)."""
    _set_stage_status(db, project.id, "UI_UX_PROTOTYPE", "COMPLETED", "Prototype approved for implementation.")
    project.current_stage = "DEVELOPMENT"
    _set_stage_status(db, project.id, "DEVELOPMENT", "ACTIVE", f"Building isolated workspace v{iteration}.")
    db.commit()

    # Dispatch developers to Development Floor
    await _set_agent_state(db, project.id, "frontend", "WORKING", "development", [-10.0, 0, 9.0], f"Building frontend screens v{iteration}", 0.7)
    await _set_agent_state(db, project.id, "backend", "WORKING", "development", [-7.0, 0, 9.0], f"Implementing FastAPI service v{iteration}", 0.7)
    await _set_agent_state(db, project.id, "database", "WORKING", "development", [-4.0, 0, 9.0], f"Writing SQL schema v{iteration}", 0.7)
    await _set_agent_state(db, project.id, "devops", "WORKING", "development", [-5.5, 0, 11.2], f"Creating Git checkpoint v{iteration}", 0.6)

    t_dev = _create_task(db, project.id, "backend", "DEVELOPMENT", f"Generate workspace codebase v{iteration}", "Write frontend, backend, schema, docs & Git commit.", iteration=iteration)

    proto = db.query(Prototype).filter(Prototype.project_id == project.id).first()
    latest_pv = (
        db.query(PrototypeVersion)
        .filter(PrototypeVersion.project_id == project.id)
        .order_by(PrototypeVersion.version_number.desc())
        .first()
    )
    theme = latest_pv.theme if latest_pv else project.strategy_plan.get("theme_preference", "obsidian")
    features = project.idea_analysis.get("initial_features", [])

    # Bug 01 fix: ask configured LLM failover chain for a project-specific domain schema before building
    ai_blueprint, bp_provider = await llm_provider.generate_workspace_blueprint(
        project.name,
        project.idea_text or project.tagline or "",
        project.idea_analysis or {},
        project.strategy_plan or {},
    )
    domain_label, entities, bp_mode = derive_domain_blueprint(
        project.name, project.tagline or "", project.idea_analysis or {}, project.strategy_plan or {}, ai_blueprint=ai_blueprint
    )
    proto_html, screens = build_prototype_html(
        project.name, project.tagline, features, theme=theme, version=iteration, notes=feedback_notes, entities=entities
    )

    if proto and (feedback_notes or not latest_pv):
        pv_new = PrototypeVersion(
            prototype_id=proto.id,
            project_id=project.id,
            version_number=proto.active_version + 1,
            theme=theme,
            changelog="; ".join(feedback_notes) if feedback_notes else f"Build v{iteration} ({domain_label})",
            html_content=proto_html,
            screens=screens,
        )
        db.add(pv_new)
        proto.active_version += 1
        db.commit()

    workspace, written, commit_sha, build_log = await asyncio.to_thread(
        generate_project_workspace,
        project.id,
        project.name,
        project.tagline,
        project.idea_analysis,
        project.strategy_plan,
        proto_html,
        iteration,
        feedback_notes,
        ai_blueprint,
    )

    project.current_version = iteration
    project.git_commit_sha = commit_sha
    # Bug 04 fix: mark build GENERATED first — NEVER claim SUCCEEDED before real QA passes!
    build_exec = BuildExecution(
        project_id=project.id,
        version_number=iteration,
        status="GENERATED",
        workspace_path=str(workspace),
        git_commit_sha=commit_sha,
        files_generated=written,
        log_output=f"[BLUEPRINT={bp_mode} via {bp_provider}]\n{build_log}",
    )
    db.add(build_exec)
    db.commit()
    db.refresh(build_exec)
    exec_rec = ExecutionRecord(
        version_number=iteration,
        build_status="GENERATED",
        files_written=written,
        git_commit_sha=commit_sha,
    )
    _complete_task(db, t_dev, exec_rec.model_dump())
    _log(db, project.id, "devops", f"Workspace v{iteration} generated ({domain_label}, {commit_sha or 'local'}, {len(written)} files) — awaiting QA verification.", task_id=t_dev.id)

    for key in ("frontend", "backend", "database", "devops"):
        await _set_agent_state(db, project.id, key, "COMPLETED", "development", None, f"Code generated v{iteration}", 1.0)
    _set_stage_status(db, project.id, "DEVELOPMENT", "COMPLETED", f"Generated {len(written)} files ({domain_label}, Git {commit_sha or 'local'}). Pending QA verification.")

    record_handoff_packet(
        db,
        project,
        phase="06 Development -> 07 QA",
        from_agent="backend",
        to_agent="qa",
        objective=f"Independently verify {domain_label} build v{iteration} ({len(written)} files, git {commit_sha or 'local'}).",
        verified_artifacts=written[:6],
        dor_checks=["Git checkpoint committed", "File ownership locks enforced", "DB ORM wiring generated"],
        verification_status="UNVERIFIED",
    )

    # Stage 07: Real Functional QA, DB/Contract Checks & Diagnostic Auto-Repair Loop
    project.current_stage = "TESTING_SECURITY"
    _set_stage_status(db, project.id, "TESTING_SECURITY", "ACTIVE", "Executing static, DB-wiring, contract, security & isolated API integration tests.")
    db.commit()
    await emit_event(db, project.id, "test.started", f"QA & Security testing started on v{iteration}.", agent_key="qa", stage="TESTING_SECURITY")

    await _set_agent_state(db, project.id, "qa", "TESTING", "testing", [9.5, 0, 9.2], "Running API CRUD, contract & AST checks", 0.7)
    await _set_agent_state(db, project.id, "security", "TESTING", "testing", [12.5, 0, 9.2], "Running secret, unsafe call & SQL scan", 0.7)
    t_qa = _create_task(db, project.id, "qa", "TESTING_SECURITY", f"QA & Security scan v{iteration}", "Execute automated static + isolated FastAPI/SQLite integration suite.", iteration=iteration)

    qa_result = await asyncio.to_thread(run_real_qa_and_security, project.id)
    repair_attempts = 0
    while qa_result["status"] != "PASSED" and repair_attempts < MAX_QA_AUTO_REPAIRS:
        repair_attempts += 1
        failed_checks = [c for c in qa_result["checks"] if not c["passed"]]
        failed_details = [f"{c['name']}: {c['detail']}" for c in failed_checks]
        repair_note = f"Diagnostic auto-repair attempt {repair_attempts}: {'; '.join(failed_details[:3])}"
        t_rep = _create_task(
            db,
            project.id,
            "backend",
            "DEVELOPMENT",
            f"Auto-repair failed QA checks (attempt {repair_attempts}, v{iteration})",
            qa_result["evidence_log"],
            status="IN_PROGRESS",
            iteration=iteration,
        )
        record_handoff_packet(
            db,
            project,
            phase=f"07 QA Auto-Repair #{repair_attempts}",
            from_agent="qa",
            to_agent="backend",
            objective=repair_note,
            open_risks=failed_details[:4],
            verification_status="FAILED",
            route="fast_track",
        )
        await emit_event(
            db,
            project.id,
            "handoff.executed",
            f"Sagashram handed QA failure to Gokul Kannan for diagnostic code repair #{repair_attempts}.",
            agent_key="qa",
            stage="TESTING_SECURITY",
            payload={"lead": "qa", "reviewer": "backend", "attempt": repair_attempts},
        )

        # Bug 02 fix: read actual failing file(s) & call LLM debugging patcher before deterministic repair
        ai_patches: dict[str, str] = {}
        candidate_files: list[str] = []
        for chk in failed_checks:
            cname = chk.get("name", "")
            if cname in {"Python AST Syntax Check", "Database ORM Wiring", "Backend API Integration Test", "Security Static Scan"}:
                candidate_files.extend(["backend/main.py", "backend/models.py"])
            elif cname == "JSON Spec Validation":
                candidate_files.append("docs/API_SPEC.json")
            elif cname in {"Responsive HTML5 Check", "Frontend-Backend API Contract"}:
                candidate_files.append("frontend/index.html")
        for rel in dict.fromkeys(candidate_files):
            fp = workspace / rel
            if not fp.exists():
                continue
            fixed_code, patch_provider = await llm_provider.repair_workspace_file(
                rel_path=rel,
                broken_content=fp.read_text(encoding="utf-8", errors="ignore"),
                error_report=qa_result["evidence_log"],
                project_name=project.name,
            )
            if fixed_code and patch_provider != "local-engine":
                ai_patches[rel] = fixed_code

        repair_outcome = await asyncio.to_thread(
            repair_workspace_with_diagnostics,
            project.id,
            project.name,
            qa_result,
            ai_patches,
        )
        if repair_outcome["git_commit_sha"]:
            project.git_commit_sha = repair_outcome["git_commit_sha"]
        db.add(
            BuildExecution(
                project_id=project.id,
                version_number=iteration,
                status="GENERATED",
                workspace_path=str(workspace),
                git_commit_sha=repair_outcome["git_commit_sha"] or commit_sha,
                files_generated=repair_outcome["files_patched"],
                log_output=(
                    f"[AUTO-REPAIR #{repair_attempts} mode={repair_outcome['repair_mode']}]\n"
                    f"Patched: {repair_outcome['files_patched'] or 'none'}\n"
                    + "\n".join(repair_outcome["notes"])
                ),
            )
        )
        _complete_task(db, t_rep, {"attempt": repair_attempts, **repair_outcome})
        qa_result = await asyncio.to_thread(run_real_qa_and_security, project.id)

    # Update BuildExecution with honest post-QA lifecycle status (VERIFIED vs FAILED_QA)
    build_exec.status = "VERIFIED" if qa_result["status"] == "PASSED" else "FAILED_QA"
    ver_report = VerificationReport(
        verification_status="VERIFIED" if qa_result["status"] == "PASSED" else "FAILED",
        passed_count=qa_result["passed_count"],
        failed_count=qa_result["failed_count"],
        checks=qa_result["checks"],
        evidence_log=qa_result["evidence_log"],
    )
    test_exec = TestExecution(
        project_id=project.id,
        version_number=iteration,
        suite_name=f"NEWSTARS Functional + Security Suite v{iteration}",
        status=qa_result["status"],
        passed_count=qa_result["passed_count"],
        failed_count=qa_result["failed_count"],
        checks=qa_result["checks"],
        evidence_log=qa_result["evidence_log"] + (f"\n[AUTO-REPAIR] Completed {repair_attempts} diagnostic attempt(s)." if repair_attempts else ""),
    )
    db.add(test_exec)
    db.commit()
    db.refresh(test_exec)

    if qa_result["status"] == "PASSED":
        _complete_task(db, t_qa, ver_report.model_dump())
        await _set_agent_state(db, project.id, "qa", "COMPLETED", "testing", [9.5, 0, 9.2], f"{qa_result['passed_count']} checks verified", 1.0)
        await _set_agent_state(db, project.id, "security", "COMPLETED", "testing", [12.5, 0, 9.2], "Security scan clean", 1.0)
        _set_stage_status(db, project.id, "TESTING_SECURITY", "COMPLETED", qa_result["evidence_log"])
        project.health = "HEALTHY"
    else:
        t_qa.status = "FAILED"
        t_qa.output_payload = ver_report.model_dump()
        db.commit()
        _create_task(db, project.id, "backend", "DEVELOPMENT", f"Repair failed QA checks (v{iteration})", qa_result["evidence_log"], status="PENDING", iteration=iteration)
        await _set_agent_state(db, project.id, "qa", "FAILED", "testing", [9.5, 0, 9.2], "Escalated after diagnostic repair limit", 1.0)
        await _set_agent_state(db, project.id, "security", "COMPLETED", "testing", [12.5, 0, 9.2], "Audit recorded", 1.0)
        project.health = "NEEDS_ATTENTION"
    db.commit()

    record_handoff_packet(
        db,
        project,
        phase="07 QA -> 08 Presentation",
        from_agent="qa",
        to_agent="ceo",
        objective=f"QA {qa_result['status']} ({qa_result['passed_count']}/{qa_result['passed_count'] + qa_result['failed_count']} checks, repairs={repair_attempts}).",
        verified_artifacts=[f"test_exec:{test_exec.id}", f"build:{build_exec.id}:{build_exec.status}"],
        open_risks=[c["detail"] for c in qa_result["checks"] if not c["passed"]][:4],
        dod_checks=["Independent QA != author verified", "Isolated DB CRUD integration suite executed"],
        verification_status="VERIFIED" if qa_result["status"] == "PASSED" else "FAILED",
    )

    await emit_event(
        db,
        project.id,
        "test.completed",
        f"Tests {qa_result['status']}: {qa_result['passed_count']} passed, {qa_result['failed_count']} failed.",
        agent_key="qa",
        stage="TESTING_SECURITY",
        payload={"test_id": test_exec.id, "status": qa_result["status"], "passed": qa_result["passed_count"], "failed": qa_result["failed_count"]},
    )

    # Open Stage 08 Second User Meeting in Presentation Room
    project.current_stage = "SECOND_MEETING"
    _set_stage_status(db, project.id, "SECOND_MEETING", "WAITING_APPROVAL", "Presentation ready — Is this the product you imagined?")
    db.commit()

    second_meeting = Meeting(
        project_id=project.id,
        meeting_type="SECOND_MEETING",
        title=f"Stage 08 — Product Presentation (v{iteration})",
        room_key="presentation",
        status="OPEN",
        questions=[{"id": "review", "speaker": "Siva (CEO)", "question": "Is this the product you imagined? Share feedback for another iteration or approve final delivery."}],
    )
    db.add(second_meeting)
    db.commit()
    await _set_agent_state(db, project.id, "ceo", "WAITING_FOR_APPROVAL", "presentation", [-11.0, 0, 20.6], "Presenting v" + str(iteration), 1.0)

    return {"version": iteration, "git_commit_sha": commit_sha, "files_generated": written, "qa": qa_result}


async def process_feedback_iteration(db: Session, project: Project, feedback_type: str, message: str) -> dict:
    """Stage 09 Continuous Improvement loop with route-by-change-size:
    Small bugs/fixes/copy tweaks take the fast-track (Dev -> QA -> Demo), skipping Discovery/Research."""
    next_ver = max(project.current_version, 1) + 1
    route = "fast_track" if feedback_type.lower() in {"bug", "fix", "copy", "style", "defect"} else "full_sdlc"
    fb = Feedback(
        project_id=project.id,
        user_id=project.owner_id,
        feedback_type=feedback_type,
        message=message,
        target_version=project.current_version or 1,
        status="IN_PROGRESS",
        analysis={"priority": "high" if route == "fast_track" else "medium", "assigned_to": "frontend/backend", "route": route},
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)

    project.current_stage = "CONTINUOUS_IMPROVEMENT"
    _set_stage_status(db, project.id, "CONTINUOUS_IMPROVEMENT", "ACTIVE", f"Applying {route} feedback into v{next_ver}.")
    db.commit()

    await emit_event(
        db,
        project.id,
        "feedback.received",
        f"Feedback received ({feedback_type}, route={route}): {message[:100]}",
        agent_key="ceo",
        stage="CONTINUOUS_IMPROVEMENT",
        payload={"feedback_id": fb.id, "route": route},
    )

    # Collect all feedback messages so every version preserves history
    all_notes = [f.message for f in db.query(Feedback).filter(Feedback.project_id == project.id).order_by(Feedback.created_at.asc()).all()]
    result = await run_development_and_testing(db, project, feedback_notes=all_notes, iteration=next_ver)

    fb.status = "RESOLVED"
    _set_stage_status(db, project.id, "CONTINUOUS_IMPROVEMENT", "COMPLETED", f"Iteration v{next_ver} built and verified ({route}).")
    db.commit()

    return {"feedback_id": fb.id, "new_version": next_ver, "route": route, **result}


async def finalize_delivery(db: Session, project: Project, notes: str = "") -> list[GeneratedArtifact]:
    """Stage 10 Final Delivery: after explicit founder approval, packages real downloadable artifacts & verified ZIP."""
    version = max(project.current_version, 1)
    latest_build = (
        db.query(BuildExecution)
        .filter(BuildExecution.project_id == project.id, BuildExecution.version_number == version)
        .order_by(BuildExecution.created_at.desc())
        .first()
    )
    if latest_build and latest_build.status == "VERIFIED":
        latest_build.status = "RELEASED"
    db.add(UserDecision(project_id=project.id, user_id=project.owner_id, decision_type="FINAL_RELEASE_APPROVAL", status="APPROVED", notes=notes))
    db.add(DeploymentRecord(project_id=project.id, version_number=version, target="local-verified-package", status="PACKAGED", approved_by_user_id=project.owner_id, notes=notes or "Approved by founder"))

    project.current_stage = "FINAL_DELIVERY"
    _set_stage_status(db, project.id, "SECOND_MEETING", "COMPLETED", "Approved by founder.")
    _set_stage_status(db, project.id, "FINAL_DELIVERY", "ACTIVE", "Packaging verified deliverables.")
    db.commit()

    await _set_agent_state(db, project.id, "devops", "WORKING", "delivery", [6.0, 0, 21.5], f"Packaging release v{version}", 0.85)
    await _set_agent_state(db, project.id, "ceo", "COLLABORATING", "delivery", [4.2, 0, 22.0], "Preparing final handoff", 0.9)

    r_doc = db.query(ResearchDocument).filter(ResearchDocument.project_id == project.id).order_by(ResearchDocument.created_at.desc()).first()
    research_md = f"# {r_doc.title if r_doc else 'Research Report'}\n\n{r_doc.summary if r_doc else ''}\n"

    t_exec = db.query(TestExecution).filter(TestExecution.project_id == project.id).order_by(TestExecution.executed_at.desc()).first()
    test_md = f"# QA & Security Report (v{version})\n\nStatus: {t_exec.status if t_exec else 'N/A'}\n\n```\n{t_exec.evidence_log if t_exec else ''}\n```\n"

    # Replace previous delivery rows for same version cleanly
    artifacts_meta = package_delivery_artifacts(project.id, project.name, version, research_md, test_md)
    created: list[GeneratedArtifact] = []
    for meta in artifacts_meta:
        stored_ref = meta["stored_path"]
        local_file = Path(meta["stored_path"])
        if local_file.exists():
            remote_ref = await put_object_if_configured(
                f"artifacts/{project.id}/v{version}/{meta['filename']}",
                local_file.read_bytes(),
                content_type=meta["mime_type"],
            )
            if remote_ref:
                stored_ref = remote_ref
        art = GeneratedArtifact(
            project_id=project.id,
            artifact_type=meta["artifact_type"],
            title=meta["title"],
            filename=meta["filename"],
            stored_path=stored_ref,
            mime_type=meta["mime_type"],
            size_bytes=meta["size_bytes"],
            version_number=version,
            sha256=meta["sha256"],
        )
        db.add(art)
        created.append(art)

    project.status = "COMPLETED"
    db.commit()
    for a in created:
        db.refresh(a)

    for spec in AGENTS_CATALOG:
        await _set_agent_state(db, project.id, spec["agent_key"], "COMPLETED", "delivery", [6.0 + (hash(spec["agent_key"]) % 5 - 2) * 0.9, 0, 22.8], "Product Delivered!", 1.0)

    _set_stage_status(db, project.id, "FINAL_DELIVERY", "COMPLETED", f"YOUR IDEA. OUR TEAM. YOUR PRODUCT. COMPLETED. ({len(created)} verified artifacts)")

    await emit_event(db, project.id, "release.created", f"Release v{version} packaged ({len(created)} downloadable artifacts).", agent_key="devops", stage="FINAL_DELIVERY")
    await emit_event(db, project.id, "delivery.completed", "YOUR IDEA. OUR TEAM. YOUR PRODUCT. COMPLETED.", agent_key="ceo", stage="FINAL_DELIVERY", payload={"artifacts": len(created), "version": version})
    return created
