from __future__ import annotations

from typing import Any, Self
from datetime import datetime

from pydantic import BaseModel, ConfigDict, model_validator
from pydantic.alias_generators import to_camel

from ...lib import normalize_datetime


class APISchema(BaseModel):
    model_config = ConfigDict(  # type: ignore[assignment]
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )

    @model_validator(mode="after")
    def normalize_datetimes(self) -> Self:
        for name, value in self.__dict__.items():
            if isinstance(value, datetime):
                self.__dict__[name] = normalize_datetime(value)
            elif isinstance(value, list):
                self.__dict__[name] = [
                    normalize_datetime(item) if isinstance(item, datetime) else item
                    for item in value
                ]
        return self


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
