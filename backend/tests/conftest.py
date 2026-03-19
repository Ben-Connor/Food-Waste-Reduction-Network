from typing import Iterator

import pytest
from testcontainers.postgres import PostgresContainer
from docker.errors import APIError
from fastapi.testclient import TestClient
from fastapi import Request
from sqlmodel import create_engine
from sqlalchemy import Engine, event, text
from sqlalchemy.orm import SessionTransaction

from src.configuration.configuration import CONFIGURATION
from src.database import BegunSession
from src.database.tables import UserTable, AuthenticationSessionTable, ListingTable
from src.api.lib.schemas import RequestSessionSchema
from src.api import app
from src.api.lib.dependencies import (
    get_session_dependency,
    get_user_dependency,
    get_request_session,
)
from src.database.tables import create_tables, drop_tables

from .lib.queries import insert_user, insert_authentication_session, insert_listing
from .lib.consts import USER_001, AUTHENTICATION_SESSION, LISTING_001
from .database.lib.consts import (
    POSTGRESQL_CONTAINER_IMAGE,
    POSTGRESQL_CONTAINER_HEALTHCHECK,
)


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
    url = database_container.get_connection_url()
    CONFIGURATION.DATABASE_URL = url
    return url


@pytest.fixture(name="engine", scope="session")
def engine_fixture(engine_url: str) -> Iterator[Engine]:
    engine = create_engine(engine_url, future=True)
    create_tables(engine)
    with engine.connect() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS cube"))
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS earthdistance"))
        conn.commit()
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
    return insert_user(session, USER_001)


@pytest.fixture(name="authentication_session")
def authentication_session_fixture(
    session: BegunSession, user: UserTable
) -> AuthenticationSessionTable:
    return insert_authentication_session(session, AUTHENTICATION_SESSION, user_id=user.id)


@pytest.fixture(name="listing")
def listing_fixture(session: BegunSession, user: UserTable) -> ListingTable:
    return insert_listing(session, LISTING_001, lister_id=user.id)


@pytest.fixture(name="unauthenticated_client")
def unauthenticated_client_fixture(session: BegunSession) -> Iterator[TestClient]:
    def get_session_override() -> BegunSession:
        return session

    def get_request_session_override() -> None:
        return None

    app.dependency_overrides[get_session_dependency] = get_session_override
    app.dependency_overrides[get_request_session] = get_request_session_override
    client = TestClient(app)
    yield client
    app.dependency_overrides.clear()


@pytest.fixture(name="client")
def client_fixture(
    session: BegunSession,
    user: UserTable,
    authentication_session: AuthenticationSessionTable,
) -> Iterator[TestClient]:
    def get_session_override() -> BegunSession:
        return session

    def get_user_override() -> UserTable:
        return user

    def get_request_session_override() -> RequestSessionSchema:
        return RequestSessionSchema(
            session_id=authentication_session.id,
            expires_at=authentication_session.expires_at,
        )

    app.dependency_overrides[get_session_dependency] = get_session_override
    app.dependency_overrides[get_user_dependency] = get_user_override
    app.dependency_overrides[get_request_session] = get_request_session_override

    SETUP_PATH = "/_internal_setup_session"

    def setup_session_endpoint(request: Request) -> None:
        RequestSessionSchema.mutate_cookie(
            request.session,
            session_id=authentication_session.id,
            expires_at=authentication_session.expires_at,
        )

    app.add_api_route(SETUP_PATH, setup_session_endpoint, methods=["GET"])

    with TestClient(app, base_url="https://testserver") as client:
        client.get(SETUP_PATH)
        yield client

    app.router.routes = [
        route for route in app.router.routes if getattr(route, "path", None) != SETUP_PATH
    ]
    app.dependency_overrides.clear()
