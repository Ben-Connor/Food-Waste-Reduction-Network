from __future__ import annotations

from dataclasses import dataclass

from .lib.schemas import GithubUserSchema
from .oauth_user import OAuthUser


@dataclass(slots=True)
class GithubUser(OAuthUser[GithubUserSchema]):
    @property
    def email(self) -> str | None:
        return self.schema.email

    @property
    def username(self) -> str | None:
        return self.schema.name or self.schema.login

    @property
    def image(self) -> str | None:
        return self.schema.avatar_url
