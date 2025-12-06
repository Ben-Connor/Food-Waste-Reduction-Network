from __future__ import annotations

from typing import Any, Callable, Annotated, overload

from sqlalchemy import Column
from pydantic import create_model
from sqlmodel import SQLModel
from sqlalchemy.sql.type_api import TypeEngine

from ..schemas import APISchema
from .....lib.models.lib import DatabaseModel


def _python_type(column: Column[TypeEngine[Any]]) -> Any:
    try:
        return column.type.python_type
    except NotImplementedError:
        return Any


@overload  # type: ignore[misc]
def api_output_schema[TDatabaseModel: DatabaseModel, TSchema: SQLModel](
    table: type[TDatabaseModel],
) -> Callable[[type[TSchema]], Annotated[type[TDatabaseModel], type[TSchema]]]: ...


def api_output_schema[TDatabaseModel: DatabaseModel, TSchema: APISchema](  # type: ignore[misc]
    table: type[TDatabaseModel],
) -> Callable[[type[TSchema]], type[TSchema]]:
    def _api_output_schema(cls: type[TSchema]) -> type[TSchema]:
        if not issubclass(cls, APISchema):
            raise TypeError(f"{cls.__name__} must inherit from APISchema")

        fields: dict[str, Any] = {}
        for column in table.__sqlalchemy_table__().columns:
            if not isinstance(column, Column):
                continue

            name, python_type = column.name, _python_type(column)
            fields[name] = (python_type | None, None) if column.nullable else (python_type, ...)

        NewModel = create_model(cls.__name__, __doc__=cls.__doc__, __base__=cls, **fields)
        setattr(NewModel, "__source_table__", table)
        return NewModel

    return _api_output_schema
