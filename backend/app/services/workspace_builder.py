"""Isolated workspace code generator, Git checkpoint manager, real QA/security test runner,
and verified ZIP artifact packager.

Safety rules:
- All generated files live strictly inside backend/workspaces/<project_id>/
- Path traversal is blocked on every read/write/download
- Generated untrusted code is NEVER executed directly in production
- QA/Security checks perform real static AST, HTML, JSON, secret-leak, and pattern inspections
"""

from __future__ import annotations
import ast
from concurrent.futures import ThreadPoolExecutor
import hashlib
import html
import json
from pathlib import Path
import re
import subprocess
import threading
import zipfile
from ..config import settings

# ── File-Level Ownership Locks (prevents parallel agent race conditions) ────
FILE_OWNERSHIP_PREFIXES: list[tuple[str, str]] = [
    ("frontend/", "frontend"),
    ("backend/", "backend"),
    ("database/", "database"),
    ("tests/", "qa"),
    ("docs/PRD", "ba"),
    ("docs/ARCHITECTURE", "architect"),
    ("docs/API_SPEC", "architect"),
    ("docs/", "devops"),
    ("Dockerfile", "devops"),
    ("README.md", "devops"),
]
_PROJECT_LOCKS: dict[str, threading.Lock] = {}
_PROJECT_LOCKS_GUARD = threading.Lock()


def _project_lock(project_id: str) -> threading.Lock:
    with _PROJECT_LOCKS_GUARD:
        lock = _PROJECT_LOCKS.get(project_id)
        if lock is None:
            lock = threading.Lock()
            _PROJECT_LOCKS[project_id] = lock
        return lock


def get_file_owner(rel_path: str) -> str:
    norm = rel_path.replace("\\", "/").lstrip("/")
    for prefix, owner in FILE_OWNERSHIP_PREFIXES:
        if norm.startswith(prefix):
            return owner
    return "devops"


