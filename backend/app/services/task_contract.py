"""Explicit 4-layer structured task & verification contracts.

Separates NEWSTARS's hybrid agent architecture into four honest, independently
auditable layers instead of mixing script replies, LLM claims, and unverified builds:
1. ScriptResponse     — deterministic greetings, navigation, workflow controls
2. LLMOutput          — model reasoning output with explicit provider kind & failover trace
3. ExecutionRecord    — real workspace files, Git SHA, and honest build lifecycle state
4. VerificationReport — independent QA/integration/contract/security check evidence
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Literal
from pydantic import BaseModel, Field

ProviderKind = Literal["cloud_llm", "local_llm", "deterministic_fallback", "guardrail"]
BuildLifecycleStatus = Literal["GENERATED", "COMPILED", "VERIFIED", "FAILED_QA", "RELEASED"]
VerificationState = Literal["UNVERIFIED", "VERIFIED", "FAILED"]


def classify_provider_kind(provider_label: str) -> ProviderKind:
    label = (provider_label or "").strip().lower()
    if label == "guardrail":
        return "guardrail"
    if label.startswith(("gemini", "groq", "openai")):
        return "cloud_llm"
    if label.startswith("ollama"):
        return "local_llm"
    return "deterministic_fallback"


class ScriptResponse(BaseModel):
    layer: Literal["script"] = "script"
    intent: str
    content: str
    suggestions: list[str] = Field(default_factory=list)


class LLMOutput(BaseModel):
    layer: Literal["llm"] = "llm"
    provider: str
    provider_kind: ProviderKind
    failover_attempts: list[dict[str, Any]] = Field(default_factory=list)
    content: str


class ExecutionRecord(BaseModel):
    layer: Literal["execution"] = "execution"
    version_number: int
    build_status: BuildLifecycleStatus
    files_written: list[str] = Field(default_factory=list)
    git_commit_sha: str = ""
    repair_mode: str = ""
    files_patched: list[str] = Field(default_factory=list)
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class VerificationReport(BaseModel):
    layer: Literal["verification"] = "verification"
    verification_status: VerificationState
    passed_count: int = 0
    failed_count: int = 0
    checks: list[dict[str, Any]] = Field(default_factory=list)
    evidence_log: str = ""
    verified_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
