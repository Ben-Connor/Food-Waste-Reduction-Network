from ...lib.schemas import APISchema, UserAPIOutputSchema
from sqlmodel import Field


class PatchUserRequestSchema(APISchema):
    username: str | None = None
    image: str | None = None


class PatchUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class GetUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class PostUserRatingRequestSchema(APISchema):
    rated_id: int
    score: int = Field(..., ge=1, le=5)


class PostUserRatingResponseSchema(APISchema):
    target_user: UserAPIOutputSchema
    new_average: float
