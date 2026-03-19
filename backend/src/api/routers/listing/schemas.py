import re
from enum import StrEnum

from pydantic import field_validator

from ...lib.schemas import APISchema, ListingAPIOutputSchema
from datetime import datetime
from ....lib.models.lib.consts import (
    Allergen,
    DietaryCategory,
    ListingCategory,
    ListingStatus,
)

_UK_POSTCODE_PATTERN = re.compile(r"^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$", re.IGNORECASE)


class ListingFilterOptions(StrEnum):
    IS_AVAILABLE = "is_available"


class GetListingsQueryParameters(APISchema):
    filters: list[ListingFilterOptions] = []
    lister_id: int | None = None
    reserved_by: int | None = None
    latitude: float | None = None
    longitude: float | None = None
    radius_miles: float | None = None


class GetListingsResponseSchema(APISchema):
    listings: list[ListingAPIOutputSchema]


class PatchListingRequestSchema(APISchema):
    title: str | None = None
    description: str | None = None
    category: ListingCategory | None = None
    quantity_description: str | None = None
    postcode: str | None = None
    pickup_instructions: str | None = None
    status: ListingStatus | None = None
    expiry_date: datetime | None = None
    allergens: list[Allergen] | None = None
    allergen_notes: str | None = None
    dietary_categories: list[DietaryCategory] | None = None
    image_url: str | None = None

    @field_validator("expiry_date")
    @classmethod
    def expiry_date_must_be_in_future(cls, value: datetime | None) -> datetime | None:
        from ....lib import now

        if value is not None and value < now():
            raise ValueError("Expiry date must be in the future.")
        return value

    @field_validator("postcode")
    @classmethod
    def postcode_must_be_valid(cls, value: str | None) -> str | None:
        if value is not None and not _UK_POSTCODE_PATTERN.match(value.strip()):
            raise ValueError("Must be a valid UK postcode (e.g. BA2 7AY).")
        return value.strip().upper() if value is not None else None


class PatchListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class GetListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class PostListingRequestSchema(APISchema):
    title: str
    description: str
    category: ListingCategory
    quantity_description: str
    postcode: str
    pickup_instructions: str | None = None
    expiry_date: datetime
    allergens: list[Allergen]
    allergen_notes: str | None = None
    dietary_categories: list[DietaryCategory] | None = None
    image_url: str | None = None
    safety_questionnaire_completed: bool = False

    @field_validator("expiry_date")
    @classmethod
    def expiry_date_must_be_in_future(cls, value: datetime) -> datetime:
        from ....lib import now

        if value < now():
            raise ValueError("Expiry date must be in the future.")
        return value

    @field_validator("postcode")
    @classmethod
    def postcode_must_be_valid(cls, value: str) -> str:
        if not _UK_POSTCODE_PATTERN.match(value.strip()):
            raise ValueError("Must be a valid UK postcode (e.g. BA2 7AY).")
        return value.strip().upper()


class PostListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class DeleteListingResponseSchema(APISchema):
    listing_id: int


class ReserveListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class CollectListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema
