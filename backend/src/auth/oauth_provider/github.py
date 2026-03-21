from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from ..oauth_user import GithubUser
from ..oauth_user.lib.schemas import GithubUserSchema
from .oauth_provider import OAuthProvider
from .lib.consts import AuthlibProviderName
from ...configuration import CONFIGURATION


@dataclass(slots=True)
class GithubProvider(OAuthProvider[GithubUserSchema, GithubUser]):
    @property
    def name(self) -> AuthlibProviderName:
        return AuthlibProviderName.GITHUB

    @property
    def client_id(self) -> str:
        return CONFIGURATION.GH_CLIENT_ID

    @property
    def client_secret(self) -> str:
        return CONFIGURATION.GH_CLIENT_SECRET

    @property
    def authorization_url(self) -> str:
        return "https://github.com/login/oauth/authorize"

    @property
    def access_token_url(self) -> str:
        return "https://github.com/login/oauth/access_token"

    @property
    def user_url(self) -> str | None:
        return "https://api.github.com/user"

    @property
    def user_emails_url(self) -> str | None:
        return "https://api.github.com/user/emails"

    @property
    def scopes(self) -> list[str]:
        return ["read:user", "user:email"]

    def build_oauth_user(
        self, schema: dict[str, Any], emails: list[dict[str, Any]] | None = None
    ) -> GithubUser:
        if schema.get("email") is None and emails:
            primary_email = next(
                (e["email"] for e in emails if e.get("primary") and e.get("verified")),
                None,
            )
            if primary_email is not None:
                schema["email"] = primary_email
        print(schema)
        return GithubUser(GithubUserSchema.model_validate(schema, from_attributes=False))


GITHUB = GithubProvider()
