from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from ..oauth_user import DiscordUser
from ..oauth_user.lib.schemas import DiscordUserSchema
from .oauth_provider import OAuthProvider
from .lib.consts import AuthlibProviderName
from ...configuration import CONFIGURATION


@dataclass(slots=True)
class DiscordProvider(OAuthProvider[DiscordUserSchema, DiscordUser]):
    @property
    def name(self) -> AuthlibProviderName:
        return AuthlibProviderName.DISCORD

    @property
    def client_id(self) -> str:
        return CONFIGURATION.DISCORD_CLIENT_ID

    @property
    def client_secret(self) -> str:
        return CONFIGURATION.DISCORD_CLIENT_SECRET

    @property
    def authorization_url(self) -> str:
        return "https://discord.com/oauth2/authorize"

    @property
    def access_token_url(self) -> str:
        return "https://discord.com/api/oauth2/token"

    @property
    def user_url(self) -> str | None:
        return "https://discord.com/api/users/@me"

    @property
    def scopes(self) -> list[str]:
        return ["identify", "email"]

    def build_oauth_user(
        self, schema: dict[str, Any], emails: list[dict[str, Any]] | None = None
    ) -> DiscordUser:
        return DiscordUser(DiscordUserSchema.model_validate(schema, from_attributes=False))


DISCORD = DiscordProvider()
