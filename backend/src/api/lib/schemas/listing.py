from datetime import datetime

from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import ListingTable


@api_output_schema(ListingTable)
class ListingAPIOutputSchema(APISchema):
    pass


class ListingAPIUpdateModel(SQLModel):
    """Model for updating a listing (partial updates allowed)"""

    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = Field(default=None, min_length=10, max_length=2000)
    category: ListingCategory | None = None
    quantity_description: str | None = Field(default=None, max_length=100)
    approximate_location: str | None = Field(default=None, max_length=500)
    pickup_instructions: str | None = Field(default=None, max_length=1000)
    expiry_date: datetime | None = None
    status: ListingStatus | None = None
    allergens: list[Allergen] | None = None
    allergen_notes: str | None = Field(default=None, max_length=500)
    dietary_info: str | None = Field(default=None, max_length=500)
    image_url: str | None = Field(default=None, max_length=500)
