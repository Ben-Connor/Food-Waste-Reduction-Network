from datetime import datetime

from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import ReportsTable


@api_output_schema(ReportsTable)
class ReportAPIOutputSchema(APISchema):
    pass


class ReportAPIUpdateSchema(APISchema):
    reason: str 

