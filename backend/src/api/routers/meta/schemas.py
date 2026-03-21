from ...lib.schemas import APISchema


class GetIsHealthyResponseSchema(APISchema):
    is_healthy: bool


class CategoryCount(APISchema):
    category: str
    count: int


class StatusCount(APISchema):
    status: str
    count: int


class GetStatsResponseSchema(APISchema):
    total_listings: int
    total_collected: int
    total_users: int
    total_reports: int
    listings_by_category: list[CategoryCount]
    listings_by_status: list[StatusCount]
