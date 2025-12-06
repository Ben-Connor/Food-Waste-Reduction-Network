from ...lib.schemas import APISchema


class GetIsHealthyResponseSchema(APISchema):
    is_healthy: bool
