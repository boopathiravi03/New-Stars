"""Zero-bloat text embedding client (pure httpx + math, no torch/numpy/SDK bloat).

Supports 768-dimension embeddings matching `vector(768)` in Neon pgvector:
1. Gemini `text-embedding-004` (`GEMINI_API_KEY`)
2. OpenAI `text-embedding-3-small` with `dimensions=768` (`OPENAI_API_KEY`)
3. Ollama `nomic-embed-text` (`OLLAMA_BASE_URL`)
Returns `None` cleanly when no embedding provider is configured (e.g., Groq-only setups).
"""

from __future__ import annotations

import math
import httpx
from ..config import settings

EMBEDDING_DIM = 768


def active_embedding_provider() -> str:
    if settings.gemini_api_key.strip():
        return "gemini:text-embedding-004"
    if settings.openai_api_key.strip():
        return "openai:text-embedding-3-small"
    if settings.ollama_base_url.strip():
        return "ollama:nomic-embed-text"
    return "none"


def cosine_similarity(a: list[float] | None, b: list[float] | None) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return max(0.0, min(1.0, dot / (na * nb)))


def format_pgvector_literal(vec: list[float]) -> str:
    return "[" + ",".join(f"{float(v):.6f}" for v in vec) + "]"


async def embed_text(text: str) -> list[float] | None:
    cleaned = (text or "").strip()[:2000]
    if not cleaned:
        return None
    timeout = httpx.Timeout(10.0, connect=4.0)
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            if settings.gemini_api_key.strip():
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"text-embedding-004:embedContent?key={settings.gemini_api_key}"
                )
                resp = await client.post(
                    url,
                    json={"content": {"parts": [{"text": cleaned}]}},
                )
                if resp.status_code == 200:
                    vals = resp.json().get("embedding", {}).get("values")
                    if isinstance(vals, list) and len(vals) == EMBEDDING_DIM:
                        return [float(v) for v in vals]

            if settings.openai_api_key.strip():
                base = settings.openai_base_url.rstrip("/")
                resp = await client.post(
                    f"{base}/embeddings",
                    headers={"Authorization": f"Bearer {settings.openai_api_key}"},
                    json={
                        "model": "text-embedding-3-small",
                        "input": cleaned,
                        "dimensions": EMBEDDING_DIM,
                    },
                )
                if resp.status_code == 200:
                    data = resp.json().get("data") or []
                    vals = data[0].get("embedding") if data else None
                    if isinstance(vals, list) and len(vals) == EMBEDDING_DIM:
                        return [float(v) for v in vals]

            if settings.ollama_base_url.strip():
                base = settings.ollama_base_url.rstrip("/")
                resp = await client.post(
                    f"{base}/api/embeddings",
                    json={"model": "nomic-embed-text", "prompt": cleaned},
                )
                if resp.status_code == 200:
                    vals = resp.json().get("embedding")
                    if isinstance(vals, list) and len(vals) == EMBEDDING_DIM:
                        return [float(v) for v in vals]
    except Exception:
        return None
    return None
