from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock

from fastapi import status
from fastapi.responses import RedirectResponse
from fastapi.testclient import TestClient
from sqlmodel import select

from src.database import BegunSession
from src.api.routers.auth.consts import LOGIN_REDIRECT_URL, LOGOUT_REDIRECT_URL
from src.database.tables import AuthenticationSessionTable, UserTable
from src.lib.models.lib.consts import OAuthProviderName
from src.auth import OAUTH_PROVIDER_LOOKUP

from src.api.lib.dependencies import get_request_session
from src.api.lib.schemas import RequestSessionSchema


def test_logout(
    client: TestClient,
    session: BegunSession,
    user: UserTable,
) -> None:
    # 1. Setup DB State
    auth_session = AuthenticationSessionTable(
        user_id=user.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=1),
    )
    session.add(auth_session)
    session.commit()
    session.refresh(auth_session)

    # 2. Override Dependency to simulate logged-in user
    session_schema = RequestSessionSchema(
        session_id=auth_session.id, expires_at=auth_session.expires_at
    )
    client.app.dependency_overrides[get_request_session] = lambda: session_schema

    try:
        response = client.get("api/v1/auth/logout", follow_redirects=False)

        assert response.status_code == status.HTTP_302_FOUND
        assert response.headers["location"] == LOGOUT_REDIRECT_URL

        # 3. Verify Deletion
        session.expire_all()
        deleted_session = session.get(AuthenticationSessionTable, auth_session.id)
        assert deleted_session is None
    finally:
        # Clean up overrides
        del client.app.dependency_overrides[get_request_session]


def test_get_oauth_redirect_unauthenticated(
    unauthenticated_client: TestClient,
    monkeypatch,
) -> None:
    provider_name = list(OAuthProviderName)[0]

    # 1. Override Dependency to return None (Simulate logged out)
    unauthenticated_client.app.dependency_overrides[get_request_session] = lambda: None

    # 2. Mock Provider
    mock_provider = AsyncMock()
    # Return a real Response object so FastAPI doesn't freak out
    mock_provider.authorized_redirect.return_value = RedirectResponse(
        url="http://external-provider.com/auth", status_code=status.HTTP_302_FOUND
    )

    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    try:
        unauthenticated_client.get(f"api/v1/auth/{provider_name.value}", follow_redirects=False)
        assert mock_provider.authorized_redirect.called
    finally:
        del unauthenticated_client.app.dependency_overrides[get_request_session]


def test_get_oauth_redirect(
    client: TestClient,
    session: BegunSession,
    user: UserTable,
    monkeypatch,
) -> None:
    provider_name = list(OAuthProviderName)[0]

    # 1. Setup DB State
    auth_session = AuthenticationSessionTable(
        user_id=user.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=1),
    )
    session.add(auth_session)
    session.commit()
    session.refresh(auth_session)

    # 2. Override Dependency to simulate logged-in user
    # This ensures "request_session" is NOT None in the endpoint
    session_schema = RequestSessionSchema(
        session_id=auth_session.id, expires_at=auth_session.expires_at
    )
    client.app.dependency_overrides[get_request_session] = lambda: session_schema

    mock_provider = AsyncMock()
    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    try:
        response = client.get(f"api/v1/auth/{provider_name.value}", follow_redirects=False)

        # Should redirect to LOGIN_REDIRECT_URL (already logged in)
        assert response.status_code == status.HTTP_302_FOUND
        assert response.headers["location"] == LOGIN_REDIRECT_URL

        # Ensure we did NOT call the external provider
        assert not mock_provider.authorized_redirect.called
    finally:
        del client.app.dependency_overrides[get_request_session]


def test_get_oauth_callback(
    client: TestClient,
    session: BegunSession,
    user: UserTable,
    monkeypatch,
) -> None:
    provider_name = list(OAuthProviderName)[0]

    # Callback usually happens when logged out, or session exists but is irrelevant
    client.app.dependency_overrides[get_request_session] = lambda: None

    mock_oauth_user = MagicMock()
    mock_oauth_user.link.return_value = user

    mock_provider = AsyncMock()
    mock_provider.get_oauth_user.return_value = mock_oauth_user

    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    try:
        response = client.get(f"api/v1/auth/{provider_name.value}/callback", follow_redirects=False)

        assert response.status_code == status.HTTP_302_FOUND
        assert response.headers["location"] == LOGIN_REDIRECT_URL

        statement = select(AuthenticationSessionTable).where(
            AuthenticationSessionTable.user_id == user.id
        )
        auth_session = session.exec(statement).first()

        assert auth_session is not None
        assert auth_session.user_id == user.id
    finally:
        del client.app.dependency_overrides[get_request_session]
