from datetime import datetime

from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import ListingTable
from ....lib.models.lib.consts import (
    Allergen,
    DietaryCategory,
    ListingCategory,
    ListingStatus,
)


@api_output_schema(ListingTable)
class ListingAPIOutputSchema(APISchema):
    pass


class ListingAPIUpdateSchema(APISchema):
    title: str | None = None
    description: str | None = None
    category: ListingCategory | None = None
    quantity_description: str | None = None
    approximate_location: str | None = None
    pickup_instructions: str | None = None
    expiry_date: datetime | None = None
    status: ListingStatus | None = None
    allergens: list[Allergen] | None = None
    allergen_notes: str | None = None
    dietary_categories: list[DietaryCategory] | None = None
    image_url: str | None = None
