from ...lib.schemas import APISchema, ListingAPIOutputSchema
from ....lib.models.lib.consts import Allergen, ListingCategory, ListingStatus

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
