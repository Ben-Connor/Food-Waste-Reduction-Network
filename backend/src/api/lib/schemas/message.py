from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import MessageTable


@api_output_schema(MessageTable)
class MessageAPIOutputSchema(APISchema):
    pass
