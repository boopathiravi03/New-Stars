# NEWSTARS — Standard Operating Procedure (`procedure.md`)

**Platform:** NEWSTARS Autonomous AI Software Studio  
**Frontend URL:** `http://127.0.0.1:5173/game`  
**Backend API:** `http://127.0.0.1:8000` (API docs: `http://127.0.0.1:8000/docs`)  
**Last Updated:** 2026-12-28

---

## 1. Prerequisites & Quick Launch

1. **LLM Provider Configuration (optional; 1 key powers all 12 bots):**
   - Configure `A:\NewStars\backend\.env` (ignored by `.gitignore` along with `backend/.jwt_secret`).
   - Current Groq defaults (active models):
     - Fast tier (12-bot chat): `openai/gpt-oss-20b`
     - Strong tier (analysis, research, PRD, architecture, security): `openai/gpt-oss-120b`
   - Automatic provider priority: `Gemini → Groq → OpenAI → Ollama (auto-detected on 127.0.0.1:11434) → Local Hybrid Semantic Router`.
2. **Start Both Servers:**
   ```powershell
   # Terminal 1 — FastAPI Backend
   python -m uvicorn app.main:app --app-dir A:\NewStars\backend --host 127.0.0.1 --port 8000

   # Terminal 2 — Vite Frontend
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
3. **Open:** `http://127.0.0.1:5173/game`, register or sign in, and create a new project.

---

## 2. End-to-End User Flow Diagram

```mermaid
flowchart LR
    A["Sign In & Create Project"] --> B["01 Reception & CEO Cabin\nSiva (CEO) & Sarika (Co-Founder)"]
    B --> C["02 Discovery\nSakthi (BA)\nSubmit Idea / URL / File"]
    C --> D["03 Research Lab\nSunil Kumar & Prapachan"]
    D --> E{"Approve Research\n(Inline or Control Mode)"}
    E --> F["05 Conference\nCore Squad Meeting"]
    F --> G["04 Strategy\nBoopathi & Prajith"]
    G --> H{"Approve Plan"}
    H --> I["06 Design Studio\nSamiksha\nPrototype v1+"]
    I --> J{"Approve Prototype"}
    J --> K["07 Dev Floor\nJammu & Gokul Kannan\nWorkspace + Git SHA"]
    K --> L["08 QA & Security\nSagashram & Kavin Kumar\n6 Checks + Auto-Repair"]
    L --> M["09 Presentation\nReview Demo & Metrics"]
    M -->|Feedback / Bug| K
    M -->|Approve Release| N["10 Delivery\nDharani Priyan\nDownload Verified ZIP"]
```

---

## 3. Who You Meet First, Next & Why (Exact Order)

