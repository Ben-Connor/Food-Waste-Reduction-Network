from .lib import api_output_schema
from .schemas import APISchema
from ....lib.models.update_models import RatingUpdateModel
from ....lib.models.lib.types import ExcludedField
from ....database.tables import RatingTable


@api_output_schema(RatingTable)
class RatingAPIOutputSchema(APISchema):
    pass


class RatingAPIUpdateSchema(RatingUpdateModel, APISchema):
    rater_id: ExcludedField = None
    rated_user_id: ExcludedField = None
