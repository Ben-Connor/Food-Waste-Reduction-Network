from __future__ import annotations

from datetime import datetime

from sqlmodel import Field, SQLModel, Column
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy import String

from .lib.consts import Allergen, DietaryCategory, ListingCategory, ListingStatus


class Listing(SQLModel):
    title: str = Field(index=True)
    description: str
    category: ListingCategory = Field(index=True)
    quantity_description: str
    postcode: str = Field(index=True)
    pickup_instructions: str = ""
    expiry_date: datetime = Field(sa_column=Column(DateTime(timezone=True), index=True))
    status: ListingStatus = Field(default=ListingStatus.AVAILABLE, index=True)
    allergens: list[Allergen] = Field(sa_column=Column(ARRAY(String)))
    allergen_notes: str = ""
    dietary_categories: list[DietaryCategory] = Field(sa_column=Column(ARRAY(String), default=[]))
    image_url: str | None = None
    safety_questionnaire_completed: bool = False
    reserved_by: int | None = None
    latitude: float | None = None
    longitude: float | None = None
    is_hidden: bool = False
    report_count: int = 0
