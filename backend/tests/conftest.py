from typing import Iterator
from datetime import datetime, timedelta, timezone
from dataclasses import dataclass, field

import pytest
from testcontainers.postgres import PostgresContainer
from docker.errors import APIError
from fastapi.testclient import TestClient
from fastapi import Request
from sqlmodel import create_engine
from sqlalchemy import Engine, event
from sqlalchemy.orm import SessionTransaction

from src.database import BegunSession
from src.database.tables import AuthenticationSessionTable, UserTable
from src.api.lib.schemas import RequestSessionSchema

from src.api import app
from src.api.lib.dependencies import get_session_dependency, get_user_dependency
from src.database.tables import create_tables, drop_tables

from .lib.queries import insert_user
from .lib.consts import USER
from .database.lib.consts import POSTGRESQL_CONTAINER_IMAGE, POSTGRESQL_CONTAINER_HEALTHCHECK

SECRET_KEY = "super-secret-key"


@dataclass(slots=True)
class MockRequest(dict):
    session: dict = field(default_factory=dict, init=False)

    def __getattr__(self, key):
        try:
            return self[key]
        except KeyError:
            raise AttributeError(key)

    def __setattr__(self, key, value):
        self[key] = value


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

    auth_session = AuthenticationSessionTable(
        user_id=user.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=1),
    )
    session.add(auth_session)
    session.commit()
    session.refresh(auth_session)

    SETUP_PATH = "/_internal_setup_session"

    async def setup_session_endpoint(request: Request):
        # 1. Pass the REQUEST, not the session dict
        RequestSessionSchema.mutate_cookie(
            request.session,
            session_id=str(auth_session.id),
            expires_at=auth_session.expires_at,
        )
        return {"message": "session initialized"}

    app.add_api_route(SETUP_PATH, setup_session_endpoint, methods=["GET"])

    # 2. Use HTTPS base_url to ensure Secure cookies are preserved
    with TestClient(app, base_url="https://testserver") as client:
        # Prime the cookie jar
        response = client.get(SETUP_PATH)
        assert "session" in response.cookies, "Cookie was not set!"

        # Yield the authenticated client
        yield client

    # Clean up route...

    # E. Cleanup: Remove the temporary route so it doesn't leak into tests
    # We filter the routes list to remove the one we just added
    app.router.routes = [r for r in app.router.routes if getattr(r, "path", None) != SETUP_PATH]

    app.dependency_overrides.clear()
