import pytest
from sqlalchemy import create_engine
from alembic import command
from alembic.config import Config as AlembicConfiguration

from ..lib import get_tables
from .lib.consts import N_TABLES, NO_USER_TABLES


@pytest.mark.parametrize("cycle", range(3))
def test_alembic_up_down_consistency(
    alembic_configuration: AlembicConfiguration, alembic_engine_url: str, cycle: int
) -> None:
    command.downgrade(alembic_configuration, "base")
    engine = create_engine(alembic_engine_url, future=True)
    assert get_tables(engine=engine) == NO_USER_TABLES

    command.upgrade(alembic_configuration, "head")
    assert len(get_tables(engine=engine)) == N_TABLES

    command.downgrade(alembic_configuration, "base")
    assert get_tables(engine=engine) == NO_USER_TABLES