| Order | Employee | Role | Room | Purpose & Output |
| :--- | :--- | :--- | :--- | :--- |
| **1st** | **Siva** | CEO / Project Orchestrator | `01 · Reception & CEO Cabin` | Welcomes you inside the CEO Cabin, captures vision, selects the tailored SDLC team topology, chairs meetings, and gates founder approvals. |
| **2nd** | **Sarika** | Co-Founder | `01 · Reception & CEO Cabin` | Partners right beside Siva in the CEO Cabin to sharpen v1 focus, priorities, and milestone alignment before Discovery. |
| **3rd** | **Sakthi** | Business Analyst | `02 · Discovery` | Converts your rough idea (text, voice, URL, or upload) into problem statement, personas, requirements, user stories, and MVP scope. |
| **4th** | **Sunil Kumar** | Product Researcher | `03 · Research Lab` | Analyzes market demand, competitors, pricing/revenue opportunities, risks, and probes reference URLs. *(Approval Gate 1)* |
| **5th** | **Prapachan** | AI Engineer | `03 · Research Lab` | Assesses AI/LLM feasibility and designs intelligent automation/RAG flows for AI-enabled products. |
| **Meeting** | **Matched Squad Leads** | Discovery Workshop | `05 · Conference` | Condition-selected team leads gather to confirm platform, scope, style, and constraint answers before planning. |
| **6th** | **Boopathi** | Technical Architect | `04 · Strategy` | Produces system architecture, tech stack, OpenAPI 3.1 contract, security architecture, and milestone roadmap. *(Approval Gate 2)* |
| **7th** | **Prajith** | Database Engineer | `04 · Strategy` → `07 · Dev Floor` | Designs normalized relational SQL tables (`database/schema.sql`) portable across SQLite and PostgreSQL. |
| **8th** | **Samiksha** | UI/UX Designer | `06 · Design Studio` | Creates interactive HTML5 prototypes (`v1`, `v2`, …) with theme options: `obsidian`, `aurora`, `amber`, `light`. *(Approval Gate 3)* |
| **9th** | **Jammu** | Frontend Developer | `07 · Dev Floor` | Builds responsive UI screens (`frontend/index.html`) aligned with Samiksha's approved prototype and theme. |
| **10th** | **Gokul Kannan** | Backend Developer | `07 · Dev Floor` | Implements FastAPI endpoints, JWT auth, business logic, and real-time events (`backend/main.py`). |
| **11th** | **Sagashram** | QA Engineer | `08 · QA & Security` | Runs 6 parallel static checks (Structure, Python AST, JSON, Responsive HTML5, Security Scan, Git Checkpoint) with up to `2` deterministic auto-repair retries. |
| **12th** | **Kavin Kumar** | Security Engineer | `08 · QA & Security` | Audits secret leakage (`sk-`, `AKIA`, `AIza`), unsafe `eval`/`exec`, upload rules (`5 MB`, allowlist), and per-user `403` isolation. |
| **Review** | **Siva, Sarika & Team** | Product Demo & Feedback | `09 · Presentation` | Inspects the built version & metrics. Submit changes/bugs to iterate to `vN+1`, or sign off for final delivery. *(Approval Gate 4)* |
| **13th** | **Dharani Priyan** | DevOps Engineer | `10 · Delivery` | Manages Git checkpoints, `Dockerfile`, docs, and packages the verified `.zip` source bundle with SHA-256 checksums. |

---

## 4. Controls, Corner Eye Button & Keyboard Shortcut Report

> The 3D simulation keeps the screen minimal — keyboard shortcuts are intentionally **hidden from the UI** and recorded below. A single circular **Eye button** sits in the top-right corner (shifts left automatically when a chat drawer is open).

### Corner Eye Button Cycle
| Click | Active View | Eye Color Indicator | Camera Behavior |
| :--- | :--- | :--- | :--- |
| **Default** | **Overview** | Dark glass (white icon) | Studio orbit camera (`dist: 1.5–46m`, default `14.5m`). |
| **1st Click** | **Close-Up** | Purple → Cyan glow | Tight over-the-shoulder view (`dist: 0.9–4.8m`, default `1.55m`) at desk & eye level. |
| **2nd Click** | **First-Person** | Emerald → Cyan glow | Eye-level inside the simulation (`y = 1.48m`); player avatar & badge hidden; scroll wheel leans closer (`FOV 68 → 32`). |
| **3rd Click** | **Normal Overview** | Dark glass (white icon) | Returns smoothly to default `Overview` angle, zoom, and eye pitch. |

### Assigned Keyboard & Mouse Shortcuts Report
| Input / Key | Action | Scope |
| :--- | :--- | :--- |
| `W` `A` `S` `D` or Arrow Keys | Walk / move inside the 3D office (walls enforce sliding collision) | Play Mode |
| `E` | Talk directly to the nearest AI specialist | Play Mode |
| `F` | Sit down / stand up in Conference Hall or Presentation Room | Play Mode |
| `G` | Put empty coffee cup or paper waste into the nearest hall's dual recycling dustbin | Play Mode |
| **`V`** | Cycle camera view (`Overview → Close-Up → First-Person → Normal Overview`) | Play Mode (3D) |
| **`1`** | Jump directly to **Overview** camera | Play Mode (3D) |
| **`2`** | Jump directly to **Close-Up** camera | Play Mode (3D) |
| **`3`** | Jump directly to **First-Person** camera | Play Mode (3D) |
| **`R`** | Reset camera to **Normal Position** (`Overview`, `yaw=0`, `pitch=0.58`, `dist=14.5m`) & normal mouse | Play Mode (3D) |
| **`C`** | Toggle **Mouse-Look (camera drag/lock)** ↔ **Normal Cursor** while in `Close-Up` or `First-Person` | Play Mode (3D) |
| **`Esc`** | Release **Mouse-Look** back to **Normal Cursor** (press `C` again to resume mouse-look) | Play Mode (3D) |
| Mouse Move / Drag | Automatically engages free mouse-look in `Close-Up` / `First-Person` (or drag to orbit in `Overview` / when cursor is unlocked) | Play Mode (3D) |
| Mouse Scroll Wheel | Zoom in/out (`Overview`: `1.5–46m`, `Close-Up`: `0.9–4.8m`, `First-Person`: lean `FOV 68 → 32`) | Play Mode (3D) |
| `Enter` | Send chat message to the active bot | Chat Drawer |
| `Shift + Enter` | Insert newline (input auto-expands up to `160px`) | Chat Drawer |

