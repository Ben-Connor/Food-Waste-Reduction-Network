from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel
from sqlalchemy import DateTime

from .lib.consts import OAuthProviderName


class OAuthAccount(SQLModel):
    provider: OAuthProviderName = Field(index=True)
    provider_id: str = Field(unique=True)


class AuthenticationSession(SQLModel):
    expires_at: datetime = Field(sa_type=DateTime(timezone=True))  # type: ignore[call-overload]
