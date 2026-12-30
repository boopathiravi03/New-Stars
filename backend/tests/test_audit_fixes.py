"""Verification tests for the 10-bug audit + security fixes."""

from __future__ import annotations

import asyncio
from pathlib import Path
import sys
import uuid
from fastapi.testclient import TestClient
import pytest
from starlette.requests import Request
from starlette.websockets import WebSocketDisconnect

BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_ROOT))

from app.config import settings  # noqa: E402
from app.database import init_db  # noqa: E402
from app.main import _client_ip, app  # noqa: E402
from app.services.llm_provider import LLMProvider  # noqa: E402
from app.services.task_contract import classify_provider_kind  # noqa: E402
from app.services.workspace_builder import (  # noqa: E402
    generate_project_workspace,
    repair_workspace_with_diagnostics,
    run_real_qa_and_security,
)


def _auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_bug01_03_09_domain_specific_db_backed_workspace_and_real_qa():
    pid = f"audit-hosp-{uuid.uuid4().hex[:8]}"
    ws, written, _, _ = generate_project_workspace(
        project_id=pid,
        project_name="MediCore Hospital",
        tagline="Hospital patient & appointment management",
        analysis={"keywords": ["hospital", "patient", "appointment"], "initial_features": ["Patient intake", "Appointments"]},
        strategy={"user_stories": ["Book doctor appointment"]},
        prototype_html="<html></html>",
        version=1,
    )
    assert "backend/database.py" in written
    assert "backend/models.py" in written
    assert "tests/test_api_integration.py" in written
    main_txt = (ws / "backend/main.py").read_text(encoding="utf-8")
    assert "ITEMS: list[dict] = []" not in main_txt
    assert "/api/patients" in main_txt
    assert "/api/appointments" in main_txt

    qa = run_real_qa_and_security(pid)
    assert qa["status"] == "PASSED", qa["evidence_log"]
    names = {c["name"] for c in qa["checks"]}
    assert "Database ORM Wiring" in names
    assert "Frontend-Backend API Contract" in names
    assert "Backend API Integration Test" in names


def test_bug02_diagnostic_auto_repair_fixes_broken_files():
    pid = f"audit-rep-{uuid.uuid4().hex[:8]}"
    ws, _, _, _ = generate_project_workspace(
        project_id=pid,
        project_name="ShopFlow Store",
        tagline="E-commerce catalog & orders",
        analysis={"keywords": ["ecommerce", "product", "order"], "initial_features": ["Catalog"]},
        strategy={},
        prototype_html="<html></html>",
        version=1,
    )
    # Break JSON spec and strip HTML viewport tag
    (ws / "docs/API_SPEC.json").write_text("{broken json", encoding="utf-8")
    html_path = ws / "frontend/index.html"
    html_path.write_text(html_path.read_text(encoding="utf-8").replace('name="viewport"', 'name="broken"'), encoding="utf-8")

    failing = run_real_qa_and_security(pid)
    assert failing["status"] == "FAILED"

    repaired = repair_workspace_with_diagnostics(pid, "ShopFlow Store", failing)
    assert "docs/API_SPEC.json" in repaired["files_patched"]
    assert "frontend/index.html" in repaired["files_patched"]

    rechecked = run_real_qa_and_security(pid)
    assert rechecked["status"] == "PASSED", rechecked["evidence_log"]


def test_bug05_multi_provider_failover_chain(monkeypatch):
    provider = LLMProvider()
    calls: list[str] = []

    monkeypatch.setattr(provider, "provider_chain", lambda: ["gemini", "groq", "openai"])
    monkeypatch.setattr(provider, "active_provider", lambda: "gemini")

    async def fake_call(p, sys_p, usr_p, tier="fast", chat_messages=None):
        calls.append(p)
        if p == "gemini":
            raise RuntimeError("gemini 503")
        return '{"ok": true}'

    monkeypatch.setattr(provider, "_call_external", fake_call)
    parsed, used = asyncio.run(provider.complete_json("sys", "usr", lambda: {"ok": False}, max_retries=0))
    assert parsed == {"ok": True}
    assert used.startswith("groq:")
    assert calls == ["gemini", "groq"]
    assert classify_provider_kind(used) == "cloud_llm"
    assert classify_provider_kind("local-engine") == "deterministic_fallback"


def test_security_ip_spoofing_glb_and_scoped_tokens(monkeypatch):
    # 1. Spoofed X-Forwarded-For must be ignored when client host is untrusted
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/health",
        "headers": [(b"x-forwarded-for", b"1.2.3.4, 5.6.7.8")],
        "client": ("203.0.113.10", 12345),
    }
    monkeypatch.setattr(settings, "trusted_proxies", "")
    assert _client_ip(Request(scope)) == "203.0.113.10"

    # 2. Trusted proxy reads rightmost untrusted hop
    monkeypatch.setattr(settings, "trusted_proxies", "10.0.0.1")
    scope_proxy = {**scope, "client": ("10.0.0.1", 12345), "headers": [(b"x-forwarded-for", b"1.2.3.4, 198.51.100.7, 10.0.0.1")]}
    assert _client_ip(Request(scope_proxy)) == "198.51.100.7"

    init_db()
    with TestClient(app) as client:
        email = f"sec_{uuid.uuid4().hex[:8]}@example.com"
        reg = client.post("/api/auth/register", json={"name": "Sec User", "email": email, "password": "strongPassword1"})
        assert reg.status_code == 200
        token = reg.json()["access_token"]
        proj = client.post("/api/projects", headers=_auth(token), json={"name": "SecApp", "tagline": "Security check", "target_platforms": ["web"]})
        assert proj.status_code == 201
        pid = proj.json()["project"]["id"]

        # 3. External GLB URLs blocked by default; local /models/*.gltf allowed
        bad_glb = client.patch(
            f"/api/projects/{pid}/agents/ceo/appearance",
            headers=_auth(token),
            json={"glb_url": "https://evil.example/model.glb"},
        )
        assert bad_glb.status_code == 400
        good_glb = client.patch(
            f"/api/projects/{pid}/agents/ceo/appearance",
            headers=_auth(token),
            json={"glb_url": "/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"},
        )
        assert good_glb.status_code == 200

        # 4. WebSocket rejects session JWT in ?token=, accepts scoped ?ws_token=
        with pytest.raises(WebSocketDisconnect):
            with client.websocket_connect(f"/ws/projects/{pid}?token={token}"):
                pass
        wst = client.post(f"/api/projects/{pid}/ws-token", headers=_auth(token))
        assert wst.status_code == 200
        with client.websocket_connect(f"/ws/projects/{pid}?ws_token={wst.json()['ws_token']}") as ws:
            ws.send_text("ping")

        # 5. Persisted event cursor endpoint works
        ev_res = client.get(f"/api/projects/{pid}/events?limit=10", headers=_auth(token))
        assert ev_res.status_code == 200
        assert len(ev_res.json()["events"]) >= 1
        assert ev_res.json()["last_id"]
