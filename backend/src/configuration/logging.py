from loggle import (
    LoggingConfiguration,
    Logger,
    LoggerSchema,
    LoggersSchema,
    StreamHandlerSchema,
    FileHandlerSchema,
    QueueHandlerSchema,
    LoggingLevel,
    LoggingStream,
    HandlersDict,
    AtomicHandlerSchema,
    CompositeHandlerSchema,
)
from loggle.collections import Filters, Formatters, HandlerClasses

from .lib.consts import (
    FWRNFilterName,
    FWRNFormatterName,
    FWRNAtomicHandlerName,
    FWRNCompositeHandlerName,
    FWRNLoggerName,
    LOG_FILE_PATH,
    FWRN_ATOMIC_HANDLER_NAMES,
)
from .lib.types import FWRNHandlerName
from .configuration import CONFIGURATION


FILTERS = {
    FWRNFilterName.ERROR: Filters.ERROR,
}

FORMATTERS = {
    FWRNFormatterName.STANDARD: Formatters.STANDARD,
    FWRNFormatterName.JSON: Formatters.JSON,
}

HANDLERS: HandlersDict[
    FWRNHandlerName,
    AtomicHandlerSchema[FWRNFilterName, FWRNFormatterName],
    CompositeHandlerSchema[FWRNAtomicHandlerName, FWRNFilterName],
] = HandlersDict(
    {
        FWRNAtomicHandlerName.STANDARD: StreamHandlerSchema(
            handler_class=HandlerClasses.STREAM,
            filters=[FWRNFilterName.ERROR],
            formatter=FWRNFormatterName.STANDARD,
            level=LoggingLevel.DEBUG,
            stream=LoggingStream.STANDARD_OUT,
        ),
        FWRNAtomicHandlerName.ERROR: StreamHandlerSchema(
            handler_class=HandlerClasses.STREAM,
            formatter=FWRNFormatterName.STANDARD,
            level=LoggingLevel.ERROR,
            stream=LoggingStream.STANDARD_ERROR,
        ),
        FWRNAtomicHandlerName.JSON_FILE: FileHandlerSchema(
            handler_class=HandlerClasses.JSON_FILE,
            formatter=FWRNFormatterName.JSON,
            level=LoggingLevel.DEBUG,
            file_name=LOG_FILE_PATH,
        ),
        FWRNCompositeHandlerName.QUEUE: QueueHandlerSchema(
            handler_class=HandlerClasses.QUEUE,
            handlers=FWRN_ATOMIC_HANDLER_NAMES,
        ),
    }
)

LOGGERS = LoggersSchema[FWRNLoggerName, FWRNHandlerName](
    loggers={
        FWRNLoggerName.FWRN: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.WARNING,
            propagate=False,
        ),
        FWRNLoggerName.UVICORN: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.UVICORN_ACCESS: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.UVICORN_ERROR: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.INFO,
            propagate=False,
        ),
        FWRNLoggerName.UVICORN_ASGI: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.SQLALCHEMY_ENGINE: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.INFO if CONFIGURATION.is_development() else LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.SQLALCHEMY_POOL: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.SQLALCHEMY_DIALECTS: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
        FWRNLoggerName.SQLALCHEMY_ORM: LoggerSchema[FWRNHandlerName](
            handlers=[FWRNCompositeHandlerName.QUEUE],
            level=LoggingLevel.NOTSET,
            propagate=False,
        ),
    },
)

LOGGING_CONFIGURATION = LoggingConfiguration[
    FWRNFilterName,
    FWRNFormatterName,
    FWRNAtomicHandlerName,
    FWRNCompositeHandlerName,
    FWRNLoggerName,
].create(
    filters=FILTERS,
    formatters=FORMATTERS,
    handlers=HANDLERS,
    loggers=LOGGERS,
)

LOGGER = Logger(name=FWRNLoggerName.FWRN)
