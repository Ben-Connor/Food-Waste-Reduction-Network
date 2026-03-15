from enum import StrEnum


from ...lib.schemas import APISchema, ListingAPIOutputSchema
from datetime import datetime
from ....lib.models.lib.consts import Allergen, ListingCategory, ListingStatus


class ListingFilterOptions(StrEnum):
    IS_AVAILABLE = "is_available"


class GetListingsQueryParameters(APISchema):
    filters: list[ListingFilterOptions] = []
    lister_id: int | None = None
    reserved_by: int | None = None


class GetListingsResponseSchema(APISchema):
    listings: list[ListingAPIOutputSchema]


class PatchListingRequestSchema(APISchema):
    title: str | None = None
    description: str | None = None
    category: ListingCategory | None = None
    quantity_description: str | None = None
    approximate_location: str | None = None
    pickup_instructions: str | None = None
    status: ListingStatus | None = None
    allergens: list[Allergen] | None = None
    allergen_notes: str | None = None
    dietary_info: str | None = None
    image_url: str | None = None


class PatchListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class GetListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class PostListingRequestSchema(APISchema):
    title: str
    description: str
    category: ListingCategory
    quantity_description: str
    approximate_location: str
    pickup_instructions: str | None = None
    expiry_date: datetime
    allergens: list[Allergen]
    allergen_notes: str | None = None
    dietary_info: str | None = None
    image_url: str | None = None
    safety_questionnaire_completed: bool = False


class PostListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class DeleteListingResponseSchema(APISchema):
    listing_id: int


class ReserveListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema


class CollectListingResponseSchema(APISchema):
    listing: ListingAPIOutputSchema
