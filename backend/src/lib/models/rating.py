from __future__ import annotations

from sqlmodel import Field, SQLModel


class Rating(SQLModel):
    rating: int = Field(ge=1, le=5)
