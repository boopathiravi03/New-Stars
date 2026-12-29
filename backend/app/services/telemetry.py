"""Lightweight thread-safe LLM token, latency & provider telemetry tracker."""

from __future__ import annotations

from collections import defaultdict, deque
import threading
import time
from typing import Any


def estimate_tokens(text: str) -> int:
    if not text:
        return 0
    return max(1, len(text) // 4)


class TelemetryTracker:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._recent: deque[dict[str, Any]] = deque(maxlen=120)
        self._by_agent: dict[str, dict[str, Any]] = defaultdict(
            lambda: {
                "calls": 0,
                "failures": 0,
                "total_ms": 0.0,
                "est_input_tokens": 0,
                "est_output_tokens": 0,
                "providers": defaultdict(int),
            }
        )

    def record(
        self,
        agent_key: str,
        provider: str,
        latency_ms: float,
        input_tokens: int,
        output_tokens: int,
        ok: bool = True,
    ) -> None:
        key = agent_key or "studio"
        with self._lock:
            row = self._by_agent[key]
            row["calls"] += 1
            if not ok:
                row["failures"] += 1
            row["total_ms"] += max(0.0, latency_ms)
            row["est_input_tokens"] += max(0, input_tokens)
            row["est_output_tokens"] += max(0, output_tokens)
            row["providers"][provider] += 1
            self._recent.appendleft(
                {
                    "agent_key": key,
                    "provider": provider,
                    "latency_ms": round(latency_ms, 1),
                    "est_input_tokens": input_tokens,
                    "est_output_tokens": output_tokens,
                    "ok": ok,
                    "ts": round(time.time(), 1),
                }
            )

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            agents_out = []
            total_calls = 0
            total_in = 0
            total_out = 0
            total_fail = 0
            for k, v in sorted(self._by_agent.items()):
                calls = v["calls"]
                total_calls += calls
                total_in += v["est_input_tokens"]
                total_out += v["est_output_tokens"]
                total_fail += v["failures"]
                agents_out.append(
                    {
                        "agent_key": k,
                        "calls": calls,
                        "failures": v["failures"],
                        "avg_latency_ms": round(v["total_ms"] / calls, 1) if calls else 0.0,
                        "est_input_tokens": v["est_input_tokens"],
                        "est_output_tokens": v["est_output_tokens"],
                        "providers": dict(v["providers"]),
                    }
                )
            return {
                "totals": {
                    "calls": total_calls,
                    "failures": total_fail,
                    "est_input_tokens": total_in,
                    "est_output_tokens": total_out,
                },
                "by_agent": agents_out,
                "recent": list(self._recent)[:20],
            }


telemetry = TelemetryTracker()
