from __future__ import annotations

from typing import Any
from datetime import datetime

from sqlmodel import SQLModel
from pydantic import ConfigDict
from pydantic.alias_generators import to_camel


class APISchema(SQLModel):
    model_config = ConfigDict(  # type: ignore[assignment]
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


class RequestSessionSchema(APISchema):
    session_id: int
    expires_at: datetime

    @classmethod
    def mutate_cookie(
        cls, request_session: dict[str, Any], *, session_id: int, expires_at: datetime
    ) -> None:
        request_session["sessionId"] = session_id
        request_session["expiresAt"] = expires_at.isoformat()

    @staticmethod
    def clear_cookie(request_session: dict[str, Any]) -> None:
        request_session.pop("sessionId", None)
        request_session.pop("expiresAt", None)
