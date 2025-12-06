from __future__ import annotations

from dataclasses import dataclass

from .lib.schemas import DiscordUserSchema
from .oauth_user import OAuthUser


@dataclass(slots=True)
class DiscordUser(OAuthUser[DiscordUserSchema]):
    @property
    def email(self) -> str | None:
        return self.schema.email

    @property
    def username(self) -> str | None:
        return self.schema.username

    @property
    def image(self) -> str | None:
        return self.schema.avatar