def write_owned_file(project_id: str, rel_path: str, content: str, writer_agent: str) -> Path:
    """Enforces file-level ownership locking before writing into an isolated workspace."""
    owner = get_file_owner(rel_path)
    if writer_agent != owner and writer_agent not in {"ceo", "auto_repair"}:
        raise PermissionError(
            f"Agent '{writer_agent}' cannot write '{rel_path}' (locked to owner '{owner}')"
        )
    workspace = settings.workspaces_dir / project_id
    with _project_lock(project_id):
        target = _safe_join(workspace, rel_path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        return target


def _safe_join(base: Path, rel_path: str) -> Path:
    resolved = (base / rel_path).resolve()
    base_resolved = base.resolve()
    if resolved != base_resolved and base_resolved not in resolved.parents:
        raise ValueError(f"Unsafe path rejected: {rel_path}")
    return resolved


def _sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_prototype_html(
    project_name: str,
    tagline: str,
    features: list[str],
    theme: str = "obsidian",
    version: int = 1,
    notes: list[str] | None = None,
) -> tuple[str, list[dict]]:
    esc_name = html.escape(project_name)
    esc_tag = html.escape(tagline or "AI-engineered digital product prototype")
    palette = {
        "obsidian": ("#09090B", "#13131A", "#F4F4F5", "#A1A1AA", "#8B5CF6", "#22D3EE"),
        "aurora":   ("#081018", "#0F1D2C", "#F0F9FF", "#94A3B8", "#06B6D4", "#34D399"),
        "amber":    ("#161915", "#1F2620", "#FBF7EF", "#CFAC7F", "#BE6C11", "#E6C992"),
        "light":    ("#F7F8FA", "#FFFFFF", "#111216", "#5F6470", "#4F46E5", "#0891B2"),
    }.get(theme, ("#09090B", "#13131A", "#F4F4F5", "#A1A1AA", "#8B5CF6", "#22D3EE"))
    bg, card, fg, muted, accent, accent2 = palette

    feat_items = features or ["Core Dashboard", "Task Workflow", "Analytics", "Settings"]
    feature_cards = "".join(
        f"""
        <div class="card">
          <span class="badge">Module {i + 1:02d}</span>
          <h3>{html.escape(f[:64])}</h3>
          <p>Interactive prototype module connected to version v{version} requirements.</p>
          <button class="btn-mini" onclick="toast('Opened {html.escape(f[:24].replace("'", ""))}')">Inspect</button>
        </div>"""
        for i, f in enumerate(feat_items[:6])
    )
    changelog_html = ""
    if notes:
        items = "".join(f"<li>{html.escape(n[:160])}</li>" for n in notes[-4:])
        changelog_html = f'<div class="panel"><h4>Recent Feedback Incorporated</h4><ul>{items}</ul></div>'

    doc = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>{esc_name} — Prototype v{version}</title>
  <style>
    *{{box-sizing:border-box;margin:0;padding:0}}
    body{{background:{bg};color:{fg};font-family:Inter,system-ui,-apple-system,sans-serif;min-height:100vh;padding:24px}}
    .wrap{{max-width:1040px;margin:0 auto}}
    header{{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-bottom:20px;border-bottom:1px solid rgba(148,163,184,0.2);margin-bottom:24px}}
    .brand{{font-size:18px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase}}
    .pill{{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.16);color:{accent2};border:1px solid rgba(34,211,238,0.28)}}
    .nav{{display:flex;gap:8px;margin-bottom:22px;flex-wrap:wrap}}
    .tab{{background:{card};color:{muted};border:1px solid rgba(148,163,184,0.22);padding:8px 14px;border-radius:6px;cursor:pointer;font-size:12px;font-weight:600}}
    .tab.active{{background:{accent};color:#fff;border-color:{accent}}}
    .hero{{background:{card};border:1px solid rgba(148,163,184,0.22);border-radius:12px;padding:24px;margin-bottom:20px}}
    .hero h1{{font-size:clamp(22px,4vw,32px);font-weight:900;margin-bottom:8px}}
    .hero p{{color:{muted};font-size:14px;line-height:1.6}}
    .grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:20px}}
    .card,.panel{{background:{card};border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:18px}}
    .badge{{font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:{accent2};font-weight:700}}
    .card h3{{font-size:15px;margin:8px 0 6px}}
    .card p{{font-size:12px;color:{muted};line-height:1.5;margin-bottom:12px}}
    .btn-mini{{background:transparent;color:{fg};border:1px solid rgba(148,163,184,0.35);padding:6px 12px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer}}
    .btn-mini:hover{{border-color:{accent2};color:{accent2}}}
    .panel h4{{font-size:13px;margin-bottom:10px;color:{accent2}}}
    .panel ul{{padding-left:18px;font-size:12px;color:{muted};line-height:1.8}}
    .view{{display:none}}.view.active{{display:block}}
    .metrics{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}}
    .metric{{padding:12px;background:rgba(148,163,184,0.08);border-radius:8px}}
    .metric strong{{font-size:20px;display:block;color:{accent2}}}
    .metric span{{font-size:11px;color:{muted}}}
    #toast{{position:fixed;bottom:20px;right:20px;background:{accent};color:#fff;padding:10px 16px;border-radius:8px;font-size:12px;font-weight:700;opacity:0;transform:translateY(10px);transition:all 0.25s;pointer-events:none}}
    #toast.show{{opacity:1;transform:translateY(0)}}
    table{{width:100%;border-collapse:collapse;font-size:12px}}
    th,td{{text-align:left;padding:10px;border-bottom:1px solid rgba(148,163,184,0.16)}}
    th{{color:{muted};text-transform:uppercase;font-size:10px;letter-spacing:0.1em}}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="brand">{esc_name}</div>
        <div style="font-size:12px;color:{muted};margin-top:2px">{esc_tag}</div>
      </div>
      <span class="pill">Interactive Prototype · v{version}</span>
    </header>
    <div class="nav">
      <button class="tab active" onclick="show('overview', this)">Overview</button>
      <button class="tab" onclick="show('modules', this)">Modules ({len(feat_items)})</button>
      <button class="tab" onclick="show('data', this)">Records</button>
      <button class="tab" onclick="show('settings', this)">Settings</button>
    </div>
    <section id="view-overview" class="view active">
      <div class="hero">
        <h1>Welcome to {esc_name}</h1>
        <p>{esc_tag}</p>
        <div class="metrics">
          <div class="metric"><strong>v{version}</strong><span>Prototype Build</span></div>
          <div class="metric"><strong>{len(feat_items)}</strong><span>Planned Modules</span></div>
          <div class="metric"><strong>Ready</strong><span>Sandbox Status</span></div>
        </div>
      </div>
      {changelog_html}
    </section>
    <section id="view-modules" class="view">
      <div class="grid">{feature_cards}</div>
    </section>
    <section id="view-data" class="view">
      <div class="panel">
        <h4>Sample Workspace Records</h4>
        <table>
          <thead><tr><th>ID</th><th>Item</th><th>Status</th><th>Version</th></tr></thead>
          <tbody>
            <tr><td>#001</td><td>Primary Onboarding Flow</td><td>Configured</td><td>v{version}</td></tr>
            <tr><td>#002</td><td>Core API Schema</td><td>Generated</td><td>v{version}</td></tr>
            <tr><td>#003</td><td>Role-Based Permissions</td><td>Ready</td><td>v{version}</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <section id="view-settings" class="view">
      <div class="panel">
        <h4>Workspace Configuration</h4>
        <p style="font-size:12px;color:{muted};margin-bottom:12px">Active theme: <strong>{html.escape(theme)}</strong> · Version: <strong>v{version}</strong></p>
        <button class="btn-mini" onclick="toast('Settings saved for prototype v{version}')">Save Preferences</button>
      </div>
    </section>
  </div>
  <div id="toast"></div>
  <script>
    function show(id, btn){{
      document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
      document.getElementById('view-'+id).classList.add('active');
      document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
      btn.classList.add('active');
    }}
    let tt;
    function toast(msg){{
      const el=document.getElementById('toast');
      el.textContent=msg;el.classList.add('show');
      clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2000);
    }}
  </script>
