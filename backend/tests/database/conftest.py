from typing import Iterator

import pytest
from testcontainers.postgres import PostgresContainer
from alembic.config import Config as AlembicConfiguration
from docker.errors import APIError, DockerException

from .lib.consts import (
    POSTGRESQL_CONTAINER_IMAGE,
    ALEMBIC_CONFIGURATION,
    POSTGRESQL_CONTAINER_HEALTHCHECK,
)


@pytest.fixture(name="alembic_database_container", scope="session")
def alembic_database_container_fixture() -> Iterator[PostgresContainer]:
    try:
        with PostgresContainer(
            POSTGRESQL_CONTAINER_IMAGE, healthcheck=POSTGRESQL_CONTAINER_HEALTHCHECK
        ) as container:
            yield container
    except APIError:
        raise RuntimeError(
            f"Postgresql docker container failed healthcheck. "
            f"Ensure the docker engine is started and pull image {POSTGRESQL_CONTAINER_IMAGE!r}."
        )
    except DockerException:
        raise RuntimeError(
            f"Postgresql docker container could not be started. "
            f"Ensure the docker engine is started and pull image {POSTGRESQL_CONTAINER_IMAGE!r}."
        )


@pytest.fixture(name="alembic_engine_url", scope="session")
def alembic_engine_url_fixture(alembic_database_container: PostgresContainer) -> str:
    return alembic_database_container.get_connection_url()


@pytest.fixture(name="alembic_configuration", scope="session", autouse=True)
def alembic_configuration_fixture(alembic_engine_url: str) -> AlembicConfiguration:
    ALEMBIC_CONFIGURATION.set_main_option("sqlalchemy.url", alembic_engine_url)
    return ALEMBIC_CONFIGURATION
