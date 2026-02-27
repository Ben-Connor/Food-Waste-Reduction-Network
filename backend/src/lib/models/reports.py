from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel, Column
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import String


class Report(SQLModel):

    #reporter_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    listing_id: int = Field(foreign_key="listing.id", index=True, ondelete="CASCADE")
    reason: str

