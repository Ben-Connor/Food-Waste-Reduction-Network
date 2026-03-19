from typing import cast, Mapping, Annotated, Any, Sequence
from enum import Enum

from sqlalchemy import literal, cast as sqlalchemy_cast
from sqlalchemy.dialects.postgresql import (
    insert as postgresql_insert,
    Insert as PostgreSQLInsert,
)
from sqlalchemy.sql.expression import Select
from sqlalchemy.sql.dml import ReturningInsert
from sqlalchemy.sql.elements import BindParameter, Cast
from sqlalchemy.sql.roles import DMLColumnRole
from sqlmodel import select, insert, and_, func, col
from sqlmodel.sql.expression import SelectOfScalar
from sqlalchemy.dialects.postgresql import ARRAY, ENUM

from ...lib.models.lib import EntityTableModel


def record_count(table: type[EntityTableModel]) -> SelectOfScalar[int]:
    return select(func.count(col(table.id)))


def _literal[T](literal_: T) -> BindParameter[T] | Cast[T]:
    if isinstance(literal_, Sequence) and literal_ and isinstance((l0 := literal_[0]), Enum):
        return sqlalchemy_cast(
            literal([cast(Enum, item).name for item in literal_]),
            ARRAY(ENUM(type(l0), create_type=False)),  # type: ignore[arg-type]
        )
    return literal(literal_)


def from_select_insertion[T: EntityTableModel](
    table: type[T],
    data: Mapping[Annotated[Any, DMLColumnRole], Any],
    *,
    joins: Mapping[type[EntityTableModel], int],
) -> ReturningInsert[tuple[T]]:
    if not joins:
        raise ValueError(f"Joins {joins} must be non-empty.") from None
    join_tables = iter(joins)
    selection = cast(
        Select[tuple[Any, ...]],
        select(  # type: ignore[call-overload]
            *(_literal(literal_) for literal_ in list(data.values())[:-1]),
            next(join_tables).id,
        ),
    )
    for join_table in join_tables:
        selection = selection.join(join_table)
    selection = selection.where(
        and_(*(join_table.id == join_id for join_table, join_id in joins.items()))
    )
    return (
        insert(table)
        .from_select(
            list(data),
            selection,
        )
        .returning(table)
    )


def upsert[T: EntityTableModel](table: type[T]) -> PostgreSQLInsert:
    stmt = postgresql_insert(table)
    return stmt.on_conflict_do_update(
        index_elements=(table.id,),  # type: ignore[arg-type]
        set_=stmt.excluded,
    )
