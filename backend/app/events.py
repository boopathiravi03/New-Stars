from collections import defaultdict
from datetime import datetime, timezone
import json
from typing import Any
from fastapi import WebSocket
from sqlalchemy.orm import Session
from .models import ProjectEvent


class EventHub:
    """In-memory WebSocket hub per project. All events are also persisted in SQLite/PostgreSQL."""

    def __init__(self) -> None:
        self._connections: dict[str, set[WebSocket]] = defaultdict(set)

    async def connect(self, project_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._connections[project_id].add(websocket)

    def disconnect(self, project_id: str, websocket: WebSocket) -> None:
        conns = self._connections.get(project_id)
        if conns and websocket in conns:
            conns.remove(websocket)
            if not conns:
                self._connections.pop(project_id, None)

    async def broadcast(self, project_id: str, message: dict[str, Any]) -> None:
        conns = list(self._connections.get(project_id, set()))
        if not conns:
            return
        text = json.dumps(message, default=str)
        dead: list[WebSocket] = []
        for ws in conns:
            try:
                await ws.send_text(text)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(project_id, ws)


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