### Play Mode Workflow Features
- **Read-Only `Flow 01–10` Progress Bar:** Bottom bar is intentionally **read-only** (no clicking/jumping) and displays sequential room status + completed stage count (`X/10 done`).
- **Strict Step-Wise Redirects:** Walking into a later room before completing earlier steps causes that bot to redirect you back to the missing specialist and hide out-of-order widgets.
- **Inline Generative UI Widgets:** Upload project abstracts (`.pdf`, `.md`, `.txt`, `.png`, `.jpg`, `.webp`, `.json`, max `5 MB`), approve research/plan/security, answer discovery Q&A, pick prototype themes, trigger builds/QA, and download final ZIPs right inside the active specialist's chat.
- **Realistic Workstations & Displays:** Every specialist desk features dual angled `27"` monitors with procedural `CanvasTexture` UIs, tempered-glass PC towers with spinning RGB fans, mechanical keyboards, ergonomic chairs, accessories, and wall-mounted OLED command dashboards.
- **Human-Like Multi-Turn Chat:** Powered by Groq (`openai/gpt-oss-20b` / `120b`) with real alternating message history, anti-repeat guards, role boundaries, and 33 local semantic intents.
- **2D Map Toggle:** Switch between `3D World` and `2D Map` in the top-right header anytime.

### Control Mode (Command Dashboard)
- **10-Stage Flow:** Submit ideas, approve gates, answer meetings, trigger builds, send feedback (`feature` / `change` / `bug`), and approve delivery.
- **Overview:** View live **DORA 5 & Flow Framework Telemetry** (Flow Efficiency %, Cycle Time, WIP Load & alerts, Flow Distribution, Build Frequency, CFR %, Rework Rate %, Auto-Repairs, LLM Router counts) and **Structured Blackboard Handoffs**.
- **Agents:** Inspect the active **Dynamic SDLC Team Topology**, core vs. on-call specialists, `lead → reviewer` SOP pipeline, **Re-Assemble Squad**, **Execute Real-Time SDLC Script**, and direct **Talk** buttons.
- **Prototype:** Preview and switch between versioned sandboxed HTML5 prototypes (`v1`, `v2`, …) or open fullscreen.
- **QA & Builds:** Inspect real pass/fail check evidence logs and Git commit SHAs.
- **Delivery:** Download verified artifacts individually or as the complete `.zip` bundle.
- **Lifecycle:** Use **Pause / Resume / Restart** in the top header as needed.

---

## 5. Dynamic SDLC Team Topologies (Condition-Based Staffing)

On project creation and idea submission, `team_engine.py` classifies the condition and staffs the matching squad automatically:

