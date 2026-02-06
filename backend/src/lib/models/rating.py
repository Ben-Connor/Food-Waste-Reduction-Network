from __future__ import annotations

from datetime import datetime, timezone
from uuid import UUID

from sqlmodel import Field, SQLModel
from sqlalchemy import DateTime


class Rating(SQLModel):
    rater_id: UUID = Field(
        index=True,
    )
    rated_user_id: UUID = Field(
        index=True,
    )
    score: int = Field(
        ge=1,
        le=5,
    )

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_type=DateTime(timezone=True),  # type: ignore[call-overload]
        nullable=False,
    )
