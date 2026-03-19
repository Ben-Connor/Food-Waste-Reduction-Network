from unittest.mock import AsyncMock, MagicMock

from fastapi import status
from fastapi.responses import RedirectResponse
from fastapi.testclient import TestClient
from sqlmodel import select
from pytest import MonkeyPatch

from src.database import BegunSession
from src.api.routers.auth.consts import LOGIN_REDIRECT_URL, LOGOUT_REDIRECT_URL
from src.database.tables import AuthenticationSessionTable, UserTable
from src.lib.models.lib.consts import OAuthProviderName
from src.auth import OAUTH_PROVIDER_LOOKUP, OAuthProvider


def test_logout(
    client: TestClient,
    session: BegunSession,
    authentication_session: AuthenticationSessionTable,
) -> None:
    response = client.get("api/v1/auth/logout", follow_redirects=False)

    assert response.status_code == status.HTTP_302_FOUND
    assert response.headers["location"] == LOGOUT_REDIRECT_URL

    assert session.get(AuthenticationSessionTable, authentication_session.id) is None


def test_get_oauth_redirect_unauthenticated(
    unauthenticated_client: TestClient, monkeypatch: MonkeyPatch
) -> None:
    provider_name = OAuthProviderName.DISCORD
    mock_provider = AsyncMock(spec=OAuthProvider)
    mock_provider.authorized_redirect.return_value = RedirectResponse(
        url="http://external-provider.com/auth", status_code=status.HTTP_302_FOUND
    )
    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    unauthenticated_client.get(f"api/v1/auth/{provider_name.value}", follow_redirects=False)
    assert mock_provider.authorized_redirect.called


def test_get_oauth_redirect(client: TestClient, monkeypatch: MonkeyPatch) -> None:
    provider_name = OAuthProviderName.DISCORD
    mock_provider = AsyncMock()
    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    response = client.get(f"api/v1/auth/{provider_name.value}", follow_redirects=False)

    assert response.status_code == status.HTTP_302_FOUND
    assert response.headers["location"] == LOGIN_REDIRECT_URL

    assert not mock_provider.authorized_redirect.called


def test_get_oauth_callback(
    unauthenticated_client: TestClient,
    session: BegunSession,
    user: UserTable,
    monkeypatch: MonkeyPatch,
) -> None:
    provider_name = OAuthProviderName.DISCORD
    mock_oauth_user = MagicMock()
    mock_oauth_user.link.return_value = user
    mock_provider = AsyncMock()
    mock_provider.get_oauth_user.return_value = mock_oauth_user
    monkeypatch.setitem(OAUTH_PROVIDER_LOOKUP, provider_name, mock_provider)

    response = unauthenticated_client.get(
        f"api/v1/auth/{provider_name.value}/callback", follow_redirects=False
    )

    assert response.status_code == status.HTTP_302_FOUND
    assert response.headers["location"] == LOGIN_REDIRECT_URL

    stmt = select(AuthenticationSessionTable).where(AuthenticationSessionTable.user_id == user.id)
    authentication_session = session.exec(stmt).first()

    assert authentication_session is not None
    assert authentication_session.user_id == user.id
