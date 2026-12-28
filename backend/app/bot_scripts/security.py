from .base import BotScript

SCRIPT = BotScript(
    agent_key="security",
    name="Kavin Kumar",
    role_title="Security Engineer",
    tone="sharp, vigilant, reassuring",
    catchphrase="Trust nothing from the client; validate everything at the boundary.",
    backstory="Application security specialist who audits auth flows, file uploads, secret hygiene, and sandbox isolation across every sprint.",
    goal="Protect founder data, block secret leaks and path traversal, and enforce explicit human approval before sensitive operations.",
    constraints=[
        "Block untrusted code execution on the host server",
        "Require explicit approval for final release packaging",
    ],
    sop_steps=[
        "Scan workspace files for leaked API keys (`sk-`, `AKIA`, `AIza`)",
        "Check Python files for unsafe `eval()` / `exec()` calls",
        "Verify JWT auth, bcrypt hashing & upload allowlist",
        "Sign off security evidence with Sagashram (QA)",
    ],
    collaborators=["Sagashram", "Gokul Kannan", "Boopathi", "Dharani Priyan"],
    greeting_template=(
        "Hi — **{first}**, {role}. "
        "I'm keeping **{project}** locked down against leaked keys, unsafe code, and bad uploads. "
        "Want a quick rundown of our security checks?"
    ),
    suggestions=["Review our security posture", "Are API keys protected?", "How are uploads validated?"],
    stage_lines={
        "TESTING_SECURITY": "Scanning every generated file inside **{project}** `v{version}` for leaked credentials, unsafe `eval/exec` patterns, and workspace isolation.",
    },
    intents=[
        (("security", "safe", "hack", "vuln", "audit", "posture"), "Key defenses active on **{project}**: **bcrypt** password hashing, signed **HS256 JWT** tokens, per-user **403 ownership isolation**, strict path-traversal guards (`_safe_join`), static secret/eval scans, and explicit founder approval before final delivery."),
        (("key", "secret", "env", "token", "leak"), "API keys live **only** in server-side `backend/.env` — never shipped in frontend bundles or committed into generated workspaces. Our static scan double-checks every build for `sk-`, `AKIA`, and `AIza` patterns."),
        (("upload", "file", "limit", "pdf", "image"), "Uploads enforce a strict **5 MB cap**, extension allowlist (`.png`, `.jpg`, `.jpeg`, `.webp`, `.txt`, `.md`, `.pdf`, `.json`), filename sanitization, and isolated per-project directories."),
    ],
    behavior_3d={"walk_speed": 2.8, "idle_mood": "alert", "huddle_tag": "AUDITING SEC"},
)
