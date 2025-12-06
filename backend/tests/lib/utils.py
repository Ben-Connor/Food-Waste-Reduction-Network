from datetime import datetime

from sqlalchemy import inspect
from sqlalchemy.engine import Engine


def get_tables(*, engine: Engine, schema: str | None = None) -> list[str]:
    inspector = inspect(engine)
    return inspector.get_table_names(schema=schema)


def iso_format(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    return dt.isoformat()
