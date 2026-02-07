from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel
from sqlalchemy import DateTime

from .lib.consts import ListingCategory, ListingStatus


class Listing(SQLModel):
    """Base model for food listings"""

    title: str = Field(min_length=3, max_length=200, index=True)
    description: str = Field(min_length=10, max_length=2000)
    category: ListingCategory = Field(index=True)

    quantity_description: str = Field(max_length=100)

    approximate_location: str = Field(max_length=500, index=True)
    pickup_instructions: str | None = Field(default=None, max_length=1000, nullable=True)

    expiry_date: datetime = Field(sa_type=DateTime(timezone=True), index=True)  # type: ignore[call-overload]

    status: ListingStatus = Field(default=ListingStatus.AVAILABLE, index=True)

    allergen_info: str = Field(max_length=500)
    dietary_info: str | None = Field(default=None, max_length=500, nullable=True)

    image_url: str = Field(max_length=500)

    safety_questionnaire_completed: bool = Field(default=False)
