from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel, Column
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import String

from .lib.consts import Allergen, ListingCategory, ListingStatus


class Listing(SQLModel):
    """Base model for food listings"""

    title: str = Field(min_length=3, max_length=200, index=True)
    description: str = Field(min_length=10, max_length=2000)
    category: ListingCategory = Field(index=True)

    quantity_description: str = Field(max_length=100)

    approximate_location: str = Field(max_length=500, index=True)
    pickup_instructions: str | None = Field(default=None, max_length=1000, nullable=True)

    expiry_date: datetime = Field(sa_column=Column(DateTime(timezone=True), index=True))

    status: ListingStatus = Field(default=ListingStatus.AVAILABLE, index=True)

    allergens: list[Allergen] = Field(sa_column=Column(ARRAY(String)), min_length=1)
    allergen_notes: str | None = Field(default=None, max_length=500, nullable=True)

    dietary_info: str | None = Field(default=None, max_length=500, nullable=True)

    image_url: str = Field(max_length=500)

    safety_questionnaire_completed: bool = Field(default=False)
