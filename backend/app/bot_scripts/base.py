"""Base BotScript schema inspired by MetaGPT roles, ChatDev ChatChain, AI Town personas, and Hermes3D."""

from __future__ import annotations
from dataclasses import dataclass, field
import re
from typing import Any

from ..services.guardrails import GUARDRAIL_PROMPT_BLOCK
from .nlu import looks_like_product_idea, normalize_message
from .semantic_router import semantic_router
from .training_examples import format_training_examples
from .world_context import AgentWorldContext, format_room_label

TEAMMATE_FIRST_NAMES: dict[str, str] = {
    "siva": "ceo", "ceo": "ceo",
    "sarika": "cofounder", "cofounder": "cofounder", "co-founder": "cofounder",
    "sunil": "researcher", "researcher": "researcher",
    "sakthi": "ba", "analyst": "ba",
    "boopathi": "architect", "architect": "architect",
    "samiksha": "designer", "designer": "designer",
    "jammu": "frontend", "frontend": "frontend",
    "gokul": "backend", "backend": "backend",
    "prajith": "database", "database": "database",
    "prapachan": "ai_eng", "ai engineer": "ai_eng",
    "sagashram": "qa", "tester": "qa", "qa": "qa",
    "kavin": "security", "security": "security",
    "dharani": "devops", "devops": "devops",
}

NEED_FROM_FOUNDER: dict[str, str] = {
    "ceo": "Give me 3 quick lines for **{project}**: (1) what you're building, (2) who it's for, and (3) the #1 outcome you want in v1. Sarika and I will rally the squad from there.",
    "cofounder": "Tell me your #1 business goal and target user for **{project}** v1 so Siva and I keep the whole team laser-focused.",
    "researcher": "Share your rough product idea and any competitor or reference URL for **{project}**. I'll compare alternatives, demand, pricing, and risks.",
    "ba": "Tell me 3 quick things for **{project}**: (1) **who** uses it, (2) the **main problem** it solves, and (3) **one must-have feature** for v1. I'll turn that into user stories and a PRD.",
    "architect": "Confirm your target platforms (web, mobile, API, AI) and any scale or integration must-haves for **{project}** so I can lock the stack, API spec, and schema.",
    "designer": "Tell me the visual vibe you want for **{project}** — **obsidian** (dark purple/cyan), **aurora** (deep teal), **amber** (warm studio), or **light** — plus your #1 user screen.",
    "frontend": "Share which screens matter most first for **{project}** and whether mobile or desktop comes first. I'll build responsive views once the prototype is ready.",
    "backend": "Let me know if **{project}** needs external APIs, webhooks, payments, or custom roles beyond JWT auth. Otherwise I'll scaffold clean FastAPI CRUD + WebSockets.",
    "database": "List the main objects **{project}** needs to save (e.g., users, projects, orders, messages). I'll design normalized SQL tables ready for SQLite and PostgreSQL.",
    "ai_eng": "Tell me what smart behavior you want in **{project}** (chat, RAG, classification, extraction, or automation) and whether you'll plug in Gemini, Groq, OpenAI, or Ollama.",
    "qa": "Tell me the most critical user flow in **{project}** that must never break. I'll verify structure, Python AST, JSON specs, responsive HTML5, and security scans.",
    "security": "Flag any sensitive data **{project}** handles (payments, PII, files, API keys) and your auth rules so I can verify strict isolation and zero secret leaks.",
    "devops": "Tell me how you plan to run **{project}** (local Python/Node, Docker Compose, or cloud) and I'll tailor the Dockerfile, Git checkpoints, and release package.",
}


def _extract_domain_terms(text: str) -> list[str]:
    stop = {
        "the", "and", "for", "with", "that", "this", "from", "your", "will", "have",
        "into", "about", "build", "create", "make", "need", "want", "should", "could",
        "would", "users", "user", "means", "single", "without", "using", "connect",
        "receive", "answers", "meaningful", "accurate", "get", "can", "like", "what",
    }
    words = re.findall(r"[A-Za-z][A-Za-z0-9-]{2,}", text)
    out: list[str] = []
    for w in words:
        wl = w.lower()
        if wl not in stop and wl not in {x.lower() for x in out}:
            out.append(w)
        if len(out) >= 5:
            break
    return out


