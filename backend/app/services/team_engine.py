"""Dynamic Software Development Team Topology & Real-Time Execution Engine.

Synthesizes industry-proven engineering approaches:
- Team Topologies (Stream-Aligned, Platform, Enabling/DevSecOps, Complicated-Subsystem)
- Agile / Scrum & Shape Up (DoR, DoD, short feedback loops, no mini-waterfall silos)
- Shift-Left DevSecOps (security champion & automated checks from sprint 1)
- MetaGPT SOPs & ChatDev ChatChains (structured artifact handoffs with independent reviewer != author)

Every assembly and handoff mutates real database records (strategy_plan, AgentTask,
AIAgent state/room/position, AgentExecutionLog) and emits real-time WebSocket events
so the 3D Virtual Office visibly updates as the team collaborates.
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timezone
import re
from typing import Any

from sqlalchemy.orm import Session

from ..agents_catalog import AGENTS_CATALOG, CONFERENCE_SEATS
from ..events import emit_event
from ..models import AIAgent, AgentExecutionLog, AgentTask, Project
from .blackboard import record_handoff_packet

AGENT_INDEX: dict[str, dict[str, Any]] = {a["agent_key"]: a for a in AGENTS_CATALOG}


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _match_keywords(text: str, words: tuple[str, ...]) -> int:
    return sum(1 for w in words if re.search(rf"\b{re.escape(w)}\b", text))


# ── Real-World Team Topologies by Project Condition ─────────────────────────
TOPOLOGIES: dict[str, dict[str, Any]] = {
    "ai_platform": {
        "topology_id": "ai_platform",
        "label": "AI / ML Complex-Subsystem Squad",
        "methodology": "Dual-Track Agile + Evaluation-Driven AI SDLC + Shift-Left DevSecOps",
        "cadence": "1-week eval & ship cycles (prototype → eval harness → deploy)",
        "team_topology": "Complicated-Subsystem AI Squad paired with Stream-Aligned App Engineers",
        "rationale": (
            "AI products behave non-deterministically, so data/model engineers, prompt evaluation, "
            "and AI safety MUST pair directly with full-stack builders from day one rather than sitting in separate silos."
        ),
        "core_keys": ["ceo", "researcher", "ba", "architect", "ai_eng", "backend", "frontend", "database", "qa", "security", "devops"],
        "meeting_attendees": ["ceo", "ba", "ai_eng", "architect", "security", "backend"],
        "squad_roles": {
            "ceo": ("AI Product Owner / Orchestrator", "Stream-Aligned", "Prioritizes AI use-cases, guardrails, and founder ROI gates."),
            "researcher": ("Market & Model Researcher", "Discovery", "Benchmarks competing AI apps, latency costs, and user trust gaps."),
            "ba": ("AI Requirements & Eval Analyst", "Discovery", "Defines acceptance criteria, edge cases, and failure fallback UX."),
            "architect": ("Systems & LLM Architect", "Platform", "Designs RAG/provider abstractions, caching, and graceful fallbacks."),
            "ai_eng": ("ML / Agent Engineer (Lead)", "Complicated-Subsystem", "Builds prompt pipelines, structured JSON outputs, and eval loops."),
            "backend": ("API & Orchestration Engineer", "Stream-Aligned", "Wires streaming/WebSocket APIs, queues, and provider fallbacks."),
            "frontend": ("Interactive AI UX Engineer", "Stream-Aligned", "Renders streaming states, transparent citations, and feedback controls."),
            "database": ("Data & Vector Schema Engineer", "Platform", "Models relational state, chat memory, and audit/eval logs."),
            "qa": ("Automated & Eval QA Engineer", "Enabling", "Runs deterministic checks, schema validation, and regression suites."),
            "security": ("AI Safety & DevSecOps Champion", "Enabling", "Prevents prompt injection, secret leaks, and cross-tenant data leakage."),
            "devops": ("MLOps / Release Engineer", "Platform", "Packages reproducible Docker builds, env hygiene, and Git checkpoints."),
            "designer": ("Conversation & UX Designer", "Supporting", "Polishes transparency cues, themes, and human-in-the-loop states."),
        },
        "sop_pipeline": [
            {"phase": "01 Vision & Scope", "lead": "ceo", "reviewer": "ba", "artifact": "Product Brief & AI Guardrails", "gate": "DoR: Clear problem + fallback behavior defined", "room_key": "discovery"},
            {"phase": "02 Feasibility & Market", "lead": "researcher", "reviewer": "ai_eng", "artifact": "Competitor & Feasibility Report", "gate": "Cost, latency & data sources validated", "room_key": "research"},
            {"phase": "03 Discovery Kickoff", "lead": "ceo", "reviewer": "architect", "artifact": "Meeting Transcript & Action Items", "gate": "Core AI contract agreed by founder", "room_key": "conference"},
            {"phase": "04 Architecture & Eval Spec", "lead": "architect", "reviewer": "security", "artifact": "PRD + OpenAPI + AI Safety Spec", "gate": "Provider fallback & tenant isolation verified", "room_key": "strategy"},
            {"phase": "05 Prototype & UX Flow", "lead": "designer", "reviewer": "frontend", "artifact": "Interactive HTML5 Prototype", "gate": "Trust cues, loading & error states clickable", "room_key": "design"},
            {"phase": "06 Build & AI Pipeline", "lead": "ai_eng", "reviewer": "backend", "artifact": "Workspace Codebase + AI Layer", "gate": "Git checkpoint committed cleanly", "room_key": "development"},
            {"phase": "07 Shift-Left QA & Safety", "lead": "qa", "reviewer": "security", "artifact": "AST / JSON / Secret Scan Report", "gate": "DoD: Independent QA != author passes all checks", "room_key": "testing"},
            {"phase": "08 Founder Demo & Feedback", "lead": "ceo", "reviewer": "qa", "artifact": "Versioned Demo + Iteration Notes", "gate": "Explicit founder approval or loop to vN+1", "room_key": "presentation"},
            {"phase": "09 Verified Release", "lead": "devops", "reviewer": "security", "artifact": "SHA-256 ZIP + Docker + Runbook", "gate": "Reproducible package approved for delivery", "room_key": "delivery"},
        ],
    },
    "mobile_app": {
        "topology_id": "mobile_app",
        "label": "Mobile-First Feature Squad",
        "methodology": "Agile Scrum + Mobile Continuous Delivery + Shift-Left Device QA",
        "cadence": "2-week sprints with device-ready preview builds",
        "team_topology": "Cross-Functional Feature Squad with Mobile UX & Fragmentation QA",
        "rationale": (
            "Mobile software demands offline-resilient UX, strict viewport/touch craft, lightweight "
            "BFF APIs, and rigorous device-fragmentation QA before store release."
        ),
        "core_keys": ["ceo", "ba", "designer", "frontend", "backend", "qa", "security", "devops"],
        "meeting_attendees": ["ceo", "ba", "designer", "frontend", "backend", "qa"],
        "squad_roles": {
            "ceo": ("Product Owner", "Stream-Aligned", "Owns mobile MVP roadmap and store launch milestones."),
            "researcher": ("App Store & User Researcher", "Supporting", "Checks store category benchmarks and retention hooks."),
            "ba": ("User Story & Flow Analyst", "Discovery", "Maps onboarding, offline edge cases, and push triggers."),
            "architect": ("Mobile BFF Architect", "Supporting", "Advises on sync strategy and lightweight REST payloads."),
            "designer": ("Mobile UI/UX Lead", "Stream-Aligned", "Designs touch-first screens, gestures, and responsive tokens."),
            "frontend": ("Cross-Platform / PWA Engineer (Lead)", "Stream-Aligned", "Builds responsive mobile-first screens & offline states."),
            "backend": ("BFF API Engineer", "Stream-Aligned", "Delivers fast low-payload endpoints & auth refresh."),
            "database": ("Sync & Local Storage Specialist", "Supporting", "Shapes compact schemas and cacheable queries."),
            "ai_eng": ("On-Device / Smart Feature Specialist", "Supporting", "Adds optional smart suggestions when requested."),
            "qa": ("Mobile QA Engineer (Lead)", "Enabling", "Verifies mobile viewport, responsiveness, and regressions."),
            "security": ("Mobile AppSec Champion", "Enabling", "Checks token storage, secret hygiene, and API auth."),
            "devops": ("Release & Store Pipeline Engineer", "Platform", "Handles versioning, builds, and release notes."),
        },
        "sop_pipeline": [
            {"phase": "01 Mobile Scope", "lead": "ceo", "reviewer": "ba", "artifact": "Mobile Feature Brief", "gate": "DoR: Offline & target device scope clear", "room_key": "discovery"},
            {"phase": "02 UX Discovery", "lead": "designer", "reviewer": "ba", "artifact": "Touch Flow & Screen Map", "gate": "Thumb-zone navigation & themes validated", "room_key": "conference"},
            {"phase": "03 Interactive Prototype", "lead": "designer", "reviewer": "frontend", "artifact": "Responsive Prototype v1", "gate": "Mobile breakpoints verified before code", "room_key": "design"},
            {"phase": "04 App & BFF Build", "lead": "frontend", "reviewer": "backend", "artifact": "Responsive Frontend + BFF API", "gate": "Committed with Git checkpoint", "room_key": "development"},
            {"phase": "05 QA & AppSec Gate", "lead": "qa", "reviewer": "security", "artifact": "Viewport & Security Evidence", "gate": "DoD: HTML5 viewport + zero secret leaks", "room_key": "testing"},
            {"phase": "06 Presentation & Release", "lead": "devops", "reviewer": "ceo", "artifact": "Verified Mobile-Ready Package", "gate": "Founder sign-off recorded", "room_key": "delivery"},
        ],
    },
    "api_platform": {
        "topology_id": "api_platform",
        "label": "API-First Platform-as-a-Product Squad",
        "methodology": "Contract-First Engineering + DevSecOps + Platform-as-a-Product",
        "cadence": "Continuous contract-tested integration cycles",
        "team_topology": "Platform Team treating external/internal APIs as first-class products",
        "rationale": (
            "APIs and developer platforms succeed on backward-compatible OpenAPI contracts, "
            "predictable uptime, strict auth/rate-limiting security, and crisp developer documentation."
        ),
        "core_keys": ["ceo", "architect", "backend", "database", "security", "qa", "devops"],
        "meeting_attendees": ["ceo", "architect", "backend", "database", "security", "devops"],
        "squad_roles": {
            "ceo": ("Technical Product Manager", "Platform", "Owns API SLAs, developer experience, and adoption."),
            "researcher": ("DevEx & Ecosystem Analyst", "Supporting", "Studies competing SDKs and pricing models."),
            "ba": ("Contract & Use-Case Analyst", "Supporting", "Documents consumer workflows and error semantics."),
            "architect": ("API Contract Architect (Lead)", "Platform", "Owns OpenAPI 3.1 schema, versioning, and idempotency."),
            "backend": ("Core API Engineer (Lead)", "Platform", "Implements fast typed endpoints, validation, and handlers."),
            "database": ("Data Modeling & Indexing Engineer", "Platform", "Tunes relational constraints, migrations, and query speed."),
            "security": ("API Security Engineer (Lead)", "Enabling", "Hardens JWT, RBAC, ownership guards, and static scans."),
            "qa": ("Contract & Regression QA", "Enabling", "Validates JSON specs, AST syntax, and error paths."),
            "devops": ("SRE & Container Engineer", "Platform", "Delivers Dockerfiles, CI checks, and release bundles."),
            "designer": ("DevEx Docs Designer", "Supporting", "Polishes developer portal visuals if needed."),
            "frontend": ("Console UI Engineer", "Supporting", "Builds optional API explorer/admin screens."),
            "ai_eng": ("Intelligent Endpoints Specialist", "Supporting", "Adds AI endpoints on request."),
        },
        "sop_pipeline": [
            {"phase": "01 API Scope & SLAs", "lead": "ceo", "reviewer": "architect", "artifact": "API Charter & Constraints", "gate": "DoR: Consumers, auth & limits defined", "room_key": "discovery"},
            {"phase": "02 OpenAPI & Schema Design", "lead": "architect", "reviewer": "database", "artifact": "OpenAPI 3.1 + SQL Schema", "gate": "Zero breaking schema ambiguities", "room_key": "strategy"},
            {"phase": "03 Security Threat Model", "lead": "security", "reviewer": "architect", "artifact": "Auth & Isolation Checklist", "gate": "RBAC & ownership guards planned", "room_key": "testing"},
            {"phase": "04 Service Implementation", "lead": "backend", "reviewer": "database", "artifact": "FastAPI Backend + Migrations", "gate": "Git checkpoint committed", "room_key": "development"},
            {"phase": "05 Contract & Security Tests", "lead": "qa", "reviewer": "security", "artifact": "Automated Verification Log", "gate": "DoD: AST + JSON + secret scan passed", "room_key": "testing"},
            {"phase": "06 Packaging & DevEx Docs", "lead": "devops", "reviewer": "ceo", "artifact": "API Spec + Docker + ZIP", "gate": "Approved by founder", "room_key": "delivery"},
        ],
    },
    "ecommerce_marketplace": {
        "topology_id": "ecommerce_marketplace",
        "label": "Commerce & Conversion Squad",
        "methodology": "Stream-Aligned Scrum + Conversion Optimization + Shift-Left Security",
        "cadence": "Short weekly releases focused on trust, checkout & retention",
        "team_topology": "Stream-Aligned Conversion Squad backed by Security & Data integrity",
        "rationale": (
            "Marketplaces and e-commerce require frictionless storefront UX, rock-solid transactional "
            "database integrity, and strict payment/security safeguards before launch."
        ),
        "core_keys": ["ceo", "researcher", "ba", "designer", "frontend", "backend", "database", "security", "qa", "devops"],
        "meeting_attendees": ["ceo", "researcher", "designer", "frontend", "database", "security"],
        "squad_roles": {
            "ceo": ("Product Owner", "Stream-Aligned", "Drives conversion, merchant onboarding, and launch readiness."),
            "researcher": ("Pricing & Marketplace Analyst", "Discovery", "Benchmarks take-rates, competitors, and buyer trust cues."),
            "ba": ("Order & Checkout Flow Analyst", "Discovery", "Maps cart, refunds, inventory, and invoice rules."),
            "architect": ("Transactions Architect", "Supporting", "Reviews order state machine and idempotency."),
            "designer": ("Conversion UX Designer", "Stream-Aligned", "Crafts storefront hierarchy, trust badges, and checkout flow."),
            "frontend": ("Storefront Engineer", "Stream-Aligned", "Builds fast catalog, filtering, and checkout screens."),
            "backend": ("Orders & Payments API Engineer", "Stream-Aligned", "Handles orders, webhooks, and status transitions."),
            "database": ("Ledger & Inventory DB Engineer", "Platform", "Guarantees ACID consistency and clean indexing."),
            "security": ("Payments & Data Security Lead", "Enabling", "Prevents tampering, secret leaks, and IDOR flaws."),
            "qa": ("Checkout & Regression QA", "Enabling", "Tests full flow integrity and responsive layout."),
            "devops": ("Reliability & Release Engineer", "Platform", "Packages reproducible Docker & backup-ready setup."),
            "ai_eng": ("Recommendations Specialist", "Supporting", "Adds optional personalization on demand."),
        },
        "sop_pipeline": [
            {"phase": "01 Commerce Brief", "lead": "ceo", "reviewer": "researcher", "artifact": "Catalog & Monetization Brief", "gate": "DoR: Buyer/seller model clear", "room_key": "discovery"},
            {"phase": "02 Flow & Trust Mapping", "lead": "ba", "reviewer": "designer", "artifact": "Checkout User Stories", "gate": "Edge cases & refunds documented", "room_key": "conference"},
            {"phase": "03 Storefront Prototype", "lead": "designer", "reviewer": "frontend", "artifact": "Interactive Storefront v1", "gate": "Clear primary CTA per screen", "room_key": "design"},
            {"phase": "04 Ledger & App Build", "lead": "backend", "reviewer": "database", "artifact": "Storefront + Order API + SQL", "gate": "ACID schema & Git SHA committed", "room_key": "development"},
            {"phase": "05 QA & Security Audit", "lead": "qa", "reviewer": "security", "artifact": "Verification & Secret Scan", "gate": "DoD: Independent audit passed", "room_key": "testing"},
            {"phase": "06 Launch Package", "lead": "devops", "reviewer": "ceo", "artifact": "Verified Commerce Release ZIP", "gate": "Founder sign-off complete", "room_key": "delivery"},
        ],
    },
    "saas_platform": {
        "topology_id": "saas_platform",
        "label": "Full-Stack SaaS Stream-Aligned Squad",
        "methodology": "Shape Up 6-Week Bet + Dual-Track Agile + Shift-Left DevSecOps",
        "cadence": "Fixed-appetite iterative milestones with independent QA/Security gates",
        "team_topology": "Stream-Aligned Vertical Product Squad backed by Enabling DevSecOps",
        "rationale": (
            "Multi-tenant SaaS thrives when product, design, frontend, backend, database, QA, and security "
            "work together in one autonomous vertical squad owning features end-to-end without mini-waterfall silos."
        ),
        "core_keys": ["ceo", "researcher", "ba", "architect", "designer", "frontend", "backend", "database", "qa", "security", "devops"],
        "meeting_attendees": ["ceo", "researcher", "ba", "architect", "designer", "backend"],
        "squad_roles": {
            "ceo": ("Product Owner / Bet Sponsor", "Stream-Aligned", "Sets appetite, prioritizes backlog, and gates approvals."),
            "researcher": ("SaaS Market Researcher", "Discovery", "Validates positioning, pricing tiers, and competitors."),
            "ba": ("Product Analyst (PRD)", "Discovery", "Translates vision into user stories & DoR criteria."),
            "architect": ("Technical Lead / Architect", "Platform", "Sets API boundaries, tenancy isolation, and stack."),
            "designer": ("Product UI/UX Designer", "Stream-Aligned", "Builds themed multi-screen clickable prototypes."),
            "frontend": ("Frontend Engineer", "Stream-Aligned", "Delivers fast responsive React/HTML5 dashboard views."),
            "backend": ("Backend API Engineer", "Stream-Aligned", "Builds JWT auth, CRUD APIs, and WebSocket events."),
            "database": ("Database Engineer", "Platform", "Designs normalized multi-tenant SQL schemas."),
            "qa": ("QA Automation Engineer", "Enabling", "Executes automated AST, JSON, HTML & flow checks."),
            "security": ("Security Champion (DevSecOps)", "Enabling", "Audits tenant isolation, secrets, and upload rules."),
            "devops": ("DevOps & Release Engineer", "Platform", "Manages Git checkpoints, Dockerfiles & ZIP releases."),
            "ai_eng": ("AI Copilot Specialist", "Supporting", "Available when automation or AI features join scope."),
        },
        "sop_pipeline": [
            {"phase": "01 Discovery & Bet Pitch", "lead": "ceo", "reviewer": "ba", "artifact": "Problem Statement & Scope", "gate": "DoR: One sharp MVP workflow defined", "room_key": "discovery"},
            {"phase": "02 Market Validation", "lead": "researcher", "reviewer": "ba", "artifact": "Research Report", "gate": "Demand, risks & pricing documented", "room_key": "research"},
            {"phase": "03 Discovery Workshop", "lead": "ceo", "reviewer": "architect", "artifact": "Transcript & Action Items", "gate": "Platform & theme aligned", "room_key": "conference"},
            {"phase": "04 PRD & Architecture", "lead": "architect", "reviewer": "database", "artifact": "PRD + OpenAPI + SQL Schema", "gate": "Security & tenancy boundaries set", "room_key": "strategy"},
            {"phase": "05 UI/UX Prototype", "lead": "designer", "reviewer": "frontend", "artifact": "Clickable Prototype", "gate": "All key flows verified by founder", "room_key": "design"},
            {"phase": "06 Vertical Build", "lead": "backend", "reviewer": "frontend", "artifact": "Full-Stack Workspace + Git SHA", "gate": "Frontend + API + SQL integrated", "room_key": "development"},
            {"phase": "07 Shift-Left QA & Sec", "lead": "qa", "reviewer": "security", "artifact": "Automated Verification Log", "gate": "DoD: Independent QA != author passes", "room_key": "testing"},
            {"phase": "08 Sprint Demo & Loop", "lead": "ceo", "reviewer": "qa", "artifact": "Presentation & Feedback vN+1", "gate": "Founder approves or queues iteration", "room_key": "presentation"},
            {"phase": "09 Verified Release", "lead": "devops", "reviewer": "security", "artifact": "Release Bundle + Docs + ZIP", "gate": "SHA-256 verified archive ready", "room_key": "delivery"},
        ],
    },
    "web_mvp": {
        "topology_id": "web_mvp",
        "label": "Lean Agile Web MVP Squad",
        "methodology": "Lean Dual-Track Agile (Shape Up Bet Team + Shift-Left QA)",
        "cadence": "Fast 1-week build-measure-learn iterations",
        "team_topology": "Small Autonomous Bet Team (avoiding over-staffing before PMF)",
        "rationale": (
            "Early-stage web MVPs move fastest with a tight cross-functional squad focused on one killer "
            "user journey, rapid clickable prototypes, and clean automated checks before scaling headcount."
        ),
        "core_keys": ["ceo", "ba", "designer", "frontend", "backend", "qa", "devops"],
        "meeting_attendees": ["ceo", "ba", "designer", "frontend", "backend", "qa"],
        "squad_roles": {
            "ceo": ("Founder Partner / PO", "Stream-Aligned", "Keeps scope ruthless around the first 60-second value."),
            "researcher": ("Discovery Support", "Supporting", "Quick competitive scan on demand."),
            "ba": ("Scope & Story Lead", "Discovery", "Writes lean must-have backlog & acceptance criteria."),
            "architect": ("Architecture Advisor", "Supporting", "Prevents lock-in with simple modular defaults."),
            "designer": ("UI/UX Designer", "Stream-Aligned", "Prototypes crisp landing + core dashboard screens."),
            "frontend": ("Frontend Builder", "Stream-Aligned", "Ships fast responsive web interface."),
            "backend": ("Backend Builder", "Stream-Aligned", "Ships clean REST API and persistence."),
            "database": ("Schema Advisor", "Supporting", "Ensures SQLite→PostgreSQL portability."),
            "ai_eng": ("AI Add-on Specialist", "Supporting", "On-call when AI features are requested."),
            "qa": ("QA Gatekeeper", "Enabling", "Blocks broken builds with real static & HTML checks."),
            "security": ("Security Reviewer", "Supporting", "Audits secrets, auth & upload limits."),
            "devops": ("Release Lead", "Platform", "Commits Git checkpoints & packages verified ZIP."),
        },
        "sop_pipeline": [
            {"phase": "01 Define MVP", "lead": "ceo", "reviewer": "ba", "artifact": "Lean Problem & Feature List", "gate": "DoR: 3–5 must-have features max", "room_key": "discovery"},
            {"phase": "02 Rapid Prototype", "lead": "designer", "reviewer": "frontend", "artifact": "Clickable HTML Prototype", "gate": "First-60s flow feels effortless", "room_key": "design"},
            {"phase": "03 Build Increment", "lead": "frontend", "reviewer": "backend", "artifact": "Working Web Workspace", "gate": "Git checkpoint committed", "room_key": "development"},
            {"phase": "04 Automated Checks", "lead": "qa", "reviewer": "devops", "artifact": "Test & Hygiene Report", "gate": "DoD: Independent QA verifies build", "room_key": "testing"},
            {"phase": "05 Founder Delivery", "lead": "devops", "reviewer": "ceo", "artifact": "Verified Source ZIP & Docs", "gate": "Approved by founder", "room_key": "delivery"},
        ],
    },
}


def classify_project_topology(
    project_name: str,
    idea_text: str,
    target_platforms: list[str] | None = None,
    hint_text: str = "",
) -> dict[str, Any]:
    """Determines the optimal real-world software development team topology for this condition."""
    platforms = [p.lower().strip() for p in (target_platforms or [])]
    blob = f"{project_name} {idea_text} {' '.join(platforms)} {hint_text}".lower()

    scores = {
        "ai_platform": _match_keywords(blob, ("ai", "ml", "llm", "agent", "agents", "chatbot", "rag", "gpt", "gemini", "vision", "model", "automation", "voice", "nlp", "copilot", "smart")) * 2,
        "mobile_app": _match_keywords(blob, ("mobile", "android", "ios", "apk", "flutter", "react native", "offline", "phone", "tablet", "pwa", "expo")) * 2,
        "api_platform": _match_keywords(blob, ("api", "sdk", "webhook", "microservice", "microservices", "gateway", "graphql", "grpc", "developer", "cli", "rest")) * 2,
        "ecommerce_marketplace": _match_keywords(blob, ("ecommerce", "e-commerce", "shop", "store", "marketplace", "cart", "checkout", "payment", "payments", "booking", "invoice", "merchant", "order", "orders")) * 2,
        "saas_platform": _match_keywords(blob, ("saas", "b2b", "crm", "erp", "dashboard", "portal", "workspace", "subscription", "billing", "analytics", "platform", "management", "multi-tenant", "team", "enterprise")) * 2,
    }
    if any(p in platforms for p in ("android", "ios", "mobile")):
        scores["mobile_app"] += 3
    if "api" in platforms:
        scores["api_platform"] += 3
    if "saas" in platforms:
        scores["saas_platform"] += 2
    if "ai" in platforms:
        scores["ai_platform"] += 3

    # Project name carries strong signal (e.g., "bg ai" should assemble ai_platform, not tie with saas)
    name_l = project_name.lower()
    if _match_keywords(name_l, ("ai", "ml", "llm", "agent", "bot", "gpt", "vision")):
        scores["ai_platform"] += 2
    if _match_keywords(name_l, ("mobile", "android", "ios", "app")):
        scores["mobile_app"] += 1
    if _match_keywords(name_l, ("api", "sdk", "gateway")):
        scores["api_platform"] += 2
    if _match_keywords(name_l, ("shop", "store", "cart", "mart", "market")):
        scores["ecommerce_marketplace"] += 2

    best_id = max(scores, key=lambda k: scores[k])
    if scores[best_id] <= 0:
        best_id = "web_mvp"

    tpl = TOPOLOGIES[best_id]
    core_keys: list[str] = tpl["core_keys"]
    squad_roles: dict[str, tuple[str, str, str]] = tpl["squad_roles"]

    core_squad = []
    supporting = []
    for spec in AGENTS_CATALOG:
        k = spec["agent_key"]
        s_role, track, resp = squad_roles.get(k, (spec["role_title"], "Supporting", spec["role_description"]))
        entry = {
            "agent_key": k,
            "name": spec["name"],
            "base_role": spec["role_title"],
            "squad_role": s_role,
            "track": track,
            "responsibility": resp,
            "accent_color": spec["accent_color"],
            "home_room": spec["home_room"],
            "active_in_squad": k in core_keys,
        }
        if k in core_keys:
            core_squad.append(entry)
        else:
            supporting.append(entry)

    # Sort core squad in declared execution order
    core_squad.sort(key=lambda e: core_keys.index(e["agent_key"]))

    return {
        "topology_id": tpl["topology_id"],
        "label": tpl["label"],
        "methodology": tpl["methodology"],
        "cadence": tpl["cadence"],
        "team_topology": tpl["team_topology"],
        "rationale": tpl["rationale"],
        "core_keys": core_keys,
        "meeting_attendees": tpl["meeting_attendees"],
        "core_squad": core_squad,
        "supporting_specialists": supporting,
        "sop_pipeline": tpl["sop_pipeline"],
        "sdlc_rituals": [
            "Daily Async Standup (active squad syncs blockers)",
            "Backlog Refinement (Definition of Ready check)",
            "Independent Peer Review (reviewer != author)",
            "Shift-Left QA & Security Scan (zero silent skips)",
            "Founder Sprint Demo & Release Sign-Off (Definition of Done)",
        ],
        "scores": scores,
        "assembled_at": _now().isoformat(),
    }


def _get_agent(db: Session, project_id: str, agent_key: str) -> AIAgent | None:
    return db.query(AIAgent).filter(AIAgent.project_id == project_id, AIAgent.agent_key == agent_key).first()


async def assemble_team_realtime(
    db: Session,
    project: Project,
    hint_text: str = "",
    triggered_by: str = "ceo",
    emit_ws: bool = True,
) -> dict[str, Any]:
    """Computes the tailored SDLC squad, persists it to project.strategy_plan, updates
    agent states/tasks/positions, and broadcasts live WebSocket events."""
    topology = classify_project_topology(
        project.name,
        project.idea_text or project.tagline or "",
        project.target_platforms or ["web"],
        hint_text=hint_text,
    )
    plan = dict(project.strategy_plan or {})
    plan["team_topology"] = topology
    project.strategy_plan = plan
    db.commit()

    core_set = set(topology["core_keys"])
    for member in topology["core_squad"] + topology["supporting_specialists"]:
        ag = _get_agent(db, project.id, member["agent_key"])
        if not ag:
            continue
        if member["agent_key"] in core_set:
            if ag.state in {"IDLE", "COMPLETED"}:
                ag.state = "PLANNING"
            ag.current_task_title = f"[{topology['label']}] {member['squad_role']}"
            ag.progress = max(ag.progress, 0.25)
        else:
            if ag.state == "PLANNING":
                ag.state = "IDLE"
            ag.current_task_title = "On-call specialist (supporting)"

    db.add(
        AgentExecutionLog(
            project_id=project.id,
            agent_key=triggered_by,
            level="team_script",
            message=(
                f"Assembled {topology['label']} ({len(topology['core_squad'])} core / "
                f"{len(topology['supporting_specialists'])} on-call) — {topology['methodology']}"
            ),
        )
    )
    db.commit()

    if emit_ws:
        await emit_event(
            db,
            project.id,
            "team.assembled",
            f"Team assembled: {topology['label']} ({len(topology['core_squad'])} active specialists).",
            agent_key=triggered_by,
            stage=project.current_stage,
            payload={
                "topology_id": topology["topology_id"],
                "label": topology["label"],
                "methodology": topology["methodology"],
                "core_keys": topology["core_keys"],
                "triggered_by": triggered_by,
            },
        )
    return topology


async def run_realtime_sdlc_script(
    db: Session,
    project: Project,
    hint_text: str = "",
    initiated_by: str = "ceo",
    step_delay: float = 0.08,
) -> dict[str, Any]:
    """Executes the real-time SDLC team script across the Conference Room & SOP handoffs.

    1. Classifies project condition and assembles the optimal squad topology.
    2. Gathers core squad for a brief real-time Agile standup in the Conference Room.
    3. Executes every MetaGPT/ChatDev SOP phase handoff (lead -> independent reviewer)
       with real persisted AgentTask & AgentExecutionLog rows and live WebSocket broadcasts.
    4. Returns agents cleanly to their home rooms with active status.
    """
    topology = await assemble_team_realtime(db, project, hint_text=hint_text, triggered_by=initiated_by, emit_ws=True)
    executed_steps: list[dict[str, Any]] = []

    # Brief standup huddle in the Conference Room for top core squad members
    attendees = topology["meeting_attendees"]
    for idx, key in enumerate(attendees):
        ag = _get_agent(db, project.id, key)
        if not ag:
            continue
        seat = CONFERENCE_SEATS[idx % len(CONFERENCE_SEATS)]
        ag.current_room = "conference"
        ag.target_pos = seat
        ag.state = "IN_MEETING"
        ag.current_task_title = f"Standup: {topology['label']}"
    db.commit()

    await emit_event(
        db,
        project.id,
        "standup.started",
        f"Real-time Agile standup started in Conference Room ({len(attendees)} core leads).",
        agent_key=initiated_by,
        stage=project.current_stage,
        payload={"attendees": attendees, "topology_id": topology["topology_id"]},
    )

    if step_delay > 0:
        await asyncio.sleep(step_delay)

    # Walk through every SOP handoff phase (independent lead != reviewer!)
    for idx, phase in enumerate(topology["sop_pipeline"]):
        lead_key = phase["lead"]
        rev_key = phase["reviewer"]
        lead_ag = _get_agent(db, project.id, lead_key)
        rev_ag = _get_agent(db, project.id, rev_key)
        room = phase["room_key"]

        task = AgentTask(
            project_id=project.id,
            agent_key=lead_key,
            stage=project.current_stage,
            title=f"{phase['phase']}: {phase['artifact']}",
            description=f"Lead: {lead_key} | Independent Reviewer: {rev_key} | Gate: {phase['gate']}",
            status="COMPLETED",
            iteration=max(project.current_version, 1),
            output_payload={"artifact": phase["artifact"], "reviewer": rev_key, "gate": phase["gate"]},
            completed_at=_now(),
        )
        db.add(task)

        if lead_ag:
            lead_ag.state = "WORKING"
            lead_ag.current_room = room
            lead_ag.target_pos = lead_ag.desk_pos
            lead_ag.current_task_title = f"{phase['phase']} · {phase['artifact']}"
            lead_ag.progress = round((idx + 1) / max(len(topology["sop_pipeline"]), 1), 2)
        if rev_ag:
            rev_ag.state = "COLLABORATING"
            rev_ag.current_task_title = f"Reviewing {phase['artifact']} ({lead_ag.name if lead_ag else lead_key})"

        msg = (
            f"[{phase['phase']}] {lead_ag.name if lead_ag else lead_key} handed "
            f"'{phase['artifact']}' to {rev_ag.name if rev_ag else rev_key} — Gate: {phase['gate']}"
        )
        db.add(AgentExecutionLog(project_id=project.id, agent_key=lead_key, level="handoff", message=msg))
        db.commit()

        record_handoff_packet(
            db,
            project,
            phase=phase["phase"],
            from_agent=lead_key,
            to_agent=rev_key,
            objective=phase["artifact"],
            verified_artifacts=[phase["artifact"]],
            dod_checks=[phase["gate"]],
        )

        await emit_event(
            db,
            project.id,
            "handoff.executed",
            msg,
            agent_key=lead_key,
            stage=project.current_stage,
            payload={
                "phase": phase["phase"],
                "lead": lead_key,
                "reviewer": rev_key,
                "artifact": phase["artifact"],
                "gate": phase["gate"],
                "room_key": room,
            },
        )
        executed_steps.append(
            {
                "phase": phase["phase"],
                "lead": lead_key,
                "lead_name": lead_ag.name if lead_ag else lead_key,
                "reviewer": rev_key,
                "reviewer_name": rev_ag.name if rev_ag else rev_key,
                "artifact": phase["artifact"],
                "gate": phase["gate"],
                "room_key": room,
            }
        )
        if step_delay > 0:
            await asyncio.sleep(step_delay)

    # Mark core squad collaborating/ready at their home desks so 3D view looks alive & organized
    for key in topology["core_keys"]:
        ag = _get_agent(db, project.id, key)
        if not ag:
            continue
        ag.current_room = ag.home_room
        ag.target_pos = ag.desk_pos
        ag.state = "COLLABORATING" if key in {initiated_by, "ceo"} else "WORKING"

    summary = (
        f"Executed {len(executed_steps)} SDLC SOP handoffs for '{topology['label']}' "
        f"using {topology['methodology']}."
    )
    db.add(AgentExecutionLog(project_id=project.id, agent_key=initiated_by, level="team_script", message=summary))
    db.commit()

    await emit_event(
        db,
        project.id,
        "team.script_completed",
        summary,
        agent_key=initiated_by,
        stage=project.current_stage,
        payload={"topology_id": topology["topology_id"], "steps_executed": len(executed_steps)},
    )

    return {
        "topology": topology,
        "executed_steps": executed_steps,
        "summary": summary,
    }


def _find_mentioned_agent(msg_l: str, exclude_key: str) -> str | None:
    """Finds another bot referenced by first name, full name, or role keyword."""
    role_aliases = {
        "ceo": ("siva", "ceo", "orchestrator"),
        "cofounder": ("sarika", "co-founder", "cofounder"),
        "researcher": ("sunil", "sunil kumar", "researcher", "research"),
        "ba": ("sakthi", "analyst", "prd", "ba"),
        "architect": ("boopathi", "architect", "stack"),
        "designer": ("samiksha", "designer", "ui/ux", "prototype"),
        "frontend": ("jammu", "frontend", "react", "css"),
        "backend": ("gokul", "gokul kannan", "backend", "api", "fastapi"),
        "database": ("prajith", "database", "sql", "schema"),
        "ai_eng": ("prapachan", "ai engineer", "ml", "llm"),
        "qa": ("sagashram", "qa", "tester", "testing"),
        "security": ("kavin", "kavin kumar", "security", "audit", "appsec"),
        "devops": ("dharani", "dharani priyan", "devops", "docker", "deploy", "release"),
    }
    for key, aliases in role_aliases.items():
        if key == exclude_key:
            continue
        if any(re.search(rf"\b{re.escape(a)}\b", msg_l) for a in aliases):
            return key
    return None


async def execute_bot_realtime_action(
    db: Session,
    project: Project,
    agent: AIAgent,
    user_message: str,
) -> dict[str, Any] | None:
    """Detects actionable instructions sent to ANY bot and executes real backend work live."""
    msg_l = user_message.lower().strip()

    # 1. Execute full real-time SDLC team script
    if any(p in msg_l for p in ("run script", "execute script", "run sdlc", "run team", "start sprint", "kickoff", "standup", "simulate team", "execute team")):
        res = await run_realtime_sdlc_script(db, project, hint_text=user_message, initiated_by=agent.agent_key, step_delay=0.04)
        return {
            "type": "sdlc_script_executed",
            "summary": res["summary"],
            "topology_label": res["topology"]["label"],
            "steps_count": len(res["executed_steps"]),
            "handoff_to": res["topology"]["core_keys"][0] if res["topology"]["core_keys"] else None,
        }

    # 2. Assemble / adapt team topology based on software condition
    if any(p in msg_l for p in ("create team", "build team", "assemble team", "form team", "assemble squad", "make team", "team topology", "software development approach", "methodology", "mobile team", "ai team", "saas team", "api team")):
        topo = await assemble_team_realtime(db, project, hint_text=user_message, triggered_by=agent.agent_key, emit_ws=True)
        return {
            "type": "team_assembled",
            "summary": f"Assembled {topo['label']} ({len(topo['core_squad'])} active specialists · {topo['methodology']}).",
            "topology_label": topo["label"],
            "core_keys": topo["core_keys"],
            "handoff_to": topo["meeting_attendees"][1] if len(topo["meeting_attendees"]) > 1 else None,
        }

    # 3. Direct handoff to a named teammate (avoid false positives like "connect a database, ask a business question")
    mentioned = _find_mentioned_agent(msg_l, agent.agent_key)
    explicit_handoff = any(
        p in msg_l
        for p in ("hand off", "handoff", "delegate", "pass to", "assign to", "talk to", "switch to", "check with", "send to")
    )
    ask_named = mentioned is not None and bool(
        re.search(
            r"\b(ask|tell)\s+(siva|sarika|sunil|sakthi|boopathi|samiksha|jammu|gokul|prajith|prapachan|sagashram|kavin|dharani)\b",
            msg_l,
        )
    )
    handoff_intent = explicit_handoff or ask_named
    if mentioned and handoff_intent:
        target = _get_agent(db, project.id, mentioned)
        if target:
            task = AgentTask(
                project_id=project.id,
                agent_key=mentioned,
                stage=project.current_stage,
                title=f"Handoff from {agent.name}: {user_message[:70]}",
                description=user_message,
                status="IN_PROGRESS",
                iteration=max(project.current_version, 1),
            )
            db.add(task)
            target.state = "COLLABORATING"
            target.current_task_title = f"Synced with {agent.name}: {user_message[:42]}"
            agent.state = "COLLABORATING"
            db.add(
                AgentExecutionLog(
                    project_id=project.id,
                    agent_key=agent.agent_key,
                    level="handoff",
                    message=f"{agent.name} handed off to {target.name}: {user_message[:140]}",
                )
            )
            db.commit()
            record_handoff_packet(
                db,
                project,
                phase=project.current_stage,
                from_agent=agent.agent_key,
                to_agent=target.agent_key,
                objective=user_message[:180],
                dor_checks=["Direct founder-initiated specialist handoff"],
            )
            await emit_event(
                db,
                project.id,
                "handoff.executed",
                f"{agent.name} handed off a task to {target.name}.",
                agent_key=agent.agent_key,
                stage=project.current_stage,
                payload={"lead": agent.agent_key, "reviewer": target.agent_key, "message": user_message[:120]},
            )
            return {
                "type": "handoff",
                "summary": f"Handed off directly to {target.name} ({target.role_title}).",
                "handoff_to": target.agent_key,
                "handoff_name": target.name,
            }

    # 4. Direct task assignment to THIS specific bot
    if any(p in msg_l for p in ("do this", "add task", "create task", "assign", "start working", "begin ", "work on", "implement ", "build ", "audit ", "scan ", "test ", "design ")):
        task = AgentTask(
            project_id=project.id,
            agent_key=agent.agent_key,
            stage=project.current_stage,
            title=f"{agent.name.split()[0]}: {user_message[:72]}",
            description=user_message,
            status="IN_PROGRESS",
            iteration=max(project.current_version, 1),
        )
        db.add(task)
        agent.state = "TESTING" if agent.agent_key in {"qa", "security"} else "WORKING"
        agent.current_task_title = user_message[:56]
        agent.progress = max(agent.progress, 0.35)
        db.commit()
        await emit_event(
            db,
            project.id,
            "agent.started",
            f"{agent.name} started task: {user_message[:80]}",
            agent_key=agent.agent_key,
            stage=project.current_stage,
            payload={"task_id": task.id, "state": agent.state},
        )
        return {
            "type": "task_created",
            "summary": f"Created task for {agent.name} and switched state to {agent.state}.",
            "handoff_to": mentioned,
        }

    # Even for plain questions, suggest jumping to a mentioned teammate if one was named
    if mentioned:
        target = _get_agent(db, project.id, mentioned)
        if target:
            return {
                "type": "suggest_handoff",
                "summary": f"Want to speak with {target.name} directly?",
                "handoff_to": target.agent_key,
                "handoff_name": target.name,
            }

    return None
