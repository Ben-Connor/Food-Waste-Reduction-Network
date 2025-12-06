from typing import Sequence, Callable, Any

from sqlalchemy import UniqueConstraint, Column
from sqlalchemy.sql.roles import DDLConstraintColumnRole
from sqlalchemy import Engine
from sqlmodel import Table

from .consts import _DATABASE_METADATA
from ....lib.models.lib import DatabaseModel


def create_tables(
    engine: Engine, tables: Sequence[Table] | None = None, checkfirst: bool = True
) -> None:
    _DATABASE_METADATA.create_all(engine, tables=tables, checkfirst=checkfirst)


def drop_tables(
    engine: Engine, tables: Sequence[Table] | None = None, checkfirst: bool = True
) -> None:
    _DATABASE_METADATA.drop_all(engine, tables=tables, checkfirst=checkfirst)


def unique[T: type[DatabaseModel]](
    *columns: str | Column[Any] | DDLConstraintColumnRole,
    name: str | None = None,
    deferrable: bool | None = None,
    initially: str | None = None,
) -> Callable[[T], T]:
    def _unique(cls: T) -> T:
        table_arguments = cls.__sqlalchemy_table_args__()
        table_arguments.append(
            UniqueConstraint(*columns, name=name, deferrable=deferrable, initially=initially)
        )
        cls.__table_args__ = tuple(table_arguments)
        return cls

    return _unique
