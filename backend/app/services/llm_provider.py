"""Multi-provider LLM abstraction with honest local fallback.

Priority when invoked:
1. Gemini (GEMINI_API_KEY)
2. Groq (GROQ_API_KEY)
3. OpenAI-compatible endpoint (OPENAI_API_KEY)
4. Ollama local server (OLLAMA_BASE_URL)
5. Deterministic local synthesis engine (clearly tagged as 'local-engine')
"""

from __future__ import annotations
import asyncio
from collections.abc import AsyncIterator
import json
import re
import time
from typing import Any
import httpx
from ..config import settings
from ..bot_scripts import get_bot_script
from .telemetry import estimate_tokens, telemetry

# Static prefix anchored at the front of every system prompt so providers with
# prefix / KV prompt caching avoid recomputing studio SOP rules across all 12 bots.
STATIC_STUDIO_PREFIX = (
    "NEWSTARS Autonomous AI Software Studio — Standard Operating Procedure:\n"
    "- Follow Team Topologies, Dual-Track Agile (DoR/DoD), Shift-Left DevSecOps.\n"
    "- Communicate via structured Blackboard handoffs with independent reviewer != author.\n"
    "- Never fabricate test results, stats, URLs, or secrets; stay concise and honest.\n"
)


def _extract_keywords(text: str, limit: int = 8) -> list[str]:
    stop = {
        "the", "and", "for", "with", "that", "this", "from", "your", "will",
        "have", "into", "about", "build", "create", "make", "app", "application",
        "platform", "system", "users", "user", "using", "want", "need", "like",
        "where", "when", "what", "which", "their", "them", "they", "would",
        "should", "could", "also", "more", "some", "very", "just", "over",
    }
    words = re.findall(r"[a-zA-Z]{4,}", text.lower())
    seen: list[str] = []
    for w in words:
        if w not in stop and w not in seen:
            seen.append(w)
        if len(seen) >= limit:
            break
    return seen or ["product", "workflow", "automation", "analytics"]


def _title_from_idea(idea: str, fallback: str) -> str:
    clean = re.sub(r"[^a-zA-Z0-9\s]", " ", idea).strip()
    words = [w for w in clean.split() if len(w) > 2][:4]
    if not words:
        return fallback
    return " ".join(w.capitalize() for w in words)


