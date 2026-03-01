from typing import Any

from src.lib.models.lib import TableModel


def without[K, V](dictionary: dict[K, V], *keys: K) -> dict[K, V]:
    dictionary_copy = dictionary.copy()
    for key in keys:
        dictionary_copy.pop(key, None)
    return dictionary_copy


def dump_database_model(table: TableModel | None) -> dict[str, Any] | None:
    if table is None:
        return None
    return table.model_dump()
