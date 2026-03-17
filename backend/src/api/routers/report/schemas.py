from ...lib.schemas import APISchema, ReportAPIOutputSchema


class PostReportRequestSchema(APISchema):
    listing_id: int
    reason: str


class PostReportResponseSchema(APISchema):
    report: ReportAPIOutputSchema
