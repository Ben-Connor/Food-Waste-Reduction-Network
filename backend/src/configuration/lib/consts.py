from enum import StrEnum
from pathlib import Path
from typing import cast

from loggle import (
    LoggerName,
    FormatterName,
    AtomicHandlerName,
    CompositeHandlerName,
    FilterName,
)
from loggle.collections import UvicornLoggerName, SQLAlchemyLoggerName


class Environment(StrEnum):
    ALEMBIC = "alembic"
    TEST = "test"
    DEVELOPMENT = "dev"


class FWRNFilterName(FilterName):
    ERROR = "error"


class FWRNFormatterName(FormatterName):
    STANDARD = "standard"
    JSON = "json"


class FWRNAtomicHandlerName(AtomicHandlerName):
    STANDARD = "standard"
    ERROR = "error"
    JSON_FILE = "json_file"


class FWRNCompositeHandlerName(CompositeHandlerName):
    QUEUE = "queue"


class FWRNLoggerName(LoggerName):
    FWRN = "fwrn"
    UVICORN = UvicornLoggerName.ROOT
    UVICORN_ACCESS = UvicornLoggerName.ACCESS
    UVICORN_ERROR = UvicornLoggerName.ERROR
    UVICORN_ASGI = UvicornLoggerName.ASGI
    SQLALCHEMY_ENGINE = SQLAlchemyLoggerName.ENGINE
    SQLALCHEMY_POOL = SQLAlchemyLoggerName.POOL
    SQLALCHEMY_DIALECTS = SQLAlchemyLoggerName.DIALECTS
    SQLALCHEMY_ORM = SQLAlchemyLoggerName.ORM


LOCAL_ENVIRONMENTS = (Environment.TEST,)

LOG_FILE_PATH = Path("./logs/log.jsonl")

FWRN_ATOMIC_HANDLER_NAMES = cast(
    list[FWRNAtomicHandlerName], list(FWRNAtomicHandlerName)
)
