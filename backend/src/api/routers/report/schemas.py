from ...lib.schemas import APISchema, ReportAPIOutputSchema
from ....database.tables import ReportsTable

class PostReportRequestSchema(APISchema):
    listing_id: int
    reason: str

class PostReportResponseSchema(APISchema):
    report: ReportAPIOutputSchema