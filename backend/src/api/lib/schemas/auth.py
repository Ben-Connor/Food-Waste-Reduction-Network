from .lib import api_output_schema
from .schemas import APISchema
from ....database.tables import (
    OAuthAccountTable,
    AuthenticationSessionTable,
)


@api_output_schema(OAuthAccountTable)
class OAuthAccountAPIOutputSchema(APISchema):
    pass


class OAuthAccountAPIUpdateSchema(APISchema):
    pass


@api_output_schema(AuthenticationSessionTable)
class AuthenticationSessionAPIOutputSchema(APISchema):
    pass


class AuthenticationSessionAPIUpdateSchema(APISchema):
    pass
