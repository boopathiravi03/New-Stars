# NEWSTARS — Autonomous AI Company Game Platform Report

**Date:** 2026-12-28  
**Route:** `/game` (`http://127.0.0.1:5173/game`)  
**Backend:** `http://127.0.0.1:8000` (proxied via Vite `/api` and `/ws`)  
**Status:** Built, tested, and running inside `/game`. The main New Stars studio website remains **untouched** pending approval to promote `/game`.

---

## 1. Architecture Overview

NEWSTARS connects two synchronized interfaces to one real FastAPI + SQLAlchemy + WebSocket backend:

```text
Browser (/game)
├── PLAY MODE    — 3D Virtual Office (Three.js / React Three Fiber / Drei) + 2D SVG Floorplan Fallback
└── CONTROL MODE — 10-Stage Dashboard, Prototype Sandbox, Meetings, QA Evidence & Artifact Downloads
        │
        ▼ (REST + JWT Auth + Real-Time WebSockets via Vite /api & /ws proxy)
FastAPI Backend (backend/app/)
├── Auth & Ownership Guards (bcrypt + HS256 JWT)
├── 21 SQLAlchemy Models (SQLite local default / PostgreSQL via DATABASE_URL)
├── Multi-Provider LLM Layer (Gemini → Groq → OpenAI → Ollama → local-engine)
├── 10-Stage Autonomous Product-Development Orchestrator
├── Isolated Workspace Generator + Git Checkpoint Manager
└── Real Static QA & Security Scanner + SHA-256 Verified ZIP Packager
```

---

## 2. Backend Files (`A:\NewStars\backend\`)

| File | Purpose |
| :--- | :--- |
| `requirements.txt` | Python dependencies (FastAPI, Uvicorn, SQLAlchemy, Pydantic, PyJWT, bcrypt, httpx, websockets, pytest, etc.) |
| `.env.example` | Configuration template (`DATABASE_URL`, `NEWSTARS_JWT_SECRET`, LLM provider keys) |
| `Dockerfile` / `docker-compose.yml` | Production deployment blueprint (FastAPI + PostgreSQL 16 + Redis 7) |
| `app/config.py` | Pydantic settings, directory management, automatic LLM provider detection |
| `app/database.py` | SQLAlchemy 2.0 engine/session (SQLite locally, PostgreSQL when `DATABASE_URL` is set) |
| `app/models.py` | 21 persistent models: `User`, `Project`, `ProjectRequirement`, `AIAgent`, `AgentTask`, `AgentExecutionLog`, `ProjectStage`, `Meeting`, `MeetingParticipant`, `MeetingTranscript`, `UserDecision`, `ResearchDocument`, `Prototype`, `PrototypeVersion`, `Feedback`, `Screenshot`, `GeneratedArtifact`, `TestExecution`, `BuildExecution`, `DeploymentRecord`, `ProjectEvent` |
| `app/auth.py` | Password hashing (`bcrypt`), JWT creation/verification, `get_current_user`, project ownership isolation |
| `app/schemas.py` | Pydantic v2 request/response validation schemas |
| `app/events.py` | Real-time WebSocket hub (`/ws/projects/{project_id}`) with event persistence |
| `app/agents_catalog.py` | 12 AI employee definitions, room coordinates, conference seats, and 10 workflow stages |
| `app/services/llm_provider.py` | Provider abstraction (Gemini, Groq, OpenAI-compatible, Ollama, and honest `local-engine` fallback) + reference URL metadata probe |
| `app/services/workspace_builder.py` | Isolated workspace generator (`backend/workspaces/<project_id>/`), path-traversal guard, Git commits, real AST/JSON/HTML/security checks, SHA-256 artifact & ZIP packager |
| `app/services/orchestrator.py` | Full 10-stage persistent state machine driving agent movement, state transitions, logs, events, builds, tests, and delivery |
| `app/main.py` | FastAPI REST + WebSocket API server |
| `tests/test_end_to_end.py` | End-to-end pytest acceptance test suite |

---

## 3. Frontend Files (`A:\NewStars\src\newstars-game\` & `src/pages/AnimationGame.tsx`)

