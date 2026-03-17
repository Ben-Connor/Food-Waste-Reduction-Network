from __future__ import annotations

from sqlmodel import Field, SQLModel


class Report(SQLModel):
    reporter_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    listing_id: int = Field(foreign_key="listings.id", index=True, ondelete="CASCADE")
    reason: str
