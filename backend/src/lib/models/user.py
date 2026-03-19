from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel
from sqlalchemy import DateTime


class User(SQLModel):
    username: str = Field(index=True)
    email: str = Field(unique=True, index=True)
    email_verified: datetime | None = Field(nullable=True, sa_type=DateTime(timezone=True))  # type: ignore[call-overload]
    image: str | None = Field(nullable=True)
    is_active: bool = Field(default=True)
    is_admin: bool = Field(default=False)
    reputation_score: float | None = Field(default=None, nullable=True)


class Rating(SQLModel):
    rating: int = Field(ge=1, le=5)
