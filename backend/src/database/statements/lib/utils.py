from sqlalchemy import ColumnElement
from sqlalchemy.sql.expression import Select

from ....lib.models.lib import DatabaseModel


def id_in_selection[T: DatabaseModel](
    cls: type[T], selection: Select[tuple[T]]
) -> ColumnElement[bool]:
    return (
        selection
        .with_only_columns(cls.__sqlalchemy_table__().c.id)
        .scalar_subquery()
     ) == cls.id
