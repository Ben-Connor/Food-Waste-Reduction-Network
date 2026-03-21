from __future__ import annotations

from typing import ClassVar, cast, Any
from dataclasses import dataclass
from abc import abstractmethod, ABC

from authlib.integrations.starlette_client import (
    OAuth,
    StarletteOAuth1App,
    StarletteOAuth2App,
)
from fastapi import Request
from httpx import Response
from starlette.responses import RedirectResponse

from ...configuration import CONFIGURATION
from ..oauth_user import OAuthUser
from ..oauth_user.lib.schemas import OAuthUserSchema
from .lib.consts import AuthlibProviderName


@dataclass(slots=True)
class OAuthProvider[TUserSchema: OAuthUserSchema, TUser: OAuthUser[TUserSchema]](ABC):  # type: ignore[name-defined]
    _OAUTH: ClassVar[OAuth] = OAuth(CONFIGURATION.starlette_configuration())  # type: ignore[no-untyped-call]

    @property
    @abstractmethod
    def name(self) -> AuthlibProviderName: ...

    @property
    @abstractmethod
    def client_id(self) -> str: ...

    @property
    @abstractmethod
    def client_secret(self) -> str: ...

    @property
    @abstractmethod
    def authorization_url(self) -> str: ...

    @property
    @abstractmethod
    def access_token_url(self) -> str: ...

    @property
    def user_url(self) -> str | None:
        return None

    @property
    def user_emails_url(self) -> str | None:
        return None

    @property
    def scopes(self) -> list[str]:
        return []

    def __post_init__(self) -> None:
        self._OAUTH.register(  # type: ignore[no-untyped-call]
            name=self.name,
            client_id=self.client_id,
            client_secret=self.client_secret,
            authorize_url=self.authorization_url,
            authorize_params=None,
            authorize_state=CONFIGURATION.SESSION_MIDDLEWARE_SECRET_KEY,
            access_token_url=self.access_token_url,
            refresh_token_url=None,
            client_kwargs={"scope": " ".join(self.scopes)},
        )

    @property
    def _app(self) -> StarletteOAuth1App | StarletteOAuth2App:
        return cast(StarletteOAuth1App | StarletteOAuth2App, getattr(self._OAUTH, self.name))

    async def authorized_redirect(self, request: Request) -> RedirectResponse:
        return cast(RedirectResponse, await self._app.authorize_redirect(request))  # type: ignore[no-untyped-call]

    @abstractmethod
    def build_oauth_user(
        self, schema: dict[str, Any], emails: list[dict[str, Any]] | None = None
    ) -> TUser: ...

    async def get_oauth_user(self, request: Request) -> TUser:
        token = await self._app.authorize_access_token(request)  # type: ignore[no-untyped-call]
        if self.user_url is None:
            return self.build_oauth_user(token["userinfo"])
        response = cast(Response, await self._app.get(self.user_url, token=token))  # type: ignore[no-untyped-call]
        user_data = response.json()
        emails: list[dict[str, Any]] | None = None
        if self.user_emails_url is not None:
            emails_response = cast(
                Response,
                await self._app.get(self.user_emails_url, token=token),  # type: ignore[no-untyped-call]
            )
            emails = emails_response.json()
        return self.build_oauth_user(user_data, emails)
