from ...lib.schemas import APISchema, UserAPIOutputSchema


class PatchUserRequestSchema(APISchema):
    username: str | None = None
    image: str | None = None


class PatchUserResponseSchema(APISchema):
    user: UserAPIOutputSchema


class GetUserResponseSchema(APISchema):
    user: UserAPIOutputSchema
