from __future__ import annotations

from typing import cast, Any
from datetime import datetime

from sqlalchemy.sql import func
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import FromClause, DateTime
from sqlmodel import Field, SQLModel


class TableModel(SQLModel):
    created_at: datetime = Field(  # type: ignore[call-overload]
        sa_type=DateTime(timezone=True), sa_column_kwargs={"server_default": func.now()}
    )
    updated_at: datetime = Field(  # type: ignore[call-overload]
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now(), "server_onupdate": func.now()},
    )

    @classmethod
    def __sqlalchemy_table__(cls) -> FromClause:
        return cast(type[DeclarativeBase], cls).__table__

    @classmethod
    def __sqlalchemy_table_args__(cls) -> list[Any]:
        if not hasattr(cls, "__table_args__"):
            return []
        return list(cast(type[DeclarativeBase], cls).__table_args__)


class EntityTableModel(TableModel):
    id: int = Field(primary_key=True)