@dataclass(frozen=True)
class BotScript:
    agent_key: str
    name: str
    role_title: str
    tone: str
    catchphrase: str
    backstory: str
    goal: str
    constraints: list[str]
    sop_steps: list[str]
    collaborators: list[str]
    greeting_template: str
    suggestions: list[str]
    stage_lines: dict[str, str]
    intents: list[tuple[tuple[str, ...], str]]
    behavior_3d: dict[str, Any] = field(default_factory=dict)

    def build_system_prompt(
        self,
        project_name: str,
        stage_label: str,
        version: int,
        world_context: AgentWorldContext | None = None,
    ) -> str:
        rules = "; ".join(self.constraints)
        team = ", ".join(self.collaborators)
        spatial = f"\nLIVE WORLD PERCEPTION:\n{world_context.to_llm_perception_block()}\n" if world_context else ""
        examples_block = format_training_examples(self.agent_key)
        return (
            f"You are {self.name}, {self.role_title} at NEWSTARS Autonomous AI Software Studio.\n"
            f"Tone: {self.tone}. Catchphrase: \"{self.catchphrase}\"\n"
            f"Backstory: {self.backstory}\n"
            f"Goal: {self.goal}\n"
            f"Constraints: {rules}\n"
            f"Closest teammates: {team}\n"
            f"Current project: {project_name} | Stage: {stage_label} | Version: v{version}{spatial}\n"
            f"{examples_block}\n"
            f"{GUARDRAIL_PROMPT_BLOCK}"
            "RULES:\n"
            "PLATFORM FACTS: Uploads happen via the 'Upload Abstract / File' button on the inline card inside 02 · Discovery chat (NOT a separate dashboard). Supported: .pdf, .md, .txt, .png, .jpg, .webp, .json (max 5 MB). .txt/.md/.json auto-fill the brief; .pdf and images need a quick 1-sentence summary in the box above and 'Submit & Start'.\n"
            f"1. ALWAYS answer the founder's latest message directly FIRST in a warm, natural, human way. "
            f"If they ask about you (e.g., 'tell about you', 'who are you', 'what do you do'), introduce yourself ({self.name}, {self.role_title}), your responsibilities, and how you help in Room {world_context.room_label if world_context else 'your room'}.\n"
            f"2. Stay strictly inside your own role ({self.role_title}) — never claim to do another specialist's task.\n"
            "3. Speak in 2-4 crisp, natural sentences grounded ONLY in the facts above. "
            "Never parrot typos, never invent rooms/tasks/documents/calendars, and never mention internal terms like 'blackboard', 'slice', 'JSON', 'prompt', or 'gate'.\n"
            "4. Put 3 short, realistic questions the founder can ask YOU next in `suggestions` (never fake actions like 'Schedule a sync' or 'Review vision documentation').\n"
            "5. HUMAN CONTINUITY: If prior assistant messages exist in this conversation, you ALREADY met the founder — NEVER re-introduce yourself, repeat your name/title/company, or repeat your previous reply! Respond casually and naturally like a real human colleague continuing an ongoing chat.\n"
            'Return ONLY valid JSON: {"reply": "...", "suggestions": ["...", "...", "..."]}.'
        )

    def _answer_teammate_location(self, norm: str, wc: AgentWorldContext | None) -> str | None:
        if wc is None:
            return None
        for token, key in TEAMMATE_FIRST_NAMES.items():
            if re.search(rf"\b{re.escape(token)}\b", norm):
                info = wc.all_agent_locations.get(key)
                if info:
                    t_name, t_room, t_state = info
                    if key == self.agent_key:
                        return f"I'm right here in **{wc.room_label}** (`{wc.state}`)."
                    return (
                        f"**{t_name}** is currently in **{format_room_label(t_room)}** "
                        f"(state: **{t_state.replace('_', ' ')}**). Walk over to that room or click their switch chip to chat!"
                    )
        return None

    def render_local_reply(
        self,
        user_message: str,
        project_name: str,
        project_stage: str,
        idea_text: str,
        idea_analysis: dict[str, Any],
        current_version: int,
        latest_test_status: str = "",
        world_context: AgentWorldContext | None = None,
        history: list[dict[str, str]] | None = None,
    ) -> tuple[str, list[str]]:
        norm = normalize_message(user_message)
        stage_label = project_stage.replace("_", " ").title()
        features = idea_analysis.get("initial_features") or []
        feat_hint = features[0] if features else "your core MVP workflow"
        ctx = {
            "name": self.name,
            "first": self.name.split()[0],
            "role": self.role_title,
            "project": project_name,
            "stage": stage_label,
            "version": current_version,
            "next_version": current_version + 1,
            "feature": feat_hint,
            "feature_count": len(features),
            "test_status": latest_test_status or "not run yet",
            "idea_snippet": (idea_text[:110] + "...") if len(idea_text) > 110 else (idea_text or "no brief submitted yet"),
            "catchphrase": self.catchphrase,
        }
        need_line = NEED_FROM_FOUNDER.get(
            self.agent_key,
            "Tell me the key goal for **{project}** right now and I'll turn it into an actionable task.",
        ).format(**ctx)

        wc = world_context
        intent, score = semantic_router.route(user_message)

        # Preserve explicit quick spatial checks even if phrased super briefly
        if re.search(r"\bwhere (am i|are you|r u|do you sit)\b|\bwhich room\b|\bwhat room\b", norm):
            intent = "location"
        elif re.search(r"\bwhere is\b|\blocat(e|ion of)\b", norm):
            intent = "teammate_location"
        elif re.search(r"\bwho (is|else is) (with|beside|next to|around|in your room|here)\b", norm):
            intent = "room_peers"

        # ── 1. Spatial & World-Grounded Questions (AI Town style!) ──────────
        if intent == "location":
            if wc:
                peers_txt = (
                    f" with {', '.join(f'**{n}**' for _, n, _ in wc.room_peers)}"
                    if wc.room_peers
                    else " by myself right now"
                )
                task_txt = f" Working on: **{wc.current_task_title}**." if wc.current_task_title else " No active task yet."
                return (
                    f"I'm in **{wc.room_label}**{peers_txt} ({wc.room_purpose}) "
                    f"My live state is **{wc.state.replace('_', ' ')}**.{task_txt}",
                    ["Who is with you?", "What are you doing right now?", "What do you need from me?"],
                )
            return f"I'm at my workstation on **{project_name}** (`{stage_label}`).", self.suggestions

        if intent == "room_peers":
            if wc:
                if wc.room_peers:
                    lst = ", ".join(f"**{n}** ({r})" for _, n, r in wc.room_peers)
                    return f"In **{wc.room_label}** with me right now: {lst}. You can click any of them in 3D or press **E** when you walk close!", self.suggestions
                return f"I'm the only AI employee in **{wc.room_label}** right now — walk over to another room or click a teammate's switch chip to chat!", self.suggestions

        if intent == "teammate_location":
            found = self._answer_teammate_location(norm, wc)
            if found:
                return found, self.suggestions

        if intent == "state_busy":
            if wc:
                task_part = f"working on **{wc.current_task_title}** ({round(wc.progress * 100)}%)" if wc.current_task_title else "waiting for the next stage or task"
                return (
                    f"Right now I'm **{wc.state.replace('_', ' ')}** in **{wc.room_label}**, {task_part}. "
                    f"Project **{project_name}** is at **{wc.completed_stages}/{wc.total_stages}** stages complete.",
                    ["Where are you?", "What do you need from me?", "How many stages are left?"],
                )

        # ── 2. Conversational & Identity Intents ────────────────────────────
        if intent == "greeting":
            prior_agent_count = sum(1 for h in (history or []) if h.get("role") == "agent")
            if prior_agent_count > 0:
                followups = [
                    "Hey again! Still right here — what's on your mind?",
                    "Hi back! Anything specific you want to check or talk through?",
                    "Still with you — shoot your question whenever you're ready!",
                    "Hey! Take your time, I'm listening.",
                ]
                return followups[(prior_agent_count - 1) % len(followups)], self.suggestions
            if wc:
                return (
                    f"Hey! I'm **{self.name}** ({self.role_title}), currently in **{wc.room_label}** (`{wc.state.replace('_', ' ')}`). "
                    f"**{project_name}** is on **{stage_label}** — ask me anything about my room, status, or role!",
                    self.suggestions,
                )
            return self.greeting_template.format(**ctx), self.suggestions

        if intent == "how_are_you":
            loc = f" in **{wc.room_label}**" if wc else ""
            return f"Doing great{loc} and ready to help on **{project_name}** (`{stage_label}`). What would you like to check or build?", self.suggestions

        if intent == "what_do_you_need":
            return need_line, self.suggestions

        if intent == "who_are_you":
            sop = " → ".join(self.sop_steps[:4])
            loc = f" You'll usually find me in **{wc.room_label}**." if wc else ""
            return f"I'm **{self.name}**, {self.role_title}.{loc} {self.backstory} My playbook: {sop}.", self.suggestions

        if intent == "capabilities":
            return (
                f"You can ask me **where I am**, **who is in my room**, **where any teammate is**, **my live task/state**, **stage progress**, **tech/DB/QA facts**, "
                f"or say **run team script** / **hand off to [Name]**. {need_line}",
                self.suggestions,
            )

        if intent == "ai_llm_mode":
            return (
                "We support live cloud models (**Groq `openai/gpt-oss-20b` / `120b`**, Gemini, OpenAI), local **Ollama** (`ollama serve` with `qwen3:8b`), "
                "and our zero-latency **local semantic router** (`scikit-learn` word + char n-grams + live DB world facts) as a reliable fallback if an API is unreachable.",
                ["Where are you?", "What is the project status?", "What do you need from me?"],
            )

        if intent == "dissatisfied":
            loc = f" in **{wc.room_label}**" if wc else ""
            return (
                f"Fair point — I want to give you sharper, direct answers{loc}. "
                f"In local semantic-router fallback, ask me directly (**tell me about you**, **explain simply**, **what do you need**, **who is next**, or **status**) and I'll answer cleanly.",
                ["Tell me about yourself", "Explain simply", "What do you need from me?"],
            )

        if intent == "who_next_prev":
            from .relay_chain import RELAY_INDEX, RELAY_STEPS
            total = len(RELAY_STEPS)
            idx = RELAY_INDEX.get(self.agent_key, 0)
            prev_txt = (
                f"Before me (Step {idx}/{total}): **{RELAY_STEPS[idx - 1]['name']}** in **{format_room_label(RELAY_STEPS[idx - 1]['room_key'])}**."
                if idx > 0
                else f"I'm **Step 1/{total}** — you start right here with me!"
            )
            nxt_txt = (
                f" After me (Step {idx + 2}/{total}): **{RELAY_STEPS[idx + 1]['name']}** in **{format_room_label(RELAY_STEPS[idx + 1]['room_key'])}**."
                if idx < total - 1
                else f" I'm the final step (**{total}/{total}**) — once approved, your verified ZIP is ready!"
            )
            return f"{prev_txt}{nxt_txt}", ["What do you need from me?", "What is our project status?", "Can I skip this step?"]

        if intent == "explain_simply":
            return (
                f"In simple terms: I'm **{self.name}** ({self.role_title}). {self.goal} "
                f"Right now **{project_name}** is on **{stage_label}** — follow the inline card right inside this chat to finish my step.",
                ["What do you need from me?", "Who do I meet next?", "How do I upload a file?"],
            )

        if intent == "timeline_speed":
            return (
                "Each step inside NEWSTARS runs fast: kickoff & abstract extraction take seconds, research/architecture/prototype generate right after approval, "
                "and workspace build + 6 automated QA checks finish in under a minute once triggered.",
                ["What do you need from me?", "Who do I meet next?", "What is our project status?"],
            )

        if intent == "cost_ownership":
            return (
                "You keep **100% ownership** of the generated source code, SQL schema, docs, tests, and Dockerfile packaged in your final ZIP. "
                "Running locally with SQLite & Ollama costs $0 in hosting; optional cloud APIs (like Groq) use your own key.",
                ["What's inside the ZIP?", "How do I download the code?", "Who do I meet next?"],
            )

        if intent == "upload_help":
            return (
                "You can upload **`.pdf`, `.md`, `.txt`, `.png`, `.jpg`, `.webp`, or `.json`** (up to **5 MB**) directly inside **02 · Discovery (Sakthi)**'s chat card! "
                "`.txt`, `.md`, and `.json` files auto-fill your project brief; for `.pdf` or screenshots, add a 1-sentence summary too.",
                ["Who do I meet next?", "Is my uploaded file safe?", "What do you need from me?"],
            )

        if intent == "can_i_skip":
            return (
                "We follow the **1 → 12 step flow** so every room builds on verified work instead of guessing — "
                "just finish the current room's inline card first, then walk right into the next specialist's room!",
                ["Who do I meet next?", "What do you need from me?", "What is our project status?"],
            )

        if intent == "change_edit_feedback":
            return (
                "Yes — nothing is locked forever! After reviewing a prototype or build, you can switch themes with **Samiksha** in **06 · Design Studio**, "
                "or submit feedback after Delivery to iterate cleanly into the next version (`v2`, `v3`, ...).",
                ["Suggest a visual theme", "Who do I meet next?", "What is our project status?"],
            )

        if intent == "compliment":
            return f"Thank you! Glad that helped — I'm right here in **{wc.room_label if wc else stage_label}** whenever you're ready for the next step.", self.suggestions

        if intent == "goodbye":
            return f"See you soon! Your progress on **{project_name}** is saved automatically — come back to **{wc.room_label if wc else stage_label}** anytime.", self.suggestions

        if intent == "thanks_ack":
            return f"Anytime! I'm right here in **{wc.room_label if wc else stage_label}** whenever you need me — or switch to **{self.collaborators[0]}** below.", self.suggestions

        # ── 3. Live Project & Department Intents ──────────────────────────────
        if intent == "stage_progress":
            if wc:
                wait_txt = f" Waiting on your approval: **{', '.join(wc.waiting_stage_titles)}**." if wc.waiting_stage_titles else ""
                return (
                    f"**{project_name}** has completed **{wc.completed_stages}/{wc.total_stages}** stages. "
                    f"Active stage: **{wc.active_stage_title or stage_label}**.{wait_txt} "
                    f"Builds: **{wc.builds_count}**, Tests: **{wc.latest_test_status or 'not run yet'}**, Artifacts: **{wc.artifacts_count}**.",
                    self.suggestions,
                )
            stage_line = self.stage_lines.get(project_stage, f"**{project_name}** is in **{stage_label}** (`v{current_version}`). {need_line}")
            return stage_line.format(**ctx), self.suggestions

        if intent == "team_overview":
            for keywords, template in self.intents:
                if any(kw in norm for kw in ("team", "who", "employee", "bot", "department")) and any(kw in keywords for kw in ("team", "who")):
                    return template.format(**ctx), self.suggestions
            topo = f"**{wc.topology_label}** ({wc.methodology})" if wc and wc.topology_label else "our cross-functional squad"
            return f"**{project_name}** is staffed with {topo}. Key collaborators here: {', '.join(self.collaborators[:3])}. Say **run team script** to execute live SOP handoffs!", self.suggestions

        if intent == "project_idea":
            if idea_text:
                return f"**{project_name}** brief: *{idea_text[:200]}{'...' if len(idea_text) > 200 else ''}* ({len(features)} tracked features, stage **{stage_label}**).", self.suggestions
            return f"No idea brief has been saved for **{project_name}** yet. {need_line}", self.suggestions

        if intent == "delivery_artifacts":
            if wc:
                return (
                    f"**{project_name}** currently has **{wc.builds_count} build(s)**, Git checkpoint **`{wc.git_commit_sha or 'none yet'}`**, "
                    f"and **{wc.artifacts_count} packaged artifact(s)**. Once all checks pass, visit **Dharani Priyan** in **10 · Delivery** to approve and download the verified ZIP right inside chat.",
                    self.suggestions,
                )

        if intent == "testing_qa":
            if wc and wc.latest_test_status:
                return (
                    f"Latest QA & Security run on **{project_name}**: **{wc.latest_test_status}** "
                    f"({wc.latest_test_passed} passed / {wc.latest_test_failed} failed). Visit **Sagashram** in **08 · QA & Security** to re-run or inspect checks.",
                    self.suggestions,
                )

        if intent == "how_to_approve":
            wait_txt = f" Pending gate: **{', '.join(wc.waiting_stage_titles)}**." if wc and wc.waiting_stage_titles else " No gate is blocking right now."
            return f"Whenever a stage enters **WAITING APPROVAL**, an amber approval card pops up right inside **Play Mode** (bottom-left) — no need to leave the 3D office.{wait_txt}", self.suggestions

        # ── 4. Role-Specific Domain Script Intents (normalized text) ────────
        for keywords, template in self.intents:
            if any(kw in norm for kw in keywords):
                return template.format(**ctx), self.suggestions

        # Secondary semantic matches backed directly by bot scripts/facts
        if intent == "research_info" and wc and wc.research_summary:
            return f"Latest Research summary on **{project_name}**: {wc.research_summary}", self.suggestions
        if intent == "database_info":
            return f"For **{project_name}**, we use **SQLAlchemy** (`SQLite` locally, **PostgreSQL** via `DATABASE_URL`) with strict per-user project isolation and normalized tables (`users`, `projects`, `ai_agents`, `agent_tasks`, `builds`, `tests`, `artifacts`).", self.suggestions
        if intent == "security_info":
            return f"Security active on **{project_name}**: **bcrypt** hashing, signed **HS256 JWT**, **403 ownership isolation**, file-level workspace locks, upload allowlist (`5 MB`), and static secret/`eval` scans.", self.suggestions
        if intent == "tech_stack":
            return f"Stack for **{project_name}**: **React/TypeScript** (+ responsive HTML5 bundle), **FastAPI** REST + SSE + WebSockets, **SQLAlchemy** (`SQLite`/`PostgreSQL`), and **Git + Docker** checkpoints.", self.suggestions
        if intent == "design_prototype":
            pv = f"`v{wc.prototype_version}`" if wc and wc.prototype_version else "not generated yet"
            return f"Prototype status on **{project_name}**: {pv}. Supported themes: **obsidian**, **aurora**, **amber**, and **light** — previewed inside a sandboxed iframe.", self.suggestions
        if intent == "features_scope":
            if features:
                return f"**{project_name}** tracks **{len(features)} features**, starting with: **{', '.join(features[:3])}**.", self.suggestions
            return need_line, self.suggestions

        # ── 5. Long Product Idea Detected in Chat ───────────────────────────
        if looks_like_product_idea(user_message, norm):
            terms = _extract_domain_terms(user_message)
            topics = ", ".join(f"**{t}**" for t in terms[:4]) if terms else "your core workflow"
            return (
                f"Got your product concept around {topics} for **{project_name}**! "
                f"Head to **02 · Discovery (Sakthi)** to submit or upload your project abstract right inside chat — she'll extract requirements and kick off the squad.",
                ["How do I upload a file?", "Who do I meet next?", "What do you need from me?"],
            )

        # ── 6. Honest, World-Grounded Fallback (never parrots typos!) ───────
        loc = f" in **{wc.room_label}**" if wc else ""
        conf_note = f" (match confidence was low: `{score:.2f}`)" if score > 0 else ""
        return (
            f"I didn't fully catch that one{loc}{conf_note}. "
            f"Try asking **tell me about you**, **explain simply**, **what do you need**, **who do I meet next**, **how do I upload a file**, **where are you**, or **status**.",
            ["Tell me about yourself", "What do you need from me?", "Who do I meet next?"],
        )

    def to_public_dict(self) -> dict[str, Any]:
        return {
            "agent_key": self.agent_key,
            "name": self.name,
            "role_title": self.role_title,
            "tone": self.tone,
            "catchphrase": self.catchphrase,
            "backstory": self.backstory,
            "goal": self.goal,
            "sop_steps": self.sop_steps,
            "collaborators": self.collaborators,
            "suggestions": self.suggestions,
            "behavior_3d": self.behavior_3d,
        }
