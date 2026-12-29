"""Regression benchmark & verification suite for NEWSTARS efficiency & flow upgrades."""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys
import uuid

import pytest
from fastapi.testclient import TestClient

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.database import init_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services import orchestrator  # noqa: E402
from app.services.llm_provider import LLMProvider  # noqa: E402
from app.bot_scripts import get_bot_script  # noqa: E402
from app.services.team_engine import classify_project_topology  # noqa: E402
from app.services.workspace_builder import get_file_owner, write_owned_file  # noqa: E402


def test_typo_tolerant_bot_chat_never_parrots_and_detects_bg_ai():
    # "bg ai" with default web/saas platforms must select ai_platform (not tie with saas)
    topo = classify_project_topology("bg ai", "", ["web", "saas"])
    assert topo["topology_id"] == "ai_platform"

    elena = get_bot_script("ba")
    assert elena is not None
    reply, _ = elena.render_local_reply(
        user_message="waht are you wan t",
        project_name="bg ai",
        project_stage="IDEA_DISCOVERY",
        idea_text="",
        idea_analysis={},
        current_version=0,
    )
    assert "waht are you wan t" not in reply.lower()
    assert "who" in reply.lower() and "problem" in reply.lower() and "feature" in reply.lower()
    assert "Got it — thanks for sharing" not in reply

    bad_reply, _ = elena.render_local_reply(
        user_message="the bot response is wrost case",
        project_name="bg ai",
        project_stage="IDEA_DISCOVERY",
        idea_text="",
        idea_analysis={},
        current_version=0,
    )
    assert "semantic router" in bad_reply.lower() or "local" in bad_reply.lower()
    assert "wrost" not in bad_reply.lower()

    # Role-specific domain intent still matches despite typos
    marcus = get_bot_script("researcher")
    assert marcus is not None
    comp_reply, _ = marcus.render_local_reply(
        user_message="who r our competetors?",
        project_name="bg ai",
        project_stage="RESEARCH",
        idea_text="",
        idea_analysis={},
        current_version=0,
    )
    assert "competitor" in comp_reply.lower() or "legacy" in comp_reply.lower()

    # Spatial world perception (exact screenshot bug: Devon asked "where are you")
    from app.bot_scripts.world_context import AgentWorldContext
    devon = get_bot_script("database")
    assert devon is not None
    wc = AgentWorldContext(
        agent_key="database",
        agent_name="Prajith",
        role_title="Database Engineer",
        current_room="development",
        home_room="development",
        state="IDLE",
        current_task_title="",
        progress=0.0,
        room_peers=[("frontend", "Jammu", "Frontend Developer"), ("backend", "Gokul Kannan", "Backend Developer")],
        all_agent_locations={
            "ceo": ("Siva", "reception", "IDLE"),
            "cofounder": ("Sarika", "reception", "IDLE"),
            "database": ("Prajith", "development", "IDLE"),
        },
        completed_stages=1,
        total_stages=10,
        active_stage_title="01 Idea Discovery",
        topology_label="AI / ML Complex-Subsystem Squad",
        methodology="Dual-Track Agile",
    )
    loc_reply, _ = devon.render_local_reply("where are you", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "07 · Software Development Floor" in loc_reply
    assert "Jammu" in loc_reply

    typo_loc, _ = devon.render_local_reply("whr r u", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "Software Development Floor" in typo_loc

    peers_reply, _ = devon.render_local_reply("who is with you?", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "Jammu" in peers_reply and "Gokul Kannan" in peers_reply

    siva_loc, _ = devon.render_local_reply("where is Siva", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "Siva" in siva_loc and "CEO Cabin" in siva_loc

    sarika_loc, _ = devon.render_local_reply("where is Sarika", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "Sarika" in sarika_loc and "CEO Cabin" in sarika_loc

    state_reply, _ = devon.render_local_reply("why are you idle", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "IDLE" in state_reply and "1/10" in state_reply

    llm_reply, _ = devon.render_local_reply("how do i enable qwen3", "bg ai", "IDEA_DISCOVERY", "", {}, 0, world_context=wc)
    assert "ollama serve" in llm_reply and "qwen3:8b" in llm_reply

    # qwen3 <think> tag stripping guard
    p = LLMProvider()
    assert p._parse_json('<think>reasoning...</think>{"reply": "Hello", "suggestions": []}') == {"reply": "Hello", "suggestions": []}

    # Idea mentioning "connect a database, ask a business question" must NOT trigger false handoff
    from app.services.team_engine import _find_mentioned_agent
    import re
    sample = "connect a database, ask a business question, get sql answers"
    mentioned = _find_mentioned_agent(sample, "ceo")
    assert mentioned == "database"
    ask_named = bool(re.search(r"\b(ask|tell)\s+(siva|sarika|sunil|sakthi|boopathi|samiksha|jammu|gokul|prajith|prapachan|sagashram|kavin|dharani)\b", sample))
    assert ask_named is False


def _auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_13_step_guided_relay_chain():
    from types import SimpleNamespace
    from app.bot_scripts.relay_chain import (
        RELAY_STEPS,
        evaluate_bot_gate,
        get_next_in_relay,
        get_recommended_next_from_gates,
    )
    assert len(RELAY_STEPS) == 13
    assert RELAY_STEPS[0]["agent_key"] == "ceo"
    assert get_next_in_relay("ceo")["agent_key"] == "cofounder"
    assert get_next_in_relay("cofounder")["agent_key"] == "ba"
    assert get_next_in_relay("qa")["agent_key"] == "security"
    assert get_next_in_relay("security")["agent_key"] == "devops"
    done = get_next_in_relay("devops")
    assert done["agent_key"] == "ceo" and done["is_final"] is True

    empty_proj = SimpleNamespace(idea_text="", target_platforms=["web", "saas"], strategy_plan={}, status="ACTIVE")
    common = dict(
        project=empty_proj,
        reqs_count=0,
        research_doc=None,
        first_meeting=None,
        stages_map={},
        prototype_version=0,
        builds_count=0,
        latest_test=None,
        artifacts_count=0,
        uploads_count=0,
    )
    # STRICT GATE: Step 1 (Aria/ceo) not done yet -> ceo shows confirm_vision,
    # while later bots (ba, researcher, architect) STRICTLY redirect to ceo!
    ceo_gate = evaluate_bot_gate("ceo", **common)
    assert ceo_gate["is_done"] is False and ceo_gate["is_blocked"] is False
    assert ceo_gate["widget"] is not None and ceo_gate["widget"]["type"] == "confirm_vision"

    for skipped in ("ba", "researcher", "architect"):
        sg = evaluate_bot_gate(skipped, **common)
        assert sg["is_done"] is False and sg["is_blocked"] is True
        assert sg["next_person"] is None
        assert sg["blocked_by"]["agent_key"] == "ceo"
        assert sg["widget"]["type"] == "redirect"

    # First unfinished bot is Aria (ceo)
    assert get_recommended_next_from_gates(**common)["agent_key"] == "ceo"

    # After Siva kickoff + Sarika Co-Founder alignment, Sakthi (ba) unlocks idea_upload,
    # while Sunil Kumar (researcher) & Boopathi (architect) redirect strictly to Discovery (ba)!
    after_ceo = {
        **common,
        "project": SimpleNamespace(
            idea_text="",
            target_platforms=["web", "saas"],
            strategy_plan={"ceo_brief_confirmed": True, "cofounder_confirmed": True},
            status="ACTIVE",
        ),
    }
    ba_gate = evaluate_bot_gate("ba", **after_ceo)
    assert ba_gate["is_done"] is False and ba_gate["is_blocked"] is False
    assert ba_gate["next_person"] is None
    assert ba_gate["widget"] is not None and ba_gate["widget"]["type"] == "idea_upload"

    res_blocked = evaluate_bot_gate("researcher", **after_ceo)
    assert res_blocked["is_blocked"] is True
    assert res_blocked["blocked_by"]["agent_key"] == "ba"
    assert res_blocked["widget"]["type"] == "redirect"
    assert "Discovery" in res_blocked["missing_reason"]

    # Blocked bots STILL answer role questions naturally without repeating a frozen redirect script,
    # while action requests remind them to finish the prerequisite step first!
    provider = LLMProvider()
    monkeypatch_none = provider.active_provider
    provider.active_provider = lambda: "local-engine"  # type: ignore[method-assign]
    try:
        role_reply, _, _ = asyncio.run(
            provider.chat_with_agent(
                agent_key="researcher",
                agent_name="Sunil Kumar",
                role_title="Product Researcher",
                role_description="Researches market.",
                project_name="bg ai",
                project_stage="IDEA_DISCOVERY",
                idea_text="",
                idea_analysis={},
                current_version=0,
                user_message="what is your work",
                history=[],
                gate_info=res_blocked,
            )
        )
        assert "sunil" in role_reply.lower() or "research" in role_reply.lower()
        assert "sakthi" in role_reply.lower()  # mentioned once gently on first turn

        # Follow-up distinct question after already mentioning Sakthi -> MUST NOT repeat redirect wall!
        hist = [{"role": "user", "content": "what is your work"}, {"role": "agent", "content": role_reply}]
        followup_reply, _, _ = asyncio.run(
            provider.chat_with_agent(
                agent_key="researcher",
                agent_name="Sunil Kumar",
                role_title="Product Researcher",
                role_description="Researches market.",
                project_name="bg ai",
                project_stage="IDEA_DISCOVERY",
                idea_text="",
                idea_analysis={},
                current_version=0,
                user_message="explain simply",
                history=hist,
                gate_info=res_blocked,
            )
        )
        assert followup_reply != role_reply
        assert "simple" in followup_reply.lower()
        assert "before i start actual work" not in followup_reply.lower()

        # Explicit attempt to execute work out of order -> reminds them about Sakthi!
        action_reply, _, _ = asyncio.run(
            provider.chat_with_agent(
                agent_key="researcher",
                agent_name="Sunil Kumar",
                role_title="Product Researcher",
                role_description="Researches market.",
                project_name="bg ai",
                project_stage="IDEA_DISCOVERY",
                idea_text="",
                idea_analysis={},
                current_version=0,
                user_message="research my app now",
                history=hist,
                gate_info=res_blocked,
            )
        )
        assert "sakthi" in action_reply.lower() and "discovery" in action_reply.lower()
    finally:
        provider.active_provider = monkeypatch_none  # type: ignore[method-assign]

    # Once project has an idea & requirements, Aria & Elena complete and unlock Marcus!
    idea_proj = SimpleNamespace(idea_text="Build an AI analytics dashboard", target_platforms=["web", "ai"], strategy_plan={}, status="ACTIVE")
    after_idea = {**common, "project": idea_proj, "reqs_count": 4}
    ba_done = evaluate_bot_gate("ba", **after_idea)
    assert ba_done["is_done"] is True and ba_done["is_blocked"] is False
    assert ba_done["next_person"] is not None and ba_done["next_person"]["agent_key"] == "researcher"
    assert get_recommended_next_from_gates(**after_idea)["agent_key"] == "researcher"


def test_all_6_topologies_have_independent_reviewers():
    cases = [
        ("AgentLab", "AI LLM RAG chatbot agent platform", ["web", "ai"], "ai_platform"),
        ("PocketFit", "Android iOS Flutter offline mobile app", ["android", "mobile"], "mobile_app"),
        ("DevGate", "REST API gateway SDK microservice webhook", ["api"], "api_platform"),
        ("CartPulse", "Multi-vendor ecommerce marketplace checkout payments", ["web"], "ecommerce_marketplace"),
        ("TeamOps", "B2B SaaS CRM analytics dashboard workspace", ["web", "saas"], "saas_platform"),
        ("NoteCard", "Simple personal note organizer", ["web"], "web_mvp"),
    ]
    for name, idea, plats, expected in cases:
        topo = classify_project_topology(name, idea, plats)
        assert topo["topology_id"] == expected, f"{name}: got {topo['topology_id']}"
        assert all(p["lead"] != p["reviewer"] for p in topo["sop_pipeline"])


def test_file_ownership_locks_block_cross_role_writes():
    pid = f"locktest-{uuid.uuid4().hex[:8]}"
    assert get_file_owner("frontend/index.html") == "frontend"
    assert get_file_owner("backend/main.py") == "backend"
    assert get_file_owner("database/schema.sql") == "database"
    assert get_file_owner("Dockerfile") == "devops"

    write_owned_file(pid, "frontend/index.html", "<!doctype html><title>ok</title>", writer_agent="frontend")
    with pytest.raises(PermissionError):
        write_owned_file(pid, "backend/main.py", "print('nope')", writer_agent="frontend")


def test_llm_circuit_breaker_opens_after_repeated_failures(monkeypatch):
    provider = LLMProvider()
    monkeypatch.setattr(provider, "active_provider", lambda: "openai")

    async def boom(*_args, **_kwargs):
        raise RuntimeError("simulated outage")

    monkeypatch.setattr(provider, "_call_external", boom)
    for _ in range(3):
        _, used = asyncio.run(
            provider.complete_json("sys", "usr", lambda: {"ok": True}, max_retries=0)
        )
        assert used == "local-engine"
    assert provider.circuit_open() is True
    assert provider.routing_telemetry()["local_fallback"] >= 3


def test_blackboard_metrics_streaming_fast_track_and_auto_repair(monkeypatch):
    init_db()
    with TestClient(app) as client:
        email = f"flow_{uuid.uuid4().hex[:8]}@example.com"
        token = client.post(
            "/api/auth/register",
            json={"name": "Flow Tester", "email": email, "password": "secretPassword1"},
        ).json()["access_token"]

        snap = client.post(
            "/api/projects",
            headers=_auth_header(token),
            json={"name": "FlowBench AI", "tagline": "API & SaaS benchmark", "target_platforms": ["web", "saas"]},
        ).json()
        pid = snap["project"]["id"]

        client.post(
            f"/api/projects/{pid}/idea",
            headers=_auth_header(token),
            json={"idea_text": "Build an API-powered SaaS analytics dashboard.", "target_platforms": ["web", "saas"]},
        )

        # Blackboard populated during Discovery -> Research
        bb = client.get(f"/api/projects/{pid}/blackboard", headers=_auth_header(token))
        assert bb.status_code == 200
        assert bb.json()["count"] >= 2

        # Inject a single failing QA check on attempt 1 to verify deterministic auto-repair loop!
        calls = {"n": 0}
        real_qa = orchestrator.run_real_qa_and_security

        def flaky_qa(project_id: str) -> dict:
            calls["n"] += 1
            if calls["n"] == 1:
                return {
                    "status": "FAILED",
                    "passed_count": 5,
                    "failed_count": 1,
                    "checks": [{"name": "Mock Syntax Gate", "passed": False, "detail": "synthetic error"}],
                    "evidence_log": "[FAIL] Mock Syntax Gate: synthetic error",
                }
            return real_qa(project_id)

        monkeypatch.setattr(orchestrator, "run_real_qa_and_security", flaky_qa)
        dev = client.post(f"/api/projects/{pid}/develop", headers=_auth_header(token))
        assert dev.status_code == 200
        assert calls["n"] == 2
        assert dev.json()["tests"][0]["status"] == "PASSED"
        assert "AUTO-REPAIR" in dev.json()["tests"][0]["evidence_log"]

        # Fast-track bug feedback route
        fb = client.post(
            f"/api/projects/{pid}/feedback",
            headers=_auth_header(token),
            json={"feedback_type": "bug", "message": "Fix header wrapping on mobile view."},
        )
        assert fb.status_code == 200
        assert any("route=fast_track" in ev["message"] for ev in fb.json()["events"])

        # DORA 5 + Flow metrics endpoint
        metrics = client.get(f"/api/projects/{pid}/metrics", headers=_auth_header(token))
        assert metrics.status_code == 200
        m = metrics.json()
        assert "flow_efficiency_pct" in m["flow"]
        assert "deployment_frequency" in m["dora"]
        assert m["dora"]["auto_repairs_triggered"] >= 1
        assert "llm_routing" in m

        # SSE Streaming chat endpoint
        with client.stream(
            "POST",
            f"/api/projects/{pid}/agents/qa/chat/stream",
            headers=_auth_header(token),
            json={"message": "What tests did you run?"},
        ) as resp:
            assert resp.status_code == 200
            raw = "".join(resp.iter_text())
            assert '"type": "chunk"' in raw
            assert '"type": "done"' in raw
