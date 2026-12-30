"""Durable Object Storage Adapter (Backblaze B2 / S3-compatible / Vercel Blob / Local fallback).

Uses pure stdlib AWS SigV4 signing + httpx so Vercel Python bundles stay lightweight
(zero boto3/botocore bloat). Supports:
1. Vercel Blob (`BLOB_READ_WRITE_TOKEN`)
2. Backblaze B2 / S3-compatible private buckets (`S3_ENDPOINT_URL`, `S3_BUCKET`,
   `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, optional `S3_REGION`)
3. Local disk fallback (`uploads/` & `artifacts/` — ephemeral `/tmp/newstars` on Vercel)
"""

from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import hmac
from pathlib import Path
from typing import Any
from urllib.parse import quote, urlsplit
import httpx

from ..config import IS_VERCEL, settings


def get_storage_status() -> dict[str, Any]:
    if settings.blob_read_write_token.strip():
        return {"mode": "vercel-blob", "durable": True, "detail": "Vercel Blob enabled via BLOB_READ_WRITE_TOKEN"}
    if settings.s3_configured:
        host = urlsplit(settings.s3_endpoint_url.strip()).hostname or "s3"
        provider = "backblaze-b2" if "backblazeb2.com" in host else "s3-compatible"
        return {
            "mode": provider,
            "durable": True,
            "detail": f"Private bucket '{settings.s3_bucket.strip()}' configured ({settings.resolved_s3_region})",
        }
    if IS_VERCEL:
        return {
            "mode": "vercel-tmp",
            "durable": False,
            "detail": "Ephemeral /tmp/newstars storage — set Backblaze B2 (S3_*) or BLOB_READ_WRITE_TOKEN for permanent files.",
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


def _sign(key: bytes, msg: str) -> bytes:
    return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()


def _sigv4_headers(
    method: str,
    endpoint_url: str,
    bucket: str,
    object_key: str,
    payload: bytes,
    access_key: str,
    secret_key: str,
    region: str,
    content_type: str = "",
) -> tuple[str, dict[str, str]]:
    """Builds path-style S3 AWS Signature Version 4 URL & headers (works with Backblaze B2, R2, MinIO, AWS S3)."""
    parsed = urlsplit(endpoint_url.rstrip("/"))
    scheme = parsed.scheme or "https"
    host = parsed.netloc
    clean_key = object_key.lstrip("/")
    canonical_uri = f"/{quote(bucket, safe='')}/{quote(clean_key, safe='/-_.~')}"
    url = f"{scheme}://{host}{canonical_uri}"

    now = datetime.now(timezone.utc)
    amz_date = now.strftime("%Y%m%dT%H%M%SZ")
    date_stamp = now.strftime("%Y%m%d")
    payload_hash = hashlib.sha256(payload).hexdigest()

    headers_to_sign = {
        "host": host,
        "x-amz-content-sha256": payload_hash,
        "x-amz-date": amz_date,
    }
    if content_type:
        headers_to_sign["content-type"] = content_type

    sorted_keys = sorted(headers_to_sign.keys())
    canonical_headers = "".join(f"{k}:{headers_to_sign[k]}\n" for k in sorted_keys)
    signed_headers = ";".join(sorted_keys)
    canonical_request = "\n".join([
        method.upper(),
        canonical_uri,
        "",
        canonical_headers,
        signed_headers,
        payload_hash,
    ])

    scope = f"{date_stamp}/{region}/s3/aws4_request"
    string_to_sign = "\n".join([
        "AWS4-HMAC-SHA256",
        amz_date,
        scope,
        hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
    ])
    k_date = _sign(f"AWS4{secret_key}".encode("utf-8"), date_stamp)
    k_region = _sign(k_date, region)
    k_service = _sign(k_region, "s3")
    k_signing = _sign(k_service, "aws4_request")
    signature = hmac.new(k_signing, string_to_sign.encode("utf-8"), hashlib.sha256).hexdigest()

    auth_header = (
        f"AWS4-HMAC-SHA256 Credential={access_key}/{scope}, "
        f"SignedHeaders={signed_headers}, Signature={signature}"
    )
    out_headers = {
        "x-amz-content-sha256": payload_hash,
        "x-amz-date": amz_date,
        "Authorization": auth_header,
    }
    if content_type:
        out_headers["Content-Type"] = content_type
    return url, out_headers


async def put_blob_if_configured(remote_path: str, data: bytes, content_type: str = "application/octet-stream") -> str | None:
    """Uploads bytes to Vercel Blob when BLOB_READ_WRITE_TOKEN is configured."""
    token = settings.blob_read_write_token.strip()
    if not token:
        return None
    clean_path = remote_path.lstrip("/")
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.put(
            f"https://blob.vercel-storage.com/{clean_path}",
            headers={"Authorization": f"Bearer {token}", "x-content-type": content_type},
            content=data,
        )
        if resp.status_code >= 400:
            return None
        return str(resp.json().get("url") or "") or None


async def put_object_if_configured(remote_path: str, data: bytes, content_type: str = "application/octet-stream") -> str | None:
    """Uploads bytes to Vercel Blob OR Backblaze B2 / S3-compatible bucket.
    Returns durable URI (`https://...` or `s3://<bucket>/<key>`), or None to fall back to local disk."""
    blob_url = await put_blob_if_configured(remote_path, data, content_type)
    if blob_url:
        return blob_url
    if not settings.s3_configured:
        return None
    clean_key = remote_path.lstrip("/")
    url, headers = _sigv4_headers(
        method="PUT",
        endpoint_url=settings.s3_endpoint_url.strip(),
        bucket=settings.s3_bucket.strip(),
        object_key=clean_key,
        payload=data,
        access_key=settings.s3_access_key_id.strip(),
        secret_key=settings.s3_secret_access_key.strip(),
        region=settings.resolved_s3_region,
        content_type=content_type,
    )
    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.put(url, headers=headers, content=data)
        if resp.status_code >= 400:
            return None
    return f"s3://{settings.s3_bucket.strip()}/{clean_key}"


async def get_object_bytes(stored_ref: str) -> bytes | None:
    """Downloads private object bytes from Backblaze B2 / S3 (`s3://bucket/key`) or Vercel Blob (`https://...`)."""
    if stored_ref.startswith("s3://") and settings.s3_configured:
        without_scheme = stored_ref[5:]
        bucket, _, key = without_scheme.partition("/")
        if not bucket or not key or bucket != settings.s3_bucket.strip():
            return None
        url, headers = _sigv4_headers(
            method="GET",
            endpoint_url=settings.s3_endpoint_url.strip(),
            bucket=bucket,
            object_key=key,
            payload=b"",
            access_key=settings.s3_access_key_id.strip(),
            secret_key=settings.s3_secret_access_key.strip(),
            region=settings.resolved_s3_region,
        )
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                return resp.content
        return None
    if stored_ref.startswith("https://blob.vercel-storage.com/"):
        token = settings.blob_read_write_token.strip()
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.get(stored_ref, headers=headers)
            if resp.status_code == 200:
                return resp.content
    return None


def read_safe_text(path: Path, max_bytes: int = 80_000) -> str:
    if not path.exists() or not path.is_file():
        return ""
    raw = path.read_bytes()[:max_bytes]
    return raw.decode("utf-8", errors="replace")
