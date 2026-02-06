from __future__ import annotations

from datetime import datetime

from sqlmodel import SQLModel

from ..lib.consts import OAuthProviderName


class UserUpdateModel(SQLModel):
    username: str | None = None
    email: str | None = None
    email_verified: datetime | None = None
    image: str | None = None
    is_active: bool | None = None
    reputation_score: float | None = None


class OAuthAccountUpdateModel(SQLModel):
    provider: OAuthProviderName | None = None
    provider_id: str | None = None


class AuthenticationSessionUpdateModel(SQLModel):
    expires_at: datetime | None = None
