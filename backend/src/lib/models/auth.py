from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel
from sqlalchemy import DateTime

from .lib.consts import OAuthProviderName


class User(SQLModel):
    username: str = Field(index=True)
    email: str = Field(unique=True, index=True)
    email_verified: datetime | None = Field(nullable=True, sa_type=DateTime(timezone=True))  # type: ignore[call-overload]
    image: str | None = Field(nullable=True)
    is_active: bool = Field(default=True)
    reputation_score: float | None = Field(default=None, nullable=True)


class OAuthAccount(SQLModel):
    provider: OAuthProviderName = Field(index=True)
    provider_id: str = Field(unique=True)


class AuthenticationSession(SQLModel):
    expires_at: datetime = Field(sa_type=DateTime(timezone=True))  # type: ignore[call-overload]
