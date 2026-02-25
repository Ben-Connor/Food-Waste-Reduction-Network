from datetime import datetime

from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import UserTable, RatingTable


@api_output_schema(UserTable)
class UserAPIOutputSchema(APISchema):
    pass


class UserAPIUpdateSchema(APISchema):
    email_verified: datetime | None = None
    is_active: bool | None = None
    reputation_score: float | None = None


@api_output_schema(RatingTable)
class RatingAPIOutputSchema(APISchema):
    pass


class RatingAPIUpdateSchema(APISchema):
    score: int | None = None
