from typing import Iterator

import pytest
from testcontainers.postgres import PostgresContainer
from docker.errors import APIError
from fastapi.testclient import TestClient
from sqlmodel import create_engine
from sqlalchemy import Engine, event
from sqlalchemy.orm import SessionTransaction

from src.api import app
from src.api.lib.dependencies import get_session_dependency, get_user_dependency
from src.database import BegunSession
from src.database.tables import create_tables, drop_tables, UserTable

from .lib.queries import insert_user
from .lib.consts import USER
from .database.lib.consts import POSTGRESQL_CONTAINER_IMAGE, POSTGRESQL_CONTAINER_HEALTHCHECK


@pytest.fixture(name="database_container", scope="session")
def database_container_fixture() -> Iterator[PostgresContainer]:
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


@pytest.fixture(name="engine_url", scope="session")
def engine_url_fixture(database_container: PostgresContainer) -> str:
    return database_container.get_connection_url()


@pytest.fixture(name="engine", scope="session")
def engine_fixture(engine_url: str) -> Iterator[Engine]:
    engine = create_engine(engine_url, future=True)
    create_tables(engine)
    yield engine
    drop_tables(engine)


@pytest.fixture(name="session")
def session_fixture(engine: Engine) -> Iterator[BegunSession]:
    connection = engine.connect()
    transaction = connection.begin()
    session = BegunSession(bind=connection)

    @event.listens_for(session, "after_transaction_end")
    def restart_savepoint(session_: BegunSession, transaction_: SessionTransaction) -> None:
        if transaction_.nested and transaction_._parent and not transaction_._parent.is_active:
            session_.begin_nested()

    session.begin_nested()
    try:
        yield session
    finally:
        transaction.rollback()
        session.close()
        connection.close()


@pytest.fixture(name="user")
def user_fixture(session: BegunSession) -> UserTable:
    return insert_user(session, USER)


@pytest.fixture(name="unauthenticated_client")
def unauthenticated_client_fixture(session: BegunSession) -> Iterator[TestClient]:
    def get_session_override() -> BegunSession:
        return session

    app.dependency_overrides[get_session_dependency] = get_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


@pytest.fixture(name="client")
def client_fixture(session: BegunSession, user: UserTable) -> Iterator[TestClient]:
    def get_session_override() -> BegunSession:
        return session

    def get_user_override() -> UserTable:
        return user

    app.dependency_overrides[get_session_dependency] = get_session_override
    app.dependency_overrides[get_user_dependency] = get_user_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()