| Topology ID | Squad Label | Typical Condition | Methodology |
| :--- | :--- | :--- | :--- |
| `ai_platform` | AI / ML Complex-Subsystem Squad | AI, LLM, RAG, chatbot, agent, vision | Dual-Track Agile + Evaluation-Driven AI SDLC + DevSecOps |
| `mobile_app` | Mobile-First Feature Squad | Android, iOS, Flutter, React Native, offline | Agile Scrum + Mobile CD + Shift-Left Device QA |
| `api_platform` | API-First Platform-as-a-Product Squad | API, SDK, webhook, microservice, gateway | Contract-First Engineering + DevSecOps |
| `ecommerce_marketplace` | Commerce & Conversion Squad | Shop, store, cart, checkout, payments, orders | Stream-Aligned Scrum + Shift-Left Security |
| `saas_platform` | Full-Stack SaaS Stream-Aligned Squad | SaaS, B2B, CRM, dashboard, analytics, portal | Shape Up Bet + Dual-Track Agile + DevSecOps |
| `web_mvp` | Lean Agile Web MVP Squad | General early-stage web app | Lean Dual-Track Agile (small autonomous bet team) |

Every SOP handoff enforces **independent review (`lead != reviewer`)** and writes a structured **`HandoffPacket`** to the project Blackboard.

---

## 6. Efficiency, Safety & Quality Rules

- **Parallel DAG Execution:** Idea analysis runs concurrently with reference URL probing; all 6 static QA/security checks execute in parallel via `ThreadPoolExecutor`.
- **Route-by-Change-Size:** Small feedback (`bug`, `fix`, `copy`, `style`, `defect`) takes `route="fast_track"` (`Dev → QA → Demo`), bypassing Discovery/Research.
- **Deterministic QA Auto-Repair:** Failed checks trigger up to `2` bounded rebuild-and-retest retries before escalating to the founder.
- **File-Level Ownership Locks:** Isolated per-project `threading.Lock` enforces ownership (`frontend/` → Frontend, `backend/` → Backend, `database/` → Database, `tests/` → QA, `docs/PRD` → BA, `docs/ARCHITECTURE` & `docs/API_SPEC` → Architect, `Dockerfile` & `README.md` → DevOps).
- **LLM Resilience:** Prefix-anchored system prompts, tiered model routing (`fast` vs `strong`), retry backoff, and a `3`-failure / `30s` circuit breaker falling back cleanly to the local hybrid semantic router.
- **Security Controls:** `bcrypt` password hashing, HS256 JWT auth, `403` cross-user project isolation, path-traversal guards on workspace/downloads, `5 MB` upload cap + extension allowlist, and `.gitignore` protection on `.env` / `.jwt_secret`.

---

## 7. Deliverables Produced in Stage 10

Each completed project generates real files on disk inside `backend/artifacts/<project_id>/` with SHA-256 checksums:
- `*-research-vN.md` — Market & Feasibility Research Report
- `*-test-report-vN.md` — QA & Security Evidence Report
- `*-PRD.md` — Product Requirements Document
- `*-ARCHITECTURE.md` — System Architecture Specification
- `*-API_SPEC.json` — OpenAPI 3.1 Specification
- `*-schema.sql` — Relational Database Schema
- `*-RELEASE_NOTES.md` — Release Notes & Feedback Changelog
- `*-user-manual-vN.md` — User Manual & Installation Guide
- `*-source-vN.zip` — Complete Verified Source Bundle (`frontend/`, `backend/`, `database/`, `docs/`, `tests/`, `Dockerfile`, `README.md`)

---

## 8. Useful Verification & CLI Commands

```powershell
# Preview or run the condition-aware SDLC team script directly
python backend/scripts/execute_team_approach.py --dry-run --name "ShopFlow" --idea "Multi-vendor ecommerce marketplace with checkout and payments" --platforms web,saas

# Run full backend acceptance & efficiency/flow regression tests
pytest backend/tests/ -v

# Lint and build the frontend
npm run lint
npm run build
```

### Troubleshooting
- **Bots respond in `Local Mode` instead of Groq:** Check `A:\NewStars\backend\.env` has `GROQ_API_KEY=...` and restart Uvicorn.
- **Want offline local LLM with no API key:** Start `ollama serve` in a terminal; the backend auto-detects installed local models (e.g., `qwen3:8b`).
- **Stuck against a room wall in 3D:** Use `WASD`/Arrows toward the open front (`3.8m`) or side (`2.6m`) doorway, or press **`R`** / click the corner Eye button to return to Overview and see the doorway clearly.
- **3D view unavailable on a device:** Click **`2D Map`** in the top-right header to use the synchronized SVG floorplan fallback.