| File | Purpose |
| :--- | :--- |
| `src/newstars-game/types.ts` | TypeScript interfaces matching backend models and WebSocket payloads |
| `src/newstars-game/rooms.ts` | 10 connected room definitions, bounds, accent colors, state colors, and spatial helpers |
| `src/newstars-game/api.ts` | Typed REST client, JWT persistence (`localStorage`), and auto-reconnecting WebSocket client |
| `src/newstars-game/components/Characters.tsx` | Stylized procedural human Founder avatar + 12 AI employees with state-driven animations (`IDLE`, `THINKING`, `PLANNING`, `WORKING`, `COLLABORATING`, `IN_MEETING`, `TESTING`, `WAITING_FOR_APPROVAL`, `COMPLETED`, `FAILED`) |
| `src/newstars-game/components/VirtualOffice3D.tsx` | Dark obsidian `#09090B` futuristic 3D office with glass walls, purple/cyan lighting, holographic boards, Conference Room table, Delivery Center beacon, dual-monitor desks, WASD/Arrow movement, mouse orbit, zoom, and room jump |
| `src/newstars-game/components/Office2DFallback.tsx` | Interactive 2D SVG floorplan fallback synced to the same real-time state |
| `src/newstars-game/components/AuthModal.tsx` | Register / Sign In gate showing live API & LLM provider status |
| `src/newstars-game/components/ControlCenter.tsx` | Control Mode dashboard: 10-stage flow, voice input (Web Speech API), file uploads, meeting Q&A, sandboxed prototype iframe preview + theme/version switcher, real QA/security evidence logs, feedback loop, pause/resume/restart controls, and artifact downloads |
| `src/pages/AnimationGame.tsx` | Entry page mounted at `/game` unifying Play Mode, Control Mode, WebSocket sync, project switcher, room dock, CEO welcome HUD, and agent inspector |

*(Also updated `vite.config.ts` to proxy `/api` and `/ws` to `http://127.0.0.1:8000`.)*

---

## 4. The 10 Connected Rooms & 12 AI Employees

**Rooms:**
1. Reception & Welcome Zone
2. Idea Discovery Room
3. Research Laboratory
4. Strategy & Planning Room
5. Conference & Meeting Room
6. UI/UX Design Studio
7. Software Development Floor
8. Testing Laboratory
9. Product Presentation Room
10. Final Delivery Center

**AI Employees:**
- **Aria Voss** — CEO / Project Orchestrator
- **Marcus Chen** — Product Researcher
- **Elena Nair** — Business Analyst
- **Viktor Rao** — Technical Architect
- **Sora Kim** — UI/UX Designer
- **Leo Patel** — Frontend Developer
- **Nadia Okafor** — Backend Developer
- **Devon Brooks** — Database Engineer
- **Kira Sato** — AI Engineer
- **Omar Haddad** — QA Engineer
- **Hannah Lind** — Security Engineer
- **Tariq Silva** — DevOps Engineer

---

## 5. The 10-Stage Autonomous Workflow

1. **Idea Discovery** — CEO welcomes founder; accepts text, voice input, URL, and file uploads; extracts problem, solution, audience, and initial features.
2. **Research** — Agents move to Research Lab; probes reference URL (if provided) and generates market/competitor/feasibility/revenue/risks report.
3. **First Meeting** — Agents gather in Conference Room; conducts discovery Q&A, stores transcript & action items.
4. **Strategy & Planning** — Produces PRD, user stories, stack, API spec, DB schema, security architecture, and roadmap (approval gate).
5. **UI/UX Prototype** — Generates interactive versioned HTML5/CSS/JS prototype previewable in a sandboxed iframe with theme switching (`obsidian`, `aurora`, `amber`, `light`).
6. **Software Development** — Writes real multi-file project inside `backend/workspaces/<project_id>/` (`frontend/`, `backend/`, `database/`, `docs/`, `tests/`, `Dockerfile`) and commits a real Git checkpoint SHA.
7. **QA & Security Testing** — Executes real static checks (file structure, Python AST syntax, JSON validation, HTML5 viewport/title check, secret-leak & unsafe `eval`/`exec` scan, Git checkpoint verification) with evidence logs.
8. **Second User Meeting** — Presents built version in Presentation Room (*"Is this the product you imagined?"*).
9. **Continuous Improvement** — Feedback loop (`feedback → new version vN+1 → rebuild → re-test`) preserving prior versions, plus pause/resume/cancel/restart controls.
10. **Final Delivery** — Requires explicit human approval; generates real downloadable artifacts (Research Report, QA Report, PRD, Architecture, API Spec JSON, DB Schema SQL, Release Notes, User Manual, and verified `.zip` source bundle with SHA-256).

