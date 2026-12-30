"""Durable Storage Adapter (Vercel Blob / Cloudflare R2 / S3 / Local fallback).

Uses pure httpx + stdlib so Vercel Python bundles stay lightweight.
When BLOB_READ_WRITE_TOKEN is unset, safely stores files in settings.uploads_dir
or settings.artifacts_dir (ephemeral /tmp/newstars on Vercel).
"""

from __future__ import annotations

from pathlib import Path
from typing import Any
import httpx

from ..config import IS_VERCEL, settings


def get_storage_status() -> dict[str, Any]:
    if settings.blob_read_write_token.strip():
        return {"mode": "vercel-blob", "durable": True, "detail": "Vercel Blob enabled via BLOB_READ_WRITE_TOKEN"}
    if settings.s3_endpoint_url.strip() and settings.s3_bucket.strip():
        return {"mode": "s3-compatible", "durable": True, "detail": f"Bucket {settings.s3_bucket} configured"}
    if IS_VERCEL:
        return {
            "mode": "vercel-tmp",
            "durable": False,
            "detail": "Ephemeral /tmp/newstars storage — set BLOB_READ_WRITE_TOKEN for permanent files.",
        }
    return {"mode": "local-disk", "durable": True, "detail": f"Persistent local folder ({settings.uploads_dir.parent.name})"}


def get_realtime_status() -> dict[str, Any]:
    if settings.redis_url.strip():
        return {
            "mode": "redis-pubsub+persisted-events",
            "durable_sync": True,
            "detail": "REDIS_URL configured for cross-instance Pub/Sub fan-out with persisted DB replay.",
        }
    if IS_VERCEL:
        return {
            "mode": "persisted-event-poll+ws",
            "durable_sync": settings.is_durable_database,
            "detail": "Instance-local WS backed by persisted /api/projects/{id}/events cursor polling. Set REDIS_URL for instant multi-instance fan-out.",
        }
    return {
        "mode": "in-memory-ws+persisted-events",
        "durable_sync": True,
        "detail": "Direct local WebSocket event hub with persisted DB replay.",
    }


async def put_blob_if_configured(remote_path: str, data: bytes, content_type: str = "application/octet-stream") -> str | None:
    """Uploads bytes to Vercel Blob when BLOB_READ_WRITE_TOKEN is configured.
    Returns the durable URL on success, or None to fall back to local disk."""
    token = settings.blob_read_write_token.strip()
    if not token:
        return None
    clean_path = remote_path.lstrip("/")
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.put(
            f"https://blob.vercel-storage.com/{clean_path}",
            headers={
                "Authorization": f"Bearer {token}",
                "x-content-type": content_type,
            },
            content=data,
        )
        if resp.status_code >= 400:
            return None
        payload = resp.json()
        return str(payload.get("url") or "") or None


def read_safe_text(path: Path, max_bytes: int = 80_000) -> str:
    if not path.exists() or not path.is_file():
        return ""
    raw = path.read_bytes()[:max_bytes]
    return raw.decode("utf-8", errors="replace")
