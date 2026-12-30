"""Real-time event hub with persisted DB replay and optional Redis Pub/Sub sync.

- Every emitted event is committed to SQLite/PostgreSQL (`ProjectEvent`) first so
  multi-instance polling via `GET /api/projects/{id}/events?since_id=...` never loses events.
- When `REDIS_URL` is configured (and `redis` package is installed), events are also
  published across serverless/container instances via Redis Pub/Sub channel `newstars:events:<id>`.
"""

from __future__ import annotations

import asyncio
from collections import defaultdict
from datetime import datetime, timezone
import json
import logging
from typing import Any
from fastapi import WebSocket
from sqlalchemy.orm import Session
from .config import settings
from .models import ProjectEvent

logger = logging.getLogger(__name__)


class EventHub:
    """Per-project WebSocket hub with optional Redis Pub/Sub cross-instance bridge."""

    def __init__(self) -> None:
        self._connections: dict[str, set[WebSocket]] = defaultdict(set)
        self._redis_client: Any = None
        self._redis_tasks: dict[str, asyncio.Task[Any]] = {}
        self._redis_unavailable = False

    async def _get_redis(self) -> Any:
        if self._redis_unavailable or not settings.redis_url.strip():
            return None
        if self._redis_client is not None:
            return self._redis_client
        try:
            import redis.asyncio as aioredis  # type: ignore[import-not-found]
            self._redis_client = aioredis.from_url(
                settings.redis_url.strip(),
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5,
                health_check_interval=30,
            )
            return self._redis_client
        except Exception as exc:
            self._redis_unavailable = True
            logger.warning("REDIS_URL set but Redis client unavailable; falling back to DB event replay: %s", exc)
            return None

    async def _ensure_redis_subscriber(self, project_id: str) -> None:
        if project_id in self._redis_tasks:
            return
        client = await self._get_redis()
        if client is None:
            return

        async def _reader() -> None:
            pubsub = client.pubsub()
            channel = f"newstars:events:{project_id}"
            try:
                await pubsub.subscribe(channel)
                async for msg in pubsub.listen():
                    if msg.get("type") != "message":
                        continue
                    data = msg.get("data")
                    if isinstance(data, str):
                        await self._send_local(project_id, data)
            except asyncio.CancelledError:
                pass
            except Exception as exc:
                logger.warning("Redis subscriber stopped for %s: %s", project_id, exc)
            finally:
                try:
                    await pubsub.unsubscribe(channel)
                    await pubsub.close()
                except Exception:
                    pass
                self._redis_tasks.pop(project_id, None)

        self._redis_tasks[project_id] = asyncio.create_task(_reader())

    async def connect(self, project_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[project_id].add(websocket)
        await self._ensure_redis_subscriber(project_id)

    def disconnect(self, project_id: str, websocket: WebSocket) -> None:
        conns = self._connections.get(project_id)
        if conns and websocket in conns:
            conns.remove(websocket)
            if not conns:
                self._connections.pop(project_id, None)
                task = self._redis_tasks.pop(project_id, None)
                if task and not task.done():
                    task.cancel()

    async def _send_local(self, project_id: str, text: str) -> None:
        conns = list(self._connections.get(project_id, set()))
        if not conns:
            return
        dead: list[WebSocket] = []
        for ws in conns:
            try:
                await ws.send_text(text)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(project_id, ws)

    async def broadcast(self, project_id: str, message: dict[str, Any]) -> None:
        text = json.dumps(message, default=str)
        client = await self._get_redis()
        if client is not None:
            try:
                await client.publish(f"newstars:events:{project_id}", text)
                return
            except Exception as exc:
                logger.warning("Redis publish failed; broadcasting locally: %s", exc)
        await self._send_local(project_id, text)


event_hub = EventHub()


async def emit_event(
    db: Session,
    project_id: str,
    event_type: str,
    message: str,
    agent_key: str | None = None,
    stage: str | None = None,
    payload: dict[str, Any] | None = None,
) -> ProjectEvent:
    record = ProjectEvent(
        project_id=project_id,
        event_type=event_type,
        agent_key=agent_key,
        stage=stage,
        message=message,
        payload=payload or {},
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    await event_hub.broadcast(
        project_id,
        {
            "id": record.id,
            "event_type": event_type,
            "project_id": project_id,
            "agent_key": agent_key,
            "stage": stage,
            "message": message,
            "payload": payload or {},
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    )
    return record
