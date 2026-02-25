from datetime import datetime, timezone, timedelta


from pydantic import BaseModel

from src.lib.utils import (
    frontend_url,
    backend_url,
    now,
    conditional_model_dump,
    normalize_datetime,
)
from src.configuration.configuration import CONFIGURATION


def test_frontend_url() -> None:
    path = "/test/path"
    expected = f"{CONFIGURATION.FRONTEND_BASE_URL}{path}"
    assert frontend_url(path) == expected


def test_backend_url() -> None:
    path = "/api/test"
    expected = f"{CONFIGURATION.BACKEND_BASE_URL}{path}"
    assert backend_url(path) == expected


def test_now() -> None:
    current_time = now()
    assert current_time.tzinfo == timezone.utc
    # allow for small execution time difference
    assert (datetime.now(timezone.utc) - current_time).total_seconds() < 1


def test_conditional_model_dump() -> None:
    class TestModel(BaseModel):
        a: int
        b: int | None = None
        c: str = "default"

    model = TestModel(a=1, b=None)

    # Test exclude_if_unset
    # 'c' is set to default, so it is not in model_fields_set if not passed?
    # Wait, defaults are usually not in model_fields_set when initialising.
    # checking pydantic behavior: if passed explicitly, it is set. If default, it is not set.

    model_unset = TestModel(a=1)
    # c is unset
    dump_unset = conditional_model_dump(model_unset, exclude_if_unset={"c"})
    assert "c" not in dump_unset
    assert dump_unset["a"] == 1

    # Test exclude_if_none
    dump_none = conditional_model_dump(model, exclude_if_none={"b"})
    assert "b" not in dump_none
    assert dump_none["a"] == 1


def test_normalize_datetime() -> None:
    # Case 1: Naive datetime (assumed UTC)
    dt_naive = datetime(2023, 1, 1, 12, 0, 0)
    dt_normalized = normalize_datetime(dt_naive)
    assert dt_normalized.tzinfo == timezone.utc
    assert dt_normalized.year == 2023
    assert dt_normalized.hour == 12

    # Case 2: Aware datetime (should convert to UTC)
    est = timezone(timedelta(hours=-5))
    dt_aware = datetime(2023, 1, 1, 12, 0, 0, tzinfo=est)
    dt_normalized_aware = normalize_datetime(dt_aware)
    assert dt_normalized_aware.tzinfo == timezone.utc
    # 12:00 EST is 17:00 UTC
    assert dt_normalized_aware.hour == 17
