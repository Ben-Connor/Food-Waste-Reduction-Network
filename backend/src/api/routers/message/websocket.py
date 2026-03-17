import json
import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status
from pydantic import ValidationError
from sqlmodel import select

from ...lib.schemas import RequestSessionSchema
from ....database.tables import UserTable, AuthenticationSessionTable
from ....configuration import CONFIGURATION


ws_router = APIRouter()


async def _authenticate_websocket(websocket: WebSocket) -> UserTable | None:
    """Authenticate a WebSocket connection using the session cookie."""
    from ....database import get_session

    await websocket.accept()

    session_data = websocket.session
    if not session_data:
        return None

    try:
        request_session = RequestSessionSchema.model_validate(session_data, from_attributes=False)
    except ValidationError:
        return None

    with get_session() as db_session:
        user = db_session.scalar(
            select(UserTable)
            .join(AuthenticationSessionTable)
            .where(AuthenticationSessionTable.id == request_session.session_id)
        )
        if user is not None:
            db_session.expunge(user)
        return user


@ws_router.websocket("/ws/messages")
async def websocket_messages(websocket: WebSocket) -> None:
    user = await _authenticate_websocket(websocket)
    if user is None:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    try:
        import asyncpg

        conn = await asyncpg.connect(  # type: ignore[no-untyped-call]
            CONFIGURATION.DATABASE_URL.replace("postgresql://", "postgresql://", 1)
            if not CONFIGURATION.DATABASE_URL.startswith("postgresql://")
            else CONFIGURATION.DATABASE_URL
        )
    except Exception:
        await websocket.close(code=status.WS_1011_INTERNAL_ERROR)
        return

    try:
        await conn.add_listener("new_message", lambda *args: None)

        queue: asyncio.Queue[str] = asyncio.Queue()

        def _on_notification(
            connection: asyncpg.Connection,
            pid: int,
            channel: str,
            payload: str,
        ) -> None:
            queue.put_nowait(payload)

        await conn.remove_listener("new_message", lambda *args: None)
        await conn.add_listener("new_message", _on_notification)

        async def _listen_for_notifications() -> None:
            while True:
                payload_str = await queue.get()
                try:
                    payload = json.loads(payload_str)
                    if payload.get("receiver_id") == user.id:
                        await websocket.send_json(payload)
                except (json.JSONDecodeError, Exception):
                    continue

        async def _listen_for_client_messages() -> None:
            while True:
                await websocket.receive_text()

        notification_task = asyncio.create_task(_listen_for_notifications())
        client_task = asyncio.create_task(_listen_for_client_messages())

        done, pending = await asyncio.wait(
            {notification_task, client_task},
            return_when=asyncio.FIRST_COMPLETED,
        )
        for task in pending:
            task.cancel()

    except WebSocketDisconnect:
        pass
    finally:
        await conn.close()
