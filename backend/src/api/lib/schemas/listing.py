from .lib import api_output_schema
from .schemas import APISchema
from ....lib.models.update_models import ListingUpdateModel
from ....lib.models.lib.types import ExcludedField
from ....database.tables import ListingTable

@api_output_schema(ListingTable)
class ListingAPIOutputSchema(APISchema):
    approximate_location: ExcludedField = None


class ListingAPIUpdateSchema(ListingUpdateModel, APISchema):
    pass
