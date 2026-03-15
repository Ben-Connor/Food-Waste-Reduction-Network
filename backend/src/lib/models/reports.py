from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel, Column
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import String


class Report(SQLModel):

    # include reporter_id in the base model so serialisation and
    # validation can be performed if this type is ever re-used outside of
    # the concrete table class. the router itself still sets the field
    # explicitly when creating a new report.
    reporter_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    listing_id: int = Field(foreign_key="listings.id", index=True, ondelete="CASCADE")
    reason: str