class LLMProvider:
    def __init__(self) -> None:
        self._failure_count = 0
        self._circuit_open_until = 0.0
        self._max_failures = 3
        self._cooldown_seconds = 30.0
        self._routing_stats: dict[str, int] = {"fast": 0, "strong": 0, "local_fallback": 0, "retries": 0}
        self._ollama_cache: tuple[float, str, str] = (0.0, "", "")  # (expires_at, base_url, model)

    def _auto_detect_ollama(self) -> tuple[str, str]:
        """Fast cached probe (0.4s timeout, 30s TTL) to auto-use local Ollama (e.g. qwen3:8b) when running."""
        now = time.monotonic()
        expires, cached_url, cached_model = self._ollama_cache
        if now < expires:
            return cached_url, cached_model
        url = settings.ollama_base_url.strip() or "http://127.0.0.1:11434"
        try:
            resp = httpx.get(f"{url.rstrip('/')}/api/tags", timeout=0.4)
            if resp.status_code == 200:
                models = [m.get("name", "") for m in resp.json().get("models", []) if m.get("name")]
                if models:
                    picked = settings.ollama_model if settings.ollama_model in models else models[0]
                    self._ollama_cache = (now + 30.0, url.rstrip("/"), picked)
                    return url.rstrip("/"), picked
        except Exception:
            pass
        self._ollama_cache = (now + 30.0, "", "")
        return "", ""

    def active_provider(self) -> str:
        configured = settings.active_llm_provider
        if configured != "local-engine":
            return configured
        url, _ = self._auto_detect_ollama()
        return "ollama" if url else "local-engine"

    def circuit_open(self) -> bool:
        return time.monotonic() < self._circuit_open_until

    def routing_telemetry(self) -> dict[str, Any]:
        return {
            **self._routing_stats,
            "circuit_open": self.circuit_open(),
            "consecutive_failures": self._failure_count,
            "active_provider": self.active_provider(),
        }

    def _select_model(self, provider: str, tier: str) -> str:
        if provider == "gemini":
            return settings.gemini_strong_model if tier == "strong" else settings.gemini_fast_model
        if provider == "groq":
            return settings.groq_strong_model if tier == "strong" else settings.groq_fast_model
        if provider == "openai":
            return settings.openai_strong_model if tier == "strong" else settings.openai_model
        if provider == "ollama":
            _, detected_model = self._auto_detect_ollama()
            return detected_model or settings.ollama_model
        return settings.ollama_model

    async def complete_json(
        self,
        system_prompt: str,
        user_prompt: str,
        fallback_factory,
        tier: str = "fast",
        max_retries: int = 1,
        chat_messages: list[dict[str, str]] | None = None,
        agent_key: str = "studio",
    ) -> tuple[dict[str, Any], str]:
        provider = self.active_provider()
        if provider != "local-engine" and not self.circuit_open():
            anchored_sys = f"{STATIC_STUDIO_PREFIX}\n{system_prompt}"
            est_in = estimate_tokens(anchored_sys + user_prompt)
            last_err: Exception | None = None
            for attempt in range(max_retries + 1):
                t0 = time.monotonic()
                try:
                    raw = await self._call_external(
                        provider,
                        anchored_sys,
                        user_prompt,
                        tier=tier,
                        chat_messages=chat_messages,
                    )
                    parsed = self._parse_json(raw)
                    if isinstance(parsed, dict):
                        self._failure_count = 0
                        self._routing_stats[tier if tier in {"fast", "strong"} else "fast"] += 1
                        label = f"{provider}:{self._select_model(provider, tier)}"
                        telemetry.record(
                            agent_key=agent_key,
                            provider=label,
                            latency_ms=(time.monotonic() - t0) * 1000.0,
                            input_tokens=est_in,
                            output_tokens=estimate_tokens(raw),
                            ok=True,
                        )
                        return parsed, label
                except Exception as exc:
                    last_err = exc
                    telemetry.record(
                        agent_key=agent_key,
                        provider=provider,
                        latency_ms=(time.monotonic() - t0) * 1000.0,
                        input_tokens=est_in,
                        output_tokens=0,
                        ok=False,
                    )
                    if attempt < max_retries:
                        self._routing_stats["retries"] += 1
                        await asyncio.sleep(0.25 * (2 ** attempt))
            if last_err is not None:
                self._failure_count += 1
                if self._failure_count >= self._max_failures:
                    self._circuit_open_until = time.monotonic() + self._cooldown_seconds

        self._routing_stats["local_fallback"] += 1
        fb = fallback_factory()
        telemetry.record(
            agent_key=agent_key,
            provider="local-engine",
            latency_ms=1.0,
            input_tokens=estimate_tokens(user_prompt),
            output_tokens=estimate_tokens(str(fb)),
            ok=True,
        )
        return fb, "local-engine"

    async def _call_external(
        self,
        provider: str,
        system_prompt: str,
        user_prompt: str,
        tier: str = "fast",
        chat_messages: list[dict[str, str]] | None = None,
    ) -> str:
        model = self._select_model(provider, tier)
        full_prompt = (
            f"{system_prompt}\n\nRespond ONLY with valid JSON.\n\n{user_prompt}"
        )
        api_messages = [{"role": "system", "content": system_prompt}]
        if chat_messages:
            api_messages.extend(chat_messages)
        else:
            api_messages.append({"role": "user", "content": user_prompt})
        async with httpx.AsyncClient(timeout=45.0) as client:
            if provider == "gemini":
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{model}:generateContent?key={settings.gemini_api_key}"
                )
                resp = await client.post(
                    url,
                    json={"contents": [{"parts": [{"text": full_prompt}]}]},
                )
                resp.raise_for_status()
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]

            if provider == "groq":
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.groq_api_key}"},
                    json={
                        "model": model,
                        "temperature": 0.72,
                        "messages": api_messages,
                        "response_format": {"type": "json_object"},
                    },
                )
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]

            if provider == "openai":
                base = settings.openai_base_url.rstrip("/")
                resp = await client.post(
                    f"{base}/chat/completions",
                    headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                    json={
                        "model": model,
                        "temperature": 0.72,
                        "messages": api_messages,
                        "response_format": {"type": "json_object"},
                    },
                )
                resp.raise_for_status()
                return resp.json()["choices"][0]["message"]["content"]

            if provider == "ollama":
                detected_url, _ = self._auto_detect_ollama()
                base = (settings.ollama_base_url.strip() or detected_url or "http://127.0.0.1:11434").rstrip("/")
                resp = await client.post(
                    f"{base}/api/generate",
                    json={
                        "model": model,
                        "prompt": full_prompt,
                        "stream": False,
                        "think": False,
                        "format": "json",
                    },
                )
                resp.raise_for_status()
                return resp.json()["response"]

        raise RuntimeError(f"Unsupported provider: {provider}")

    def _parse_json(self, raw: str) -> dict[str, Any] | None:
        text = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL | re.IGNORECASE).strip()
        if text.startswith("```"):
            text = re.sub(r"^```(?:json)?\s*", "", text)
            text = re.sub(r"\s*```$", "", text)
        start = text.find("{")
        end = text.rfind("}")
        if start == -1 or end == -1 or end <= start:
            return None
        return json.loads(text[start : end + 1])

    async def analyze_idea(
        self, project_name: str, idea_text: str, platforms: list[str]
    ) -> tuple[dict[str, Any], str]:
        keywords = _extract_keywords(idea_text, 6)
        suggested_name = project_name or _title_from_idea(idea_text, "NewStars Product")

        def fallback() -> dict[str, Any]:
            domain = keywords[0].capitalize() if keywords else "Digital"
            features = [
                f"Core {keywords[0]} management workspace with real-time updates",
                f"User authentication, role-based access & onboarding flow",
                f"Searchable {keywords[1] if len(keywords) > 1 else 'records'} directory & filtering",
                "Interactive dashboard with actionable KPIs & status tracking",
                "Audit-ready activity history, notifications & export tools",
            ]
            if "mobile" in [p.lower() for p in platforms] or "android" in [p.lower() for p in platforms]:
                features.append("Responsive mobile-first layout ready for Android/PWA install")
            return {
                "product_name": suggested_name,
                "problem_statement": (
                    f"Target teams lack a unified, dependable {domain.lower()} workflow. "
                    f"Manual handoffs around {', '.join(keywords[:3])} slow execution and reduce visibility."
                ),
                "proposed_solution": (
                    f"Build {suggested_name}: a focused {', '.join(platforms)} application unifying "
                    f"{', '.join(keywords[:3])} into one collaborative workspace with clear status tracking."
                ),
                "target_audience": [
                    f"{domain} founders & operators managing daily workflows",
                    "Small-to-mid-sized teams seeking faster turnaround & transparency",
                    "Decision makers needing real-time reporting & audit trails",
                ],
                "initial_features": features,
                "keywords": keywords,
            }

        return await self.complete_json(
            "You are the CEO & Business Analyst of NEWSTARS AI Software Studio. Return JSON with keys: product_name, problem_statement, proposed_solution, target_audience (list), initial_features (list), keywords (list).",
            f"Project: {project_name}\nPlatforms: {', '.join(platforms)}\nIdea: {idea_text}",
            fallback,
            tier="strong",
        )

    async def probe_reference_url(self, url: str) -> dict[str, Any] | None:
        if not url or not url.startswith(("http://", "https://")):
            return None
        try:
            async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
                resp = await client.get(url, headers={"User-Agent": "NEWSTARS-ResearchBot/1.0"})
                title_m = re.search(r"<title[^>]*>(.*?)</title>", resp.text, re.IGNORECASE | re.DOTALL)
                desc_m = re.search(
                    r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']',
                    resp.text,
                    re.IGNORECASE,
                )
                return {
                    "url": str(resp.url),
                    "status_code": resp.status_code,
                    "title": re.sub(r"\s+", " ", title_m.group(1)).strip() if title_m else "",
                    "description": desc_m.group(1).strip()[:280] if desc_m else "",
                }
        except Exception as exc:
            return {"url": url, "error": str(exc)[:180]}

    async def generate_research(
        self, project_name: str, idea_text: str, analysis: dict[str, Any], url_probe: dict | None
    ) -> tuple[dict[str, Any], str]:
        kws = analysis.get("keywords") or _extract_keywords(idea_text)

        def fallback() -> dict[str, Any]:
            sources = [
                "Internal domain & requirements analysis (local-engine; configure GEMINI_API_KEY/GROQ_API_KEY/OPENAI_API_KEY for live LLM synthesis)"
            ]
            if url_probe:
                sources.append(
                    f"Reference URL probe: {url_probe.get('url')} (HTTP {url_probe.get('status_code', 'err')}) — {url_probe.get('title', url_probe.get('error', ''))}"
                )
            return {
                "title": f"Market & Feasibility Research — {project_name}",
                "summary": (
                    f"Evaluated demand, user segments, competitive landscape, technical feasibility, "
                    f"and monetization paths for {project_name} across {', '.join(kws[:4])}."
                ),
                "sections": {
                    "market_demand": f"Strong demand for streamlined {kws[0]} software replacing spreadsheets and fragmented tools. Early adopters value fast onboarding, transparent state tracking, and reliable exports.",
                    "target_users": analysis.get("target_audience", ["Operators", "Teams", "Admins"]),
                    "competitors": [
                        {"name": "Generic Spreadsheets / Email", "gap": "Zero automation, error-prone, no real-time visibility"},
                        {"name": "Legacy Enterprise Suites", "gap": "Expensive, bloated setup, slow UX for agile teams"},
                        {"name": "Point Niche Tools", "gap": "Fragmented data with weak API/export integrations"},
                    ],
                    "technical_feasibility": "HIGH — Clean React/TypeScript frontend paired with FastAPI REST/WebSocket backend and relational SQLite/PostgreSQL storage satisfies MVP and scale milestones.",
                    "unique_selling_points": [
                        f"Purpose-built {kws[0]} workflow with minimal learning curve",
                        "Real-time status synchronization & auditable history",
                        "Clean modular architecture with 100% source-code ownership",
                    ],
                    "revenue_opportunities": [
                        "Freemium / Starter seat tier for fast viral adoption",
                        "Pro team subscription ($29–$99/mo) with exports & integrations",
                        "Custom enterprise onboarding & dedicated SLA retainers",
                    ],
                    "risks": [
                        "Scope creep before MVP validation — mitigate with milestone gating",
                        "Low user retention if onboarding exceeds 2 minutes",
                        "Data privacy & access control — enforce JWT auth & ownership checks from day 1",
                    ],
                },
                "sources": sources,
            }

        return await self.complete_json(
            "You are the Product Researcher of NEWSTARS. Return JSON with keys: title, summary, sections (market_demand, target_users, competitors, technical_feasibility, unique_selling_points, revenue_opportunities, risks), sources (list).",
            f"Project: {project_name}\nIdea: {idea_text}\nAnalysis: {json.dumps(analysis)}\nURL Probe: {json.dumps(url_probe)}",
            fallback,
            tier="strong",
        )

    async def chat_with_agent(
        self,
        agent_key: str,
        agent_name: str,
        role_title: str,
        role_description: str,
        project_name: str,
        project_stage: str,
        idea_text: str,
        idea_analysis: dict[str, Any],
        current_version: int,
        user_message: str,
        history: list[dict[str, str]],
        latest_test_status: str = "",
        blackboard_context: str = "",
        world_context: Any | None = None,
        next_person: dict[str, Any] | None = None,
        gate_info: dict[str, Any] | None = None,
    ) -> tuple[str, list[str], str]:
        """Uses the dedicated standalone BotScript + AI Town spatial world context +
        Hybrid Word/Char-WB TF-IDF Semantic Router, escalating automatically to local
        Ollama (e.g. qwen3:8b) or cloud LLMs when available.

        IMPORTANT: Even when a later specialist is gated (`is_blocked=True`), they still
        answer normal founder questions naturally (role, work, tech, small talk) like a
        real human colleague — they only refuse to execute their deliverable out of order
        and never repeat a frozen redirect script on every turn!"""
        blocked_by = (
            gate_info.get("blocked_by")
            if gate_info and gate_info.get("is_blocked") and gate_info.get("blocked_by")
            else None
        )
        script = get_bot_script(agent_key)
        stage_label = project_stage.replace("_", " ").title()

        # Defensive trim in case a caller passed history ending with the current user turn
        prior_turns = (
            history[:-1]
            if history and history[-1].get("role") == "user" and history[-1].get("content", "").strip() == user_message.strip()
            else list(history)
        )
        prior_agent_msgs = [h.get("content", "") for h in prior_turns if h.get("role") == "agent"]
        already_met = len(prior_agent_msgs) > 0
        already_mentioned_next = bool(
            next_person
            and any(next_person["name"].split()[0].lower() in m.lower() for m in prior_agent_msgs[-3:])
        )
        from ..bot_scripts.nlu import normalize_message
        from .guardrails import check_input_guardrail, sanitize_output_text

        # ── Input Guardrail Rail (runs BEFORE any LLM call or state action!) ──
        verdict = check_input_guardrail(user_message, agent_name, role_title, project_name)
        if not verdict.allowed:
            return (
                verdict.reply,
                ["Tell me about your role", "What do you need from me?", "What is our project status?"],
                "guardrail",
            )

        norm_msg = normalize_message(user_message)
        is_short_greeting = (
            len(norm_msg.split()) <= 3
            and any(g in norm_msg.split() for g in ("hi", "hello", "hey", "yo", "hola", "howdy", "sup"))
        )

        if script is not None:
            local_reply, suggestions = script.render_local_reply(
                user_message=user_message,
                project_name=project_name,
                project_stage=project_stage,
                idea_text=idea_text,
                idea_analysis=idea_analysis,
                current_version=current_version,
                latest_test_status=latest_test_status,
                world_context=world_context,
                history=prior_turns,
            )
            sys_prompt = script.build_system_prompt(project_name, stage_label, current_version, world_context=world_context)
        else:
            local_reply = (
                "Hey again! Still right here — what would you like to talk through?"
                if already_met and is_short_greeting
                else (
                    f"Hey! I'm **{agent_name}** ({role_title}). {role_description} "
                    f"We're currently on **{stage_label}** for **{project_name}**."
                )
            )
            suggestions = ["What should we do next?", "Summarize our project status"]
            sys_prompt = (
                f"You are {agent_name}, {role_title} at NEWSTARS. {role_description} "
                f'Return ONLY valid JSON: {{"reply": "...", "suggestions": ["...", "..."]}}.'
            )

        already_mentioned_blocker = bool(
            blocked_by
            and any(blocked_by["name"].split()[0].lower() in m.lower() for m in prior_agent_msgs[-3:])
        )
        asks_to_execute_blocked = bool(
            blocked_by
            and re.search(
                r"\b(start|run|build|package|zip|deploy|approve|sign off|confirm|research my|design my|test my|scan|execute|do it now|skip|generate)\b",
                norm_msg,
            )
        )
        msg_l = user_message.lower()
        tier = "strong" if any(k in msg_l for k in ("architect", "schema", "security audit", "design system", "roadmap", "prd", "complex")) else "fast"

        provider = self.active_provider()
        if provider != "local-engine" and not self.circuit_open():
            try:
                hist_txt = "\n".join(
                    f"{'Founder' if h['role'] == 'user' else agent_name}: {h['content']}"
                    for h in prior_turns[-6:]
                )
                memory_rule = ""
                last_agent_reply = prior_agent_msgs[-1][:140].replace('"', "'") if prior_agent_msgs else ""
                if already_met and is_short_greeting:
                    memory_rule = (
                        f"CONVERSATION MEMORY (CRITICAL): You ALREADY introduced yourself {len(prior_agent_msgs)} turn(s) ago! "
                        "The founder just said hi again mid-chat. Write a fresh, casual, human 1-sentence response "
                        f"that is DIFFERENT from your last reply ('{last_agent_reply}'). "
                        "React playfully or check what they need right now — DO NOT say your name, title, company, bio, or next room/person."
                    )
                elif already_met:
                    memory_rule = (
                        f"CONVERSATION MEMORY: You ALREADY introduced yourself earlier ({len(prior_agent_msgs)} turn(s) sent). "
                        f"DO NOT re-introduce yourself with your name/title/company and DO NOT reuse phrasing from '{last_agent_reply}'."
                    )

                if already_met and is_short_greeting:
                    relay_hint = ""
                elif blocked_by:
                    blk_first = blocked_by["name"].split()[0]
                    if asks_to_execute_blocked:
                        relay_hint = (
                            f"FLOW RULE: Your step is NOT unlocked yet. First answer briefly if relevant, then politely explain "
                            f"that you can't start your deliverable yet until they finish Step {blocked_by['next_step']}/{blocked_by['total_steps']} "
                            f"with {blocked_by['name']} in {blocked_by['room_label']} ({blocked_by['reason']}). Invite them back afterward."
                        )
                    elif not already_mentioned_blocker:
                        relay_hint = (
                            "ANSWER THE FOUNDER'S EXACT QUESTION FIRST (e.g., if they ask 'what is your work' or 'how does X work', "
                            "explain YOUR real job/topic clearly and directly!). Then add ONE brief sentence at the end noting "
                            f"they'll need to finish Step {blocked_by['next_step']} with {blk_first} in {blocked_by['room_label']} before you start actual work."
                        )
                    else:
                        relay_hint = (
                            "ANSWER THE FOUNDER'S EXACT QUESTION DIRECTLY AND NATURALLY! "
                            f"They already know about {blk_first} / Step {blocked_by['next_step']} (the amber card stays visible), "
                            "so DO NOT repeat the redirect script or mention the earlier room again unless they ask to start/skip work now."
                        )
                elif gate_info and not gate_info.get("is_done"):
                    relay_hint = (
                        "Optional reminder (ONLY after answering the founder's message directly): "
                        "Your own step is NOT finished yet, so DO NOT recommend moving to the next person. "
                        f"At the end, briefly invite them to finish using the card below: {gate_info.get('missing_reason', '')}"
                    )
                elif next_person and not already_mentioned_next:
                    relay_hint = (
                        "Optional reminder (ONLY after answering the founder's actual message FIRST — "
                        "do NOT skip or replace your answer to what they just asked!): "
                        f"Your kickoff/step is already done; if natural, end with ONE short sentence noting "
                        f"they can click 'Meet {next_person['name'].split()[0]}' ({next_person['room_label']}) when ready."
                    )
                else:
                    relay_hint = ""
                notes_block = f"Shared Project Notes:\n{blackboard_context}\n" if (blackboard_context and not world_context) else ""
                context_header = (
                    f"Project: {project_name} | Stage: {stage_label} | Version: v{current_version}\n"
                    f"Idea: {idea_text[:320]}\n"
                    f"{notes_block}"
                    f"{memory_rule}\n"
                    f"{relay_hint}"
                ).strip()
                usr_prompt = (
                    f"{context_header}\n"
                    f"Recent turns:\n{hist_txt}\n\n"
                    f"FOUNDER'S MESSAGE TO ANSWER DIRECTLY: {user_message}"
                )
                # Build real alternating multi-turn messages array for Groq/OpenAI so the model
                # genuinely sees what it already said and responds like a continuous human chat!
                api_chat_messages: list[dict[str, str]] = []
                for h in prior_turns[-8:]:
                    role = "assistant" if h.get("role") == "agent" else "user"
                    content = str(h.get("content", "")).strip()
                    if content:
                        api_chat_messages.append({"role": role, "content": content})
                api_chat_messages.append(
                    {
                        "role": "user",
                        "content": (
                            f"[Context — follow naturally, do not quote brackets]\n{context_header}\n\n"
                            f"{user_message}"
                        ),
                    }
                )
                parsed, used = await self.complete_json(
                    sys_prompt,
                    usr_prompt,
                    lambda: {"reply": local_reply, "suggestions": suggestions},
                    tier=tier,
                    chat_messages=api_chat_messages,
                    agent_key=agent_key,
                )
                if isinstance(parsed.get("reply"), str) and parsed["reply"].strip():
                    raw_sugs = parsed.get("suggestions") if isinstance(parsed.get("suggestions"), list) else []
                    bad_terms = ("schedule", "calendar", "zoom", "slack", "email", "vision doc", "sync with")
                    clean_sugs = [
                        str(s).strip()
                        for s in raw_sugs
                        if str(s).strip() and not any(bt in str(s).lower() for bt in bad_terms)
                    ]
                    final_sugs = clean_sugs[:3] if len(clean_sugs) >= 2 else suggestions
                    safe_reply, _ = sanitize_output_text(parsed["reply"].strip(), agent_name, role_title, project_name)
                    return safe_reply, final_sugs, used
            except Exception:
                pass

        if not (already_met and is_short_greeting):
            if blocked_by:
                if asks_to_execute_blocked or not already_mentioned_blocker:
                    blk_first = blocked_by["name"].split()[0]
                    if blk_first.lower() not in local_reply.lower():
                        local_reply = (
                            f"{local_reply}\n\n*(Before I start actual work here, finish **Step {blocked_by['next_step']}/{blocked_by['total_steps']}** "
                            f"with **{blocked_by['name']}** in **{blocked_by['room_label']}**, then come right back!)*"
                        )
            elif gate_info and not gate_info.get("is_done"):
                if gate_info.get("missing_reason") and gate_info["missing_reason"].split()[0].lower() not in local_reply.lower():
                    local_reply = f"{local_reply}\n\n**To finish my step ({gate_info['step']}/{gate_info['total_steps']}):** {gate_info['missing_reason']}"
            elif next_person and not already_mentioned_next and next_person["name"].split()[0].lower() not in local_reply.lower():
                local_reply = (
                    f"{local_reply}\n\n**Next recommended ({next_person['next_step']}/{next_person['total_steps']}):** "
                    f"Meet **{next_person['name']}** ({next_person['role_title']}) in **{next_person['room_label']}** — {next_person['reason']}"
                )

        safe_local, _ = sanitize_output_text(local_reply, agent_name, role_title, project_name)
        return safe_local, suggestions, "local-engine"

    async def stream_text_chunks(self, text: str, chunk_words: int = 3) -> AsyncIterator[str]:
        """Streams reply text cleanly in word-group tokens for low-latency SSE rendering."""
        words = text.split(" ")
        for idx in range(0, len(words), chunk_words):
            piece = " ".join(words[idx : idx + chunk_words])
            yield piece + (" " if idx + chunk_words < len(words) else "")
            await asyncio.sleep(0.015)


llm_provider = LLMProvider()
