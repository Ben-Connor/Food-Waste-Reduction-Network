from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel, Column
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import String

from .lib.consts import Allergen, ListingCategory, ListingStatus


class Listing(SQLModel):
    title: str = Field(index=True)
    description: str
    category: ListingCategory = Field(index=True)
    quantity_description: str
    approximate_location: str = Field(index=True)
    pickup_instructions: str | None = None
    expiry_date: datetime = Field(sa_column=Column(DateTime(timezone=True), index=True))
    status: ListingStatus = Field(default=ListingStatus.AVAILABLE, index=True)
    allergens: list[Allergen] = Field(sa_column=Column(ARRAY(String)))
    allergen_notes: str | None = None
    dietary_info: str | None = None
    image_url: str
    safety_questionnaire_completed: bool = False
    reserved_by: int | None = None
