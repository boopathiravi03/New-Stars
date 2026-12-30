"""NEWSTARS end-to-end acceptance test suite.

Exercises the complete 10-stage workflow against a real FastAPI TestClient
and real SQLite DB, isolated workspace, Git commits, AST/security scanner, and ZIP downloads.
"""

from pathlib import Path
import sys
import zipfile
import io

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.database import init_db  # noqa: E402


def _auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_full_10_stage_autonomous_workflow():
    init_db()
    with TestClient(app) as client:
        # Health check
        h = client.get("/api/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"

        # 1. Register user A and user B (to test isolation)
        import uuid
        suffix = uuid.uuid4().hex[:8]
        email_a = f"founder_{suffix}@example.com"
        email_b = f"other_{suffix}@example.com"

        reg_a = client.post("/api/auth/register", json={"name": "Founder A", "email": email_a, "password": "secretPassword1"})
        assert reg_a.status_code == 200, reg_a.text
        token_a = reg_a.json()["access_token"]

        reg_b = client.post("/api/auth/register", json={"name": "Other User", "email": email_b, "password": "secretPassword2"})
        assert reg_b.status_code == 200
        token_b = reg_b.json()["access_token"]

        # 2. Re-login persistence check
        login_a = client.post("/api/auth/login", json={"email": email_a, "password": "secretPassword1"})
        assert login_a.status_code == 200
        token_a = login_a.json()["access_token"]

        # 3. Create project (12 AI agents + 10 stages initialized)
        create_res = client.post(
            "/api/projects",
            headers=_auth_header(token_a),
            json={"name": "FleetPulse AI", "tagline": "Smart logistics control tower", "target_platforms": ["web", "saas"]},
        )
        assert create_res.status_code == 201, create_res.text
        snap = create_res.json()
        pid = snap["project"]["id"]
        assert len(snap["agents"]) == 13
        assert len(snap["stages"]) == 10
        assert snap["project"]["current_stage"] == "IDEA_DISCOVERY"

        # Isolation check: User B must NOT access User A's project
        forbidden = client.get(f"/api/projects/{pid}", headers=_auth_header(token_b))
        assert forbidden.status_code == 403

        # 4. Submit idea -> Stage 01 Idea Analysis + Stage 02 Research Report
        idea_res = client.post(
            f"/api/projects/{pid}/idea",
            headers=_auth_header(token_a),
            json={
                "idea_text": "Build an AI-assisted fleet dispatch platform with live delivery ETA tracking, driver checklists, and invoice exports.",
                "target_platforms": ["web", "saas"],
            },
        )
        assert idea_res.status_code == 200, idea_res.text
        snap = idea_res.json()
        assert snap["project"]["current_stage"] == "RESEARCH"
        assert len(snap["requirements"]) >= 4
        assert snap["research"] is not None

        # 5. Approve research -> opens Stage 03 First Meeting
        app_res = client.post(
            f"/api/projects/{pid}/research/approve",
            headers=_auth_header(token_a),
            json={"approved": True, "notes": "Proceed with MVP scope"},
        )
        assert app_res.status_code == 200, app_res.text
        snap = app_res.json()
        assert snap["project"]["current_stage"] == "FIRST_MEETING"
        meeting = next(m for m in snap["meetings"] if m["meeting_type"] == "FIRST_MEETING")
        assert len(meeting["questions"]) >= 4

        # 6. Answer meeting questions -> Stage 04 Strategy & Planning
        ans_res = client.post(
            f"/api/projects/{pid}/meetings/{meeting['id']}/answers",
            headers=_auth_header(token_a),
            json={
                "answers": [
                    {"question": q["question"], "answer": "Focus on live dispatch and obsidian theme"}
                    for q in meeting["questions"]
                ]
            },
        )
        assert ans_res.status_code == 200, ans_res.text
        snap = ans_res.json()
        assert snap["project"]["current_stage"] == "STRATEGY_PLANNING"
        assert len(snap["project"]["strategy_plan"]["user_stories"]) >= 4

        # 7. Approve plan -> Stage 05 Interactive UI/UX Prototype v1
        plan_res = client.post(
            f"/api/projects/{pid}/plan/approve",
            headers=_auth_header(token_a),
            json={"approved": True, "notes": "Looks solid"},
        )
        assert plan_res.status_code == 200, plan_res.text
        snap = plan_res.json()
        assert snap["project"]["current_stage"] == "UI_UX_PROTOTYPE"
        assert snap["prototype"]["active_version"] == 1

        # Prototype HTML endpoint rejects raw session JWT in query string and accepts scoped ticket
        assert client.get(f"/api/projects/{pid}/prototype/1?token={token_a}").status_code == 401
        pt_res = client.post(f"/api/projects/{pid}/prototype/1/preview-token", headers=_auth_header(token_a))
        assert pt_res.status_code == 200
        proto_html = client.get(f"/api/projects/{pid}/prototype/1?preview_token={pt_res.json()['preview_token']}")
        assert proto_html.status_code == 200
        assert "FleetPulse AI" in proto_html.text

        # Theme update creates v2 while preserving v1
        upd_res = client.post(
            f"/api/projects/{pid}/prototype/update",
            headers=_auth_header(token_a),
            json={"theme": "aurora", "change_request": "Try aurora cyan styling"},
        )
        assert upd_res.status_code == 200
        assert upd_res.json()["prototype"]["active_version"] == 2

        # 8. Stage 06 Actual Development + Stage 07 Real QA & Security Testing
        dev_res = client.post(f"/api/projects/{pid}/develop", headers=_auth_header(token_a))
        assert dev_res.status_code == 200, dev_res.text
        snap = dev_res.json()
        assert snap["project"]["current_stage"] == "SECOND_MEETING"
        assert len(snap["builds"]) >= 1
        assert snap["builds"][0]["git_commit_sha"] != ""
        assert len(snap["tests"]) >= 1
        assert snap["tests"][0]["status"] == "PASSED"
        assert snap["tests"][0]["passed_count"] >= 5

        # 9. Stage 09 Continuous Improvement Feedback Loop -> new version
        fb_res = client.post(
            f"/api/projects/{pid}/feedback",
            headers=_auth_header(token_a),
            json={"feedback_type": "feature", "message": "Add CSV invoice export button to dashboard records view."},
        )
        assert fb_res.status_code == 200, fb_res.text
        snap = fb_res.json()
        assert snap["project"]["current_version"] == 2
        assert len(snap["feedback"]) == 1
        assert snap["feedback"][0]["status"] == "RESOLVED"

        # 10. Pause & Resume lifecycle check
        p_res = client.post(f"/api/projects/{pid}/lifecycle", headers=_auth_header(token_a), json={"action": "pause"})
        assert p_res.status_code == 200 and p_res.json()["project"]["status"] == "PAUSED"
        r_res = client.post(f"/api/projects/{pid}/lifecycle", headers=_auth_header(token_a), json={"action": "resume"})
        assert r_res.status_code == 200 and r_res.json()["project"]["status"] == "ACTIVE"

        # 11. Stage 10 Final Delivery + Real ZIP download verification
        del_res = client.post(
            f"/api/projects/{pid}/deliver",
            headers=_auth_header(token_a),
            json={"approved": True, "notes": "Approved for release"},
        )
        assert del_res.status_code == 200, del_res.text
        snap = del_res.json()
        assert snap["project"]["status"] == "COMPLETED"
        assert snap["project"]["current_stage"] == "FINAL_DELIVERY"
        zip_art = next(a for a in snap["artifacts"] if a["artifact_type"] == "source_zip")
        # Reject long-lived session JWT in URL query string; accept short-lived scoped ticket
        assert client.get(f"{zip_art['download_url']}?token={token_a}").status_code == 401
        dl_ticket = client.post(
            f"/api/projects/{pid}/artifacts/{zip_art['id']}/download-token",
            headers=_auth_header(token_a),
        )
        assert dl_ticket.status_code == 200
        dl = client.get(dl_ticket.json()["url"])
        assert dl.status_code == 200
        with zipfile.ZipFile(io.BytesIO(dl.content)) as zf:
            names = zf.namelist()
            assert "frontend/index.html" in names
            assert "backend/database.py" in names
            assert "backend/models.py" in names
            assert "backend/main.py" in names
            assert "database/schema.sql" in names
            assert "tests/test_api_integration.py" in names
            assert "docs/PRD.md" in names
            assert "Dockerfile" in names

        # Direct human-style agent chat & persistence check
        chat_res = client.post(
            f"/api/projects/{pid}/agents/ceo/chat",
            headers=_auth_header(token_a),
            json={"message": "Hey Aria, what should we do next?"},
        )
        assert chat_res.status_code == 200, chat_res.text
        chat_data = chat_res.json()
        assert "FleetPulse AI" in chat_data["reply"]["content"]
        assert len(chat_data["suggestions"]) >= 2

        hist_res = client.get(f"/api/projects/{pid}/agents/ceo/chat", headers=_auth_header(token_a))
        assert hist_res.status_code == 200
        assert len(hist_res.json()["messages"]) == 2
        assert hist_res.json()["script"]["catchphrase"]

        # Verify all 13 dedicated standalone bot scripts are registered & reachable
        scripts_res = client.get(f"/api/projects/{pid}/scripts", headers=_auth_header(token_a))
        assert scripts_res.status_code == 200
        all_scripts = scripts_res.json()["scripts"]
        assert len(all_scripts) == 13
        for sc in all_scripts:
            reply_r = client.post(
                f"/api/projects/{pid}/agents/{sc['agent_key']}/chat",
                headers=_auth_header(token_a),
                json={"message": "Who are you?"},
            )
            assert reply_r.status_code == 200, f"Script failed for {sc['agent_key']}"
            assert sc["name"] in reply_r.json()["reply"]["content"]

        # Verify dynamic SDLC team topology & real-time script execution
        team_res = client.get(f"/api/projects/{pid}/team", headers=_auth_header(token_a))
        assert team_res.status_code == 200
        topo = team_res.json()["team_topology"]
        assert topo["topology_id"] == "saas_platform"
        assert all(p["lead"] != p["reviewer"] for p in topo["sop_pipeline"])

        asm_ai = client.post(
            f"/api/projects/{pid}/team/assemble",
            headers=_auth_header(token_a),
            json={"hint_text": "AI agent LLM RAG chatbot with Gemini model evaluation", "initiated_by": "ai_eng"},
        )
        assert asm_ai.status_code == 200
        assert asm_ai.json()["team_topology"]["topology_id"] == "ai_platform"

        asm_mobile = client.post(
            f"/api/projects/{pid}/team/assemble",
            headers=_auth_header(token_a),
            json={"hint_text": "Android iOS mobile offline app with Flutter", "initiated_by": "frontend"},
        )
        assert asm_mobile.status_code == 200
        assert asm_mobile.json()["team_topology"]["topology_id"] == "mobile_app"

        exec_res = client.post(
            f"/api/projects/{pid}/team/execute",
            headers=_auth_header(token_a),
            json={"hint_text": "API gateway microservice webhook SDK", "initiated_by": "architect"},
        )
        assert exec_res.status_code == 200
        exec_data = exec_res.json()
        assert exec_data["team_topology"]["topology_id"] == "api_platform"
        assert len(exec_data["execution"]["executed_steps"]) >= 5
        assert all(s["lead"] != s["reviewer"] for s in exec_data["execution"]["executed_steps"])

        # Direct real-time action triggered by chatting with a NON-CEO bot (QA Engineer -> hand off to Hannah)
        qa_handoff = client.post(
            f"/api/projects/{pid}/agents/qa/chat",
            headers=_auth_header(token_a),
            json={"message": "Please hand off security audit check to Hannah right now"},
        )
        assert qa_handoff.status_code == 200
        qa_data = qa_handoff.json()
        assert qa_data["executed_action"] is not None
        assert qa_data["executed_action"]["type"] == "handoff"
        assert qa_data["executed_action"]["handoff_to"] == "security"
        assert "Executed live:" in qa_data["reply"]["content"]

        # Persistence check after re-fetching project list
        list_res = client.get("/api/projects", headers=_auth_header(token_a))
        assert list_res.status_code == 200
        assert any(p["id"] == pid and p["status"] == "COMPLETED" for p in list_res.json()["projects"])