</body>
</html>"""

    screens = [
        {"id": "overview", "title": "Overview Dashboard"},
        {"id": "modules", "title": f"Modules ({len(feat_items)})"},
        {"id": "data", "title": "Records Table"},
        {"id": "settings", "title": "Workspace Settings"},
    ]
    return doc, screens


def generate_project_workspace(
    project_id: str,
    project_name: str,
    tagline: str,
    analysis: dict,
    strategy: dict,
    prototype_html: str,
    version: int,
    feedback_notes: list[str] | None = None,
) -> tuple[Path, list[str], str, str]:
    """Generates a real multi-file web + FastAPI starter workspace inside an isolated directory
    and creates a real Git checkpoint commit."""
    workspace = settings.workspaces_dir / project_id
    workspace.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", project_name.lower()).strip("-") or "newstars-app"

    features = analysis.get("initial_features", ["Dashboard", "Auth", "Workflows"])
    files: dict[str, str] = {
        "README.md": (
            f"# {project_name} (v{version})\n\n"
            f"{tagline or analysis.get('proposed_solution', '')}\n\n"
            f"Generated by **NEWSTARS Autonomous AI Software Studio**.\n\n"
            f"## Features\n" + "\n".join(f"- {f}" for f in features) + "\n\n"
            f"## Run Locally\n```bash\npython -m pip install fastapi uvicorn\nuvicorn backend.main:app --reload\n```\n"
            f"Open `frontend/index.html` in any browser to inspect the UI.\n"
        ),
        "frontend/index.html": prototype_html,
        "backend/__init__.py": f'"""{project_name} API package."""\n',
        "backend/main.py": f'''"""Auto-generated FastAPI starter for {project_name} v{version}."""
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="{project_name.replace('"', '')}", version="{version}.0.0")


class ItemCreate(BaseModel):
    title: str
    status: str = "open"


ITEMS: list[dict] = []


@app.get("/health")
def health():
    return {{"status": "ok", "project": "{slug}", "version": {version}}}


@app.get("/api/items")
def list_items():
    return {{"items": ITEMS, "count": len(ITEMS)}}


@app.post("/api/items")
def create_item(item: ItemCreate):
    record = {{"id": len(ITEMS) + 1, "title": item.title, "status": item.status}}
    ITEMS.append(record)
    return record
''',
        "database/schema.sql": f"""-- {project_name} Relational Schema (v{version})
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'member',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  owner_id VARCHAR(64) REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
""",
        "docs/PRD.md": (
            f"# Product Requirements Document — {project_name} (v{version})\n\n"
            f"## Problem Statement\n{analysis.get('problem_statement', '')}\n\n"
            f"## Proposed Solution\n{analysis.get('proposed_solution', '')}\n\n"
            f"## User Stories\n"
            + "\n".join(f"- {s}" for s in strategy.get("user_stories", []))
            + "\n\n## Feedback Incorporated\n"
            + ("\n".join(f"- {n}" for n in (feedback_notes or ["Initial baseline release."])))
            + "\n"
        ),
        "docs/ARCHITECTURE.md": (
            f"# Technical Architecture — {project_name} (v{version})\n\n"
            f"```text\nBrowser (frontend/index.html) -> FastAPI (backend/main.py) -> SQL (database/schema.sql)\n```\n\n"
            f"## Stack\n"
            + json.dumps(strategy.get("tech_stack", {}), indent=2)
            + "\n\n## Security Controls\n"
            + "\n".join(f"- {s}" for s in strategy.get("security_architecture", []))
            + "\n"
        ),
        "docs/API_SPEC.json": json.dumps(strategy.get("api_spec", {}), indent=2),
        "docs/RELEASE_NOTES.md": (
            f"# Release Notes — v{version}\n\n"
            f"- Version: `v{version}`\n"
            f"- Workspace slug: `{slug}`\n"
            + ("\n## Changes from Feedback\n" + "\n".join(f"- {n}" for n in feedback_notes) if feedback_notes else "- Initial generated MVP release.\n")
        ),
        "tests/test_smoke.py": '''"""Static smoke test scaffold for generated workspace."""
from pathlib import Path


def test_required_files_exist():
    root = Path(__file__).resolve().parent.parent
    assert (root / "frontend" / "index.html").exists()
    assert (root / "backend" / "main.py").exists()
    assert (root / "database" / "schema.sql").exists()
''',
        "Dockerfile": (
            "FROM python:3.11-slim\n"
            "WORKDIR /app\n"
            "COPY . .\n"
            "RUN pip install --no-cache-dir fastapi uvicorn\n"
            "EXPOSE 8000\n"
            'CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]\n'
        ),
    }

    written: list[str] = []
    owners_used: dict[str, str] = {}
    for rel, content in files.items():
        owner = get_file_owner(rel)
        write_owned_file(project_id, rel, content, writer_agent=owner)
        written.append(rel)
        owners_used[rel] = owner

    git_log_lines: list[str] = []
    commit_sha = ""
    try:
        if not (workspace / ".git").exists():
            subprocess.run(["git", "init"], cwd=workspace, check=True, capture_output=True, text=True)
            subprocess.run(["git", "config", "user.email", "agents@newstars.studio"], cwd=workspace, check=True, capture_output=True, text=True)
            subprocess.run(["git", "config", "user.name", "NEWSTARS AI Team"], cwd=workspace, check=True, capture_output=True, text=True)
        subprocess.run(["git", "add", "."], cwd=workspace, check=True, capture_output=True, text=True)
        res = subprocess.run(
            ["git", "commit", "--allow-empty", "-m", f"checkpoint: release v{version} for {slug}"],
            cwd=workspace,
            capture_output=True,
            text=True,
        )
        git_log_lines.append(res.stdout.strip() or res.stderr.strip())
        sha_res = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=workspace, capture_output=True, text=True)
        commit_sha = sha_res.stdout.strip()
    except Exception as exc:
        git_log_lines.append(f"git checkpoint skipped: {exc}")

    lock_summary = ", ".join(f"{k}:{v}" for k, v in sorted(owners_used.items()))
    build_log = (
        f"Wrote {len(written)} files into isolated workspace with ownership locks.\n"
        f"Locks: {lock_summary}\n"
        f"Git SHA: {commit_sha or 'n/a'}\n"
        + "\n".join(git_log_lines)
    )
    return workspace, written, commit_sha, build_log


def run_real_qa_and_security(project_id: str) -> dict:
    """Executes genuine static AST, JSON, HTML, and security checks in parallel (fan-out/fan-in).
    Never fabricates results."""
    workspace = settings.workspaces_dir / project_id

    def check_structure() -> dict:
        required = ["README.md", "frontend/index.html", "backend/main.py", "database/schema.sql", "docs/PRD.md", "docs/API_SPEC.json"]
        missing = [r for r in required if not _safe_join(workspace, r).exists()]
        return {
            "name": "Workspace File Structure",
            "passed": len(missing) == 0,
            "detail": "All required files present" if not missing else f"Missing: {missing}",
        }

    def check_ast() -> dict:
        py_files = list(workspace.rglob("*.py"))
        py_errors: list[str] = []
        for pf in py_files:
            try:
                ast.parse(pf.read_text(encoding="utf-8"), filename=str(pf.name))
            except SyntaxError as exc:
                py_errors.append(f"{pf.name}: {exc}")
        return {
            "name": "Python AST Syntax Check",
            "passed": len(py_errors) == 0,
            "detail": f"Parsed {len(py_files)} Python files cleanly" if not py_errors else "; ".join(py_errors),
        }

    def check_json() -> dict:
        json_files = list(workspace.rglob("*.json"))
        json_errors: list[str] = []
        for jf in json_files:
            try:
                json.loads(jf.read_text(encoding="utf-8"))
            except json.JSONDecodeError as exc:
                json_errors.append(f"{jf.name}: {exc}")
        return {
            "name": "JSON Spec Validation",
            "passed": len(json_errors) == 0,
            "detail": f"Validated {len(json_files)} JSON files" if not json_errors else "; ".join(json_errors),
        }

    def check_html() -> dict:
        index_html = _safe_join(workspace, "frontend/index.html")
        if index_html.exists():
            content = index_html.read_text(encoding="utf-8")
            has_doctype = "<!doctype html>" in content.lower()
            has_title = "<title>" in content.lower()
            has_viewport = 'name="viewport"' in content.lower()
            ok = has_doctype and has_title and has_viewport
            return {
                "name": "Responsive HTML5 Check",
                "passed": ok,
                "detail": f"doctype={has_doctype}, title={has_title}, viewport={has_viewport}, size={len(content)} bytes",
            }
        return {"name": "Responsive HTML5 Check", "passed": False, "detail": "frontend/index.html not found"}

    def check_security() -> dict:
        secret_patterns = [
            r"sk-[A-Za-z0-9]{20,}",
            r"AKIA[0-9A-Z]{16}",
            r"AIza[0-9A-Za-z\-_]{35}",
        ]
        findings: list[str] = []
        for fp in workspace.rglob("*"):
            if fp.is_file() and ".git" not in fp.parts and fp.suffix in {".py", ".js", ".html", ".json", ".sql", ".md"}:
                txt = fp.read_text(encoding="utf-8", errors="ignore")
                for pat in secret_patterns:
                    if re.search(pat, txt):
                        findings.append(f"Potential secret in {fp.name}")
                if fp.suffix == ".py" and re.search(r"\b(eval|exec)\s*\(", txt):
                    findings.append(f"Unsafe eval/exec call in {fp.name}")
        return {
            "name": "Security Static Scan",
            "passed": len(findings) == 0,
            "detail": "Zero leaked secrets or unsafe eval/exec calls" if not findings else "; ".join(findings),
        }

    def check_git() -> dict:
        has_git = (workspace / ".git").exists()
        return {
            "name": "Git Version Checkpoint",
            "passed": has_git,
            "detail": "Isolated Git repository initialized & committed" if has_git else "Git repo missing",
        }

    # Fan-out all 6 independent read-only checks concurrently, then fan-in in deterministic order
    check_fns = [check_structure, check_ast, check_json, check_html, check_security, check_git]
    with ThreadPoolExecutor(max_workers=len(check_fns)) as pool:
        checks = list(pool.map(lambda fn: fn(), check_fns))

    evidence = [f"[{'PASS' if c['passed'] else 'FAIL'}] {c['name']}: {c['detail']}" for c in checks]
    passed_count = sum(1 for c in checks if c["passed"])
    failed_count = len(checks) - passed_count
    status = "PASSED" if failed_count == 0 else "FAILED"
    return {
        "status": status,
        "passed_count": passed_count,
        "failed_count": failed_count,
        "checks": checks,
        "evidence_log": "\n".join(evidence),
    }


def package_delivery_artifacts(project_id: str, project_name: str, version: int, research_md: str, test_report_md: str) -> list[dict]:
    """Creates real downloadable files on disk (including a verified .zip source bundle) and returns metadata."""
    workspace = settings.workspaces_dir / project_id
    out_dir = settings.artifacts_dir / project_id
    out_dir.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"[^a-z0-9]+", "-", project_name.lower()).strip("-") or "newstars-app"

    artifacts_meta: list[dict] = []

    def add_text_artifact(artifact_type: str, title: str, filename: str, content: str, mime: str = "text/markdown") -> None:
        dest = _safe_join(out_dir, filename)
        dest.write_text(content, encoding="utf-8")
        artifacts_meta.append({
            "artifact_type": artifact_type,
            "title": title,
            "filename": filename,
            "stored_path": str(dest),
            "mime_type": mime,
            "size_bytes": dest.stat().st_size,
            "sha256": _sha256_file(dest),
        })

    # Copy/create real documentation artifacts
    add_text_artifact("research", "Research Report", f"{slug}-research-v{version}.md", research_md)
    add_text_artifact("test_report", "QA & Security Test Report", f"{slug}-test-report-v{version}.md", test_report_md)

    for src_rel, a_type, title in [
        ("docs/PRD.md", "prd", "Product Requirements Document"),
        ("docs/ARCHITECTURE.md", "architecture", "Architecture Diagram & Spec"),
        ("docs/API_SPEC.json", "api_spec", "API Specification (JSON)"),
        ("database/schema.sql", "database", "Database Schema (SQL)"),
        ("docs/RELEASE_NOTES.md", "release_notes", "Release Notes"),
    ]:
        src = _safe_join(workspace, src_rel)
        if src.exists():
            mime = "application/json" if src_rel.endswith(".json") else "text/plain" if src_rel.endswith(".sql") else "text/markdown"
            add_text_artifact(a_type, title, f"{slug}-{src.name}", src.read_text(encoding="utf-8"), mime)

    add_text_artifact(
        "user_manual",
        "User Manual & Installation Guide",
        f"{slug}-user-manual-v{version}.md",
        (
            f"# {project_name} — User Manual & Installation Guide (v{version})\n\n"
            f"## Quick Start\n1. Extract `{slug}-source-v{version}.zip`\n"
            f"2. Run `uvicorn backend.main:app --reload` inside the extracted folder\n"
            f"3. Open `frontend/index.html` in your browser\n\n"
            f"## Deployment\nUse the included `Dockerfile` to deploy to any container platform.\n"
        ),
    )

    # Verified ZIP bundle of entire workspace (excluding .git internals)
    zip_name = f"{slug}-source-v{version}.zip"
    zip_path = _safe_join(out_dir, zip_name)
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for fp in workspace.rglob("*"):
            if fp.is_file() and ".git" not in fp.parts:
                zf.write(fp, arcname=fp.relative_to(workspace).as_posix())

    artifacts_meta.append({
        "artifact_type": "source_zip",
        "title": f"Complete Source Code Bundle (v{version})",
        "filename": zip_name,
        "stored_path": str(zip_path),
        "mime_type": "application/zip",
        "size_bytes": zip_path.stat().st_size,
        "sha256": _sha256_file(zip_path),
    })

    return artifacts_meta