---

## 6. Key API Endpoints

- `GET /api/health`
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me`
- `GET /api/projects` · `POST /api/projects` · `GET /api/projects/{id}`
- `POST /api/projects/{id}/idea`
- `POST /api/projects/{id}/research/approve`
- `POST /api/projects/{id}/meetings/{meeting_id}/answers`
- `POST /api/projects/{id}/plan/approve`
- `POST /api/projects/{id}/prototype/update` · `GET /api/projects/{id}/prototype/{version}`
- `POST /api/projects/{id}/develop`
- `POST /api/projects/{id}/feedback`
- `POST /api/projects/{id}/deliver`
- `POST /api/projects/{id}/lifecycle` (`pause` | `resume` | `cancel` | `restart`)
- `POST /api/projects/{id}/uploads`
- `GET /api/projects/{id}/artifacts/{artifact_id}/download`
- `WS /ws/projects/{id}?token=<jwt>`

---

## 7. Verification Results

- **Backend End-to-End Acceptance Suite (`pytest backend/tests/test_end_to_end.py -v`):** **`1 passed`** (`4.85s`) — verified health, register, login/re-login persistence, `403` cross-user isolation, 12 agents + 10 stages, idea analysis, research approval, meeting Q&A, strategy plan, prototype v1/v2, isolated workspace generation + Git commit SHA, real static QA/security scan (`PASSED`), feedback iteration (`v2`), pause/resume, final delivery, and real `.zip` archive contents.
- **Frontend Lint (`npm run lint`):** **0 errors, 15 warnings** (zero new warnings across all new files).
- **Frontend Build (`tsc -b && vite build`):** **Passed in `2.01s`** (`AnimationGame` chunk: `64.17 kB` / `17.35 kB` gzip).
- **Live Server Checks:**
  - `http://127.0.0.1:8000/api/health` → `{"status":"ok","service":"NEWSTARS Autonomous AI Company","database":"sqlite","llm_provider":"local-engine"}`
  - `http://127.0.0.1:5173/api/health` → `{"status":"ok","service":"NEWSTARS Autonomous AI Company","database":"sqlite","llm_provider":"local-engine"}`

---

## 8. Environment Notes & Next Upgrades

- **LLM API Keys:** None are currently set in environment, so the orchestrator honestly reports `local-engine`. Add `GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, or `OLLAMA_BASE_URL` in `backend/.env` to switch all 12 agents to live LLM reasoning immediately.
- **Database / Cache / Sandbox:** Docker, PostgreSQL, and Redis are not installed locally, so local execution uses persistent **SQLite** + isolated filesystem workspaces with Git checkpoints. Use `backend/docker-compose.yml` for production PostgreSQL + Redis + container deployment.
- **3D Models & NavMesh:** Stylized procedural 3D characters with smooth direct movement are active (no external `.glb` skeletal assets were bundled in the repo).
- **Promoting to Main Site:** Once you approve `/game`, updating `App.tsx` to render `AnimationGame` at `/` (and preserving the current site under `/studio` if desired) is a single routing change.

### Running Locally
```powershell
# Terminal 1 — FastAPI Backend
python -m uvicorn app.main:app --app-dir A:\NewStars\backend --host 127.0.0.1 --port 8000

# Terminal 2 — Vite Frontend
npm run dev -- --host 127.0.0.1 --port 5173
```
Open **`http://127.0.0.1:5173/game`**.
