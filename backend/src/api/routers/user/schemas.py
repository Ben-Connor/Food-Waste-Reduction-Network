from ...lib.schemas import APISchema, UserAPIOutputSchema
from sqlmodel import Field


class PatchUserRequestSchema(APISchema):
    username: str | None = None
    image: str | None = None


class PatchUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class GetUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class GetPublicUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class PostUserRatingRequestSchema(APISchema):
    rating: int = Field(ge=1, le=5)


class PostUserRatingResponseSchema(APISchema):
    target_user: UserAPIOutputSchema
