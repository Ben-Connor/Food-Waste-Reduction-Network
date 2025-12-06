from datetime import datetime, timezone
from typing import Any

from pydantic import BaseModel

from ..configuration.configuration import CONFIGURATION


def frontend_url(path: str = "") -> str:
    return f"{CONFIGURATION.FRONTEND_BASE_URL}{path}"


def backend_url(path: str = "") -> str:
    return f"{CONFIGURATION.BACKEND_BASE_URL}{path}"


def now() -> datetime:
    return datetime.now(timezone.utc)


def conditional_model_dump(
    model: BaseModel,
    *,
    exclude_if_unset: set[str] | None = None,
    exclude_if_none: set[str] | None = None,
) -> dict[str, Any]:
    data = model.model_dump()
    if exclude_if_unset:
        for field in exclude_if_unset:
            if field in data and field not in model.model_fields_set:
                data.pop(field)
    if exclude_if_none:
        for field in exclude_if_none:
            if data.get(field) is None:
                data.pop(field)
    return data


def normalize_datetime(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)
