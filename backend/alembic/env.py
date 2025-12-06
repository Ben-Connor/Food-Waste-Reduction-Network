from alembic import context

from src.database import get_engine
from src.database.tables import DATABASE_METADATA
from src.database.lib.consts import PoolType
from src.configuration import CONFIGURATION, LOGGING_CONFIGURATION


def migrate_offline() -> None:
    context.configure(
        url=CONFIGURATION.DATABASE_URL,
        target_metadata=DATABASE_METADATA,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def migrate_online() -> None:
    with get_engine(pool_type=PoolType.NULL_POOL).connect() as connection:
        context.configure(connection=connection, target_metadata=DATABASE_METADATA)
        with context.begin_transaction():
            context.run_migrations()


LOGGING_CONFIGURATION.set_configuration()
if context.is_offline_mode():
    migrate_offline()
else:
    migrate_online()
