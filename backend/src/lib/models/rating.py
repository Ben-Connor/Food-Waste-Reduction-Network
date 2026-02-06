from __future__ import annotations

from sqlmodel import Field, SQLModel


class Rating(SQLModel):
    rater_id: int = Field(
        index=True,
    )
    rated_user_id: int = Field(
        index=True,
    )
    score: int = Field(
        ge=1,
        le=5,
    )
