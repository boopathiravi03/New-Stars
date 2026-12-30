"""Multi-provider LLM abstraction with ordered failover chain, real SSE streaming,
honest provider classification, and deterministic local fallback.

Automatic Failover Chain (tries every configured provider before falling back):
1. Gemini (GEMINI_API_KEY)
2. Groq (GROQ_API_KEY)
3. OpenAI-compatible endpoint (OPENAI_API_KEY)
4. Ollama local server (OLLAMA_BASE_URL or auto-detected running daemon)
5. Deterministic local synthesis engine (explicitly tagged 'local-engine' / 'deterministic_fallback')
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
from .task_contract import classify_provider_kind
from .telemetry import estimate_tokens, telemetry

# Static prefix anchored at the front of every system prompt so providers with
# prefix / KV prompt caching avoid recomputing studio SOP rules across all 13 bots.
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
        # Per-provider circuit breakers so one failing cloud provider never blocks failover to the next
        self._provider_failures: dict[str, int] = {}
        self._provider_open_until: dict[str, float] = {}
        self._max_failures = 3
        self._cooldown_seconds = 30.0
        self._routing_stats: dict[str, int] = {
            "fast": 0,
            "strong": 0,
            "local_fallback": 0,
            "retries": 0,
            "failovers": 0,
        }
        self._last_failover_attempts: list[dict[str, Any]] = []
        self._ollama_cache: tuple[float, str, str] = (0.0, "", "")  # (expires_at, base_url, model)

    def _auto_detect_ollama(self) -> tuple[str, str]:
        """Fast cached probe (0.4s timeout, 30s TTL) to auto-use local Ollama when running."""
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

    def provider_chain(self) -> list[str]:
        """Returns every configured provider in strict failover order:
        gemini -> groq -> openai -> ollama (excluding open circuit breakers)."""
        chain = list(settings.configured_llm_providers)
        if "ollama" not in chain:
            ollama_url, _ = self._auto_detect_ollama()
            if ollama_url:
                chain.append("ollama")
        return chain

    def active_provider(self) -> str:
        chain = self.provider_chain()
        for p in chain:
            if not self._provider_circuit_open(p):
                return p
        return chain[0] if chain else "local-engine"

    def _provider_circuit_open(self, provider: str) -> bool:
        return time.monotonic() < self._provider_open_until.get(provider, 0.0)

    def circuit_open(self) -> bool:
        chain = self.provider_chain()
        return bool(chain) and all(self._provider_circuit_open(p) for p in chain)

    def last_failover_attempts(self) -> list[dict[str, Any]]:
        return list(self._last_failover_attempts)

    def routing_telemetry(self) -> dict[str, Any]:
        return {
            **self._routing_stats,
            "circuit_open": self.circuit_open(),
            "provider_chain": self.provider_chain(),
            "provider_failures": dict(self._provider_failures),
            "open_circuits": [p for p in self.provider_chain() if self._provider_circuit_open(p)],
            "last_failover_attempts": list(self._last_failover_attempts),
            "active_provider": self.active_provider(),
            "active_provider_kind": classify_provider_kind(self.active_provider()),
        }

    def _record_provider_failure(self, provider: str) -> None:
        count = self._provider_failures.get(provider, 0) + 1
        self._provider_failures[provider] = count
        if count >= self._max_failures:
            self._provider_open_until[provider] = time.monotonic() + self._cooldown_seconds

    def _record_provider_success(self, provider: str) -> None:
        self._provider_failures[provider] = 0
        self._provider_open_until[provider] = 0.0

    def _effective_chain(self) -> list[str]:
        """Respects tests that force local-engine by overriding active_provider()."""
        primary = self.active_provider()
        if primary == "local-engine":
            return []
        chain = self.provider_chain()
        if not chain:
            return [primary]
        # Keep primary first, then every remaining configured provider in priority order
        ordered = [primary] + [p for p in chain if p != primary]
        return ordered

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
        chain = self._effective_chain()
        attempts_log: list[dict[str, Any]] = []

        if chain:
            anchored_sys = f"{STATIC_STUDIO_PREFIX}\n{system_prompt}"
            est_in = estimate_tokens(anchored_sys + user_prompt)
            for idx, provider in enumerate(chain):
                if self._provider_circuit_open(provider):
                    attempts_log.append({"provider": provider, "ok": False, "reason": "circuit_open"})
                    continue
                if idx > 0:
                    self._routing_stats["failovers"] += 1
                model_name = self._select_model(provider, tier)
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
                        if not isinstance(parsed, dict):
                            raise ValueError("Model returned non-object or invalid JSON")
                        self._record_provider_success(provider)
                        self._routing_stats[tier if tier in {"fast", "strong"} else "fast"] += 1
                        label = f"{provider}:{model_name}"
                        attempts_log.append({"provider": label, "ok": True, "attempt": attempt + 1})
                        self._last_failover_attempts = attempts_log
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
                        err_text = str(exc)[:160]
                        attempts_log.append(
                            {
                                "provider": f"{provider}:{model_name}",
                                "ok": False,
                                "attempt": attempt + 1,
                                "reason": err_text,
                            }
                        )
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
                            await asyncio.sleep(0.2 * (2 ** attempt))
                        else:
                            self._record_provider_failure(provider)

        self._last_failover_attempts = attempts_log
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
        full_prompt = f"{system_prompt}\n\nRespond ONLY with valid JSON.\n\n{user_prompt}"
        api_messages = [{"role": "system", "content": system_prompt}]
        if chat_messages:
            api_messages.extend(chat_messages)
        else:
            api_messages.append({"role": "user", "content": user_prompt})
        timeout = httpx.Timeout(30.0, connect=6.0)
        async with httpx.AsyncClient(timeout=timeout) as client:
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

    async def _stream_external_text(
        self,
        provider: str,
        system_prompt: str,
        chat_messages: list[dict[str, str]],
        tier: str = "fast",
    ) -> AsyncIterator[str]:
        """Streams real plain-text tokens straight from the upstream AI provider."""
        model = self._select_model(provider, tier)
        timeout = httpx.Timeout(45.0, connect=6.0)
        api_messages = [{"role": "system", "content": system_prompt}, *chat_messages]

        async with httpx.AsyncClient(timeout=timeout) as client:
            if provider == "gemini":
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{model}:streamGenerateContent?alt=sse&key={settings.gemini_api_key}"
                )
                contents = [
                    {
                        "role": "model" if m["role"] == "assistant" else "user",
                        "parts": [{"text": m["content"]}],
                    }
                    for m in chat_messages
                ]
                payload = {
                    "system_instruction": {"parts": [{"text": system_prompt}]},
                    "contents": contents,
                }
                async with client.stream("POST", url, json=payload) as resp:
                    resp.raise_for_status()
                    async for line in resp.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        raw = line[5:].strip()
                        if not raw or raw == "[DONE]":
                            continue
                        try:
                            data = json.loads(raw)
                            parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                            for part in parts:
                                txt = part.get("text", "")
                                if txt:
                                    yield txt
                        except json.JSONDecodeError:
                            continue
                return

            if provider in {"groq", "openai"}:
                url = (
                    "https://api.groq.com/openai/v1/chat/completions"
                    if provider == "groq"
                    else f"{settings.openai_base_url.rstrip('/')}/chat/completions"
                )
                key = settings.groq_api_key if provider == "groq" else settings.openai_api_key
                async with client.stream(
                    "POST",
                    url,
                    headers={"Authorization": f"Bearer {key}"},
                    json={
                        "model": model,
                        "temperature": 0.72,
                        "stream": True,
                        "messages": api_messages,
                    },
                ) as resp:
                    resp.raise_for_status()
                    async for line in resp.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        raw = line[5:].strip()
                        if not raw or raw == "[DONE]":
                            break
                        try:
                            data = json.loads(raw)
                            delta = data.get("choices", [{}])[0].get("delta", {}).get("content", "")
                            if delta:
                                yield delta
                        except json.JSONDecodeError:
                            continue
                return

            if provider == "ollama":
                detected_url, _ = self._auto_detect_ollama()
                base = (settings.ollama_base_url.strip() or detected_url or "http://127.0.0.1:11434").rstrip("/")
                async with client.stream(
                    "POST",
                    f"{base}/api/chat",
                    json={"model": model, "messages": api_messages, "stream": True, "think": False},
                ) as resp:
                    resp.raise_for_status()
                    async for line in resp.aiter_lines():
                        if not line.strip():
                            continue
                        try:
                            data = json.loads(line)
                            delta = data.get("message", {}).get("content", "")
                            if delta:
                                yield delta
                        except json.JSONDecodeError:
                            continue
                return

        raise RuntimeError(f"Unsupported streaming provider: {provider}")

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
            secondary = keywords[1].capitalize() if len(keywords) > 1 else "Operations"
            features = [
                f"{domain} workspace management with live status tracking",
                f"{secondary} directory, filtering & structured record creation",
                "Domain-specific SQL persistence with validated CRUD APIs",
                "Interactive KPI overview tailored to project workflows",
                "Role-aware access rules, activity trail & export tools",
            ]
            if "mobile" in [p.lower() for p in platforms] or "android" in [p.lower() for p in platforms]:
                features.append("Responsive mobile-first layout ready for Android/PWA install")
            return {
                "product_name": suggested_name,
                "synthesis_mode": "deterministic_fallback",
                "problem_statement": (
                    f"[Deterministic Fallback — no live LLM configured] Teams working on {domain.lower()} "
                    f"lack a unified {', '.join(platforms)} workspace for {', '.join(keywords[:3])}."
                ),
                "proposed_solution": (
                    f"Build {suggested_name}: a focused {', '.join(platforms)} application managing "
                    f"{', '.join(keywords[:3])} backed by a real relational database."
                ),
                "target_audience": [
                    f"{domain} operators & teams managing daily records",
                    f"Admins overseeing {secondary.lower()} workflows & exports",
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
                "Deterministic local template (no live LLM responded — configure GEMINI_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, or Ollama for live market synthesis)."
            ]
            if url_probe:
                sources.append(
                    f"Reference URL probe: {url_probe.get('url')} (HTTP {url_probe.get('status_code', 'err')}) — {url_probe.get('title', url_probe.get('error', ''))}"
                )
            return {
                "title": f"Market & Feasibility Research — {project_name} (Fallback Template)",
                "synthesis_mode": "deterministic_fallback",
                "summary": (
                    f"[Deterministic Fallback] Structured feasibility baseline for {project_name} "
                    f"covering {', '.join(kws[:4])}."
                ),
                "sections": {
                    "market_demand": f"Unverified baseline estimate for {kws[0]} workflows — connect a live LLM or add market data before business decisions.",
                    "target_users": analysis.get("target_audience", ["Operators", "Teams", "Admins"]),
                    "competitors": [
                        {"name": "Manual Spreadsheets / Email", "gap": "Slow manual coordination and weak audit trail"},
                        {"name": "Legacy Enterprise Suites", "gap": "Heavy setup and high licensing cost"},
                    ],
                    "technical_feasibility": "HIGH — Domain-specific FastAPI + SQLAlchemy (SQLite/PostgreSQL) + HTML5/React frontend supports full CRUD MVP and container deployment.",
                    "unique_selling_points": [
                        f"Domain-tailored {kws[0]} schema and REST API",
                        "Real relational database persistence with automated integration tests",
                    ],
                    "revenue_opportunities": [
                        "Tiered SaaS subscription once market demand is validated",
                        "Dedicated onboarding & custom integrations",
                    ],
                    "risks": [
                        "Deterministic fallback used — validate market assumptions with live research",
                        "Enforce auth, rate limits, and backup policy before production launch",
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

    async def generate_workspace_blueprint(
        self,
        project_name: str,
        idea_text: str,
        analysis: dict[str, Any],
        strategy: dict[str, Any],
    ) -> tuple[dict[str, Any] | None, str]:
        """Asks the configured LLM failover chain for a project-specific domain schema
        (entities, fields, API routes) so generated code matches the actual product requested."""
        if not self._effective_chain():
            return None, "local-engine"

        sys_prompt = (
            "You are a Staff Full-Stack Architect. Design a real, project-specific backend database "
            "blueprint. Return ONLY JSON: "
            '{"domain": str, "summary": str, "entities": ['
            '{"name": "snake_case_singular", "plural": "snake_case_plural", "title": "Human Title", '
            '"fields": [{"name": "snake_case", "type": "str|int|float|bool|text", "required": true}]}]}. '
            "Include 2 to 4 domain-specific entities (NO generic 'item' unless the product genuinely manages items). "
            "Each entity must have 3 to 6 realistic fields excluding id/status/created_at."
        )
        usr_prompt = (
            f"Project: {project_name}\n"
            f"Idea: {idea_text[:500]}\n"
            f"Analysis: {json.dumps(analysis)[:800]}\n"
            f"User Stories: {json.dumps(strategy.get('user_stories', [])[:6])}"
        )
        parsed, used = await self.complete_json(sys_prompt, usr_prompt, lambda: {}, tier="strong", agent_key="architect")
        if used == "local-engine" or not isinstance(parsed.get("entities"), list) or not parsed["entities"]:
            return None, "local-engine"
        return parsed, used

    async def repair_workspace_file(
        self,
        rel_path: str,
        broken_content: str,
        error_report: str,
        project_name: str,
    ) -> tuple[str | None, str]:
        """Uses the LLM failover chain to diagnose a failing file and return corrected code."""
        if not self._effective_chain():
            return None, "local-engine"

        sys_prompt = (
            "You are a senior debugging engineer. Fix the failing source file directly to resolve "
            "all reported QA errors without introducing eval, exec, os.system, shell=True, or secrets. "
            'Return ONLY valid JSON: {"fixed_content": "<full repaired file text>", "diagnosis": "<short root cause>"}.'
        )
        usr_prompt = (
            f"Project: {project_name}\n"
            f"File: {rel_path}\n"
            f"QA Failure Report:\n{error_report[:1600]}\n\n"
            f"Current File Content:\n{broken_content[:6000]}"
        )
        parsed, used = await self.complete_json(sys_prompt, usr_prompt, lambda: {}, tier="strong", agent_key="backend")
        fixed = parsed.get("fixed_content")
        if used != "local-engine" and isinstance(fixed, str) and fixed.strip():
            return fixed, used
        return None, "local-engine"

    def _prepare_chat_context(
        self,
        *,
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
    ) -> dict[str, Any]:
        from ..bot_scripts.nlu import normalize_message

        blocked_by = (
            gate_info.get("blocked_by")
            if gate_info and gate_info.get("is_blocked") and gate_info.get("blocked_by")
            else None
        )
        script = get_bot_script(agent_key)
        stage_label = project_stage.replace("_", " ").title()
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
        last_agent_reply = prior_agent_msgs[-1][:140].replace('"', "'") if prior_agent_msgs else ""
        memory_rule = ""
        if already_met and is_short_greeting:
            memory_rule = (
                f"CONVERSATION MEMORY (CRITICAL): You ALREADY introduced yourself {len(prior_agent_msgs)} turn(s) ago! "
                "Write a fresh, casual 1-sentence reply different from your last reply "
                f"('{last_agent_reply}'). DO NOT repeat your name, title, or next room."
            )
        elif already_met:
            memory_rule = (
                f"CONVERSATION MEMORY: You ALREADY introduced yourself ({len(prior_agent_msgs)} turn(s) sent). "
                f"DO NOT repeat your bio or reuse phrasing from '{last_agent_reply}'."
            )

        if already_met and is_short_greeting:
            relay_hint = ""
        elif blocked_by:
            blk_first = blocked_by["name"].split()[0]
            if asks_to_execute_blocked:
                relay_hint = (
                    f"FLOW RULE: Your step is NOT unlocked yet. Politely explain you can't start until Step "
                    f"{blocked_by['next_step']}/{blocked_by['total_steps']} with {blocked_by['name']} in {blocked_by['room_label']} "
                    f"({blocked_by['reason']}) is finished."
                )
            elif not already_mentioned_blocker:
                relay_hint = (
                    "ANSWER THE FOUNDER'S EXACT QUESTION FIRST. Then add ONE brief sentence noting "
                    f"Step {blocked_by['next_step']} with {blk_first} in {blocked_by['room_label']} must finish before real execution."
                )
            else:
                relay_hint = "ANSWER THE FOUNDER'S EXACT QUESTION DIRECTLY without repeating earlier redirect text."
        elif gate_info and not gate_info.get("is_done"):
            relay_hint = (
                "After answering directly, DO NOT suggest moving to the next person; briefly invite them "
                f"to finish your step: {gate_info.get('missing_reason', '')}"
            )
        elif next_person and not already_mentioned_next:
            relay_hint = (
                f"After answering directly, if natural add ONE brief sentence noting they can click "
                f"'Meet {next_person['name'].split()[0]}' ({next_person['room_label']})."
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
        hist_txt = "\n".join(
            f"{'Founder' if h['role'] == 'user' else agent_name}: {h['content']}"
            for h in prior_turns[-6:]
        )
        usr_prompt = f"{context_header}\nRecent turns:\n{hist_txt}\n\nFOUNDER'S MESSAGE TO ANSWER DIRECTLY: {user_message}"

        api_chat_messages: list[dict[str, str]] = []
        for h in prior_turns[-8:]:
            role = "assistant" if h.get("role") == "agent" else "user"
            content = str(h.get("content", "")).strip()
            if content:
                api_chat_messages.append({"role": role, "content": content})
        api_chat_messages.append(
            {
                "role": "user",
                "content": f"[Context — follow naturally, do not quote brackets]\n{context_header}\n\n{user_message}",
            }
        )

        msg_l = user_message.lower()
        tier = "strong" if any(k in msg_l for k in ("architect", "schema", "security audit", "design system", "roadmap", "prd", "complex")) else "fast"
        return {
            "sys_prompt": sys_prompt,
            "usr_prompt": usr_prompt,
            "api_chat_messages": api_chat_messages,
            "local_reply": local_reply,
            "suggestions": suggestions,
            "tier": tier,
            "already_met": already_met,
            "is_short_greeting": is_short_greeting,
            "blocked_by": blocked_by,
            "asks_to_execute_blocked": asks_to_execute_blocked,
            "already_mentioned_blocker": already_mentioned_blocker,
            "already_mentioned_next": already_mentioned_next,
        }

    def _apply_local_relay_suffix(
        self,
        local_reply: str,
        ctx: dict[str, Any],
        gate_info: dict[str, Any] | None,
        next_person: dict[str, Any] | None,
    ) -> str:
        if ctx["already_met"] and ctx["is_short_greeting"]:
            return local_reply
        blocked_by = ctx["blocked_by"]
        if blocked_by:
            if ctx["asks_to_execute_blocked"] or not ctx["already_mentioned_blocker"]:
                blk_first = blocked_by["name"].split()[0]
                if blk_first.lower() not in local_reply.lower():
                    return (
                        f"{local_reply}\n\n*(Before I start actual work here, finish **Step {blocked_by['next_step']}/{blocked_by['total_steps']}** "
                        f"with **{blocked_by['name']}** in **{blocked_by['room_label']}**, then come right back!)*"
                    )
        elif gate_info and not gate_info.get("is_done"):
            if gate_info.get("missing_reason") and gate_info["missing_reason"].split()[0].lower() not in local_reply.lower():
                return f"{local_reply}\n\n**To finish my step ({gate_info['step']}/{gate_info['total_steps']}):** {gate_info['missing_reason']}"
        elif next_person and not ctx["already_mentioned_next"] and next_person["name"].split()[0].lower() not in local_reply.lower():
            return (
                f"{local_reply}\n\n**Next recommended ({next_person['next_step']}/{next_person['total_steps']}):** "
                f"Meet **{next_person['name']}** ({next_person['role_title']}) in **{next_person['room_label']}** — {next_person['reason']}"
            )
        return local_reply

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
        from .guardrails import check_input_guardrail, sanitize_output_text

        verdict = check_input_guardrail(user_message, agent_name, role_title, project_name)
        if not verdict.allowed:
            return (
                verdict.reply,
                ["Tell me about your role", "What do you need from me?", "What is our project status?"],
                "guardrail",
            )

        ctx = self._prepare_chat_context(
            agent_key=agent_key,
            agent_name=agent_name,
            role_title=role_title,
            role_description=role_description,
            project_name=project_name,
            project_stage=project_stage,
            idea_text=idea_text,
            idea_analysis=idea_analysis,
            current_version=current_version,
            user_message=user_message,
            history=history,
            latest_test_status=latest_test_status,
            blackboard_context=blackboard_context,
            world_context=world_context,
            next_person=next_person,
            gate_info=gate_info,
        )

        if self._effective_chain():
            try:
                parsed, used = await self.complete_json(
                    ctx["sys_prompt"],
                    ctx["usr_prompt"],
                    lambda: {"reply": ctx["local_reply"], "suggestions": ctx["suggestions"]},
                    tier=ctx["tier"],
                    chat_messages=ctx["api_chat_messages"],
                    agent_key=agent_key,
                )
                if used != "local-engine" and isinstance(parsed.get("reply"), str) and parsed["reply"].strip():
                    raw_sugs = parsed.get("suggestions") if isinstance(parsed.get("suggestions"), list) else []
                    bad_terms = ("schedule", "calendar", "zoom", "slack", "email", "vision doc", "sync with")
                    clean_sugs = [
                        str(s).strip()
                        for s in raw_sugs
                        if str(s).strip() and not any(bt in str(s).lower() for bt in bad_terms)
                    ]
                    final_sugs = clean_sugs[:3] if len(clean_sugs) >= 2 else ctx["suggestions"]
                    safe_reply, _ = sanitize_output_text(parsed["reply"].strip(), agent_name, role_title, project_name)
                    return safe_reply, final_sugs, used
            except Exception:
                pass

        local_reply = self._apply_local_relay_suffix(ctx["local_reply"], ctx, gate_info, next_person)
        safe_local, _ = sanitize_output_text(local_reply, agent_name, role_title, project_name)
        return safe_local, ctx["suggestions"], "local-engine"

    async def stream_chat_with_agent(
        self,
        *,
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
    ) -> AsyncIterator[tuple[str, Any]]:
        """Yields live ('chunk', text) tokens directly from the first working AI provider
        in the failover chain, followed by ('final', {'reply', 'suggestions', 'provider', 'real_stream'})."""
        from .guardrails import check_input_guardrail, sanitize_output_text

        verdict = check_input_guardrail(user_message, agent_name, role_title, project_name)
        if not verdict.allowed:
            sugs = ["Tell me about your role", "What do you need from me?", "What is our project status?"]
            async for piece in self.stream_text_chunks(verdict.reply):
                yield ("chunk", piece)
            yield ("final", {"reply": verdict.reply, "suggestions": sugs, "provider": "guardrail", "real_stream": False})
            return

        ctx = self._prepare_chat_context(
            agent_key=agent_key,
            agent_name=agent_name,
            role_title=role_title,
            role_description=role_description,
            project_name=project_name,
            project_stage=project_stage,
            idea_text=idea_text,
            idea_analysis=idea_analysis,
            current_version=current_version,
            user_message=user_message,
            history=history,
            latest_test_status=latest_test_status,
            blackboard_context=blackboard_context,
            world_context=world_context,
            next_person=next_person,
            gate_info=gate_info,
        )

        # Strip JSON-only instruction for true plain-text token streaming from LLM providers
        plain_sys = (
            f"{STATIC_STUDIO_PREFIX}\n"
            + re.sub(r"Return ONLY valid JSON.*$", "", ctx["sys_prompt"], flags=re.IGNORECASE | re.DOTALL).strip()
            + "\nRespond directly in concise plain Markdown (no JSON wrapper)."
        )

        attempts_log: list[dict[str, Any]] = []
        for idx, provider in enumerate(self._effective_chain()):
            if self._provider_circuit_open(provider):
                attempts_log.append({"provider": provider, "ok": False, "reason": "circuit_open"})
                continue
            if idx > 0:
                self._routing_stats["failovers"] += 1
            model_name = self._select_model(provider, ctx["tier"])
            label = f"{provider}:{model_name}"
            collected: list[str] = []
            t0 = time.monotonic()
            try:
                async for piece in self._stream_external_text(provider, plain_sys, ctx["api_chat_messages"], tier=ctx["tier"]):
                    collected.append(piece)
                    yield ("chunk", piece)
                full_raw = "".join(collected).strip()
                if full_raw:
                    self._record_provider_success(provider)
                    attempts_log.append({"provider": label, "ok": True, "stream": True})
                    self._last_failover_attempts = attempts_log
                    safe_reply, _ = sanitize_output_text(full_raw, agent_name, role_title, project_name)
                    telemetry.record(
                        agent_key=agent_key,
                        provider=label,
                        latency_ms=(time.monotonic() - t0) * 1000.0,
                        input_tokens=estimate_tokens(plain_sys + user_message),
                        output_tokens=estimate_tokens(safe_reply),
                        ok=True,
                    )
                    yield ("final", {"reply": safe_reply, "suggestions": ctx["suggestions"], "provider": label, "real_stream": True})
                    return
                raise ValueError("Empty streamed response")
            except Exception as exc:
                self._record_provider_failure(provider)
                attempts_log.append({"provider": label, "ok": False, "stream": True, "reason": str(exc)[:160]})
                if collected:
                    # Provider died mid-stream after emitting chunks; finalize honestly instead of garbling
                    safe_partial, _ = sanitize_output_text("".join(collected).strip(), agent_name, role_title, project_name)
                    self._last_failover_attempts = attempts_log
                    yield ("final", {"reply": safe_partial, "suggestions": ctx["suggestions"], "provider": label, "real_stream": True})
                    return

        self._last_failover_attempts = attempts_log
        local_reply = self._apply_local_relay_suffix(ctx["local_reply"], ctx, gate_info, next_person)
        safe_local, _ = sanitize_output_text(local_reply, agent_name, role_title, project_name)
        async for piece in self.stream_text_chunks(safe_local):
            yield ("chunk", piece)
        yield ("final", {"reply": safe_local, "suggestions": ctx["suggestions"], "provider": "local-engine", "real_stream": False})

    async def stream_text_chunks(self, text: str, chunk_words: int = 3) -> AsyncIterator[str]:
        """Streams deterministic fallback/script text cleanly in word-group tokens."""
        words = text.split(" ")
        for idx in range(0, len(words), chunk_words):
            piece = " ".join(words[idx : idx + chunk_words])
            yield piece + (" " if idx + chunk_words < len(words) else "")
            await asyncio.sleep(0.015)


llm_provider = LLMProvider()
