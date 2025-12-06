from .lib import api_output_schema
from .schemas import APISchema
from ....lib.models.update_models import (
    UserUpdateModel,
    OAuthAccountUpdateModel,
    AuthenticationSessionUpdateModel,
)
from ....lib.models.lib.types import ExcludedField
from ....database.tables import (
    UserTable,
    OAuthAccountTable,
    AuthenticationSessionTable,
)


@api_output_schema(UserTable)
class UserAPIOutputSchema(APISchema):
    pass


class UserAPIUpdateSchema(UserUpdateModel, APISchema):
    username: ExcludedField = None
    email: ExcludedField = None
    image: ExcludedField = None


@api_output_schema(OAuthAccountTable)
class OAuthAccountAPIOutputSchema(APISchema):
    pass


class OAuthAccountAPIUpdateSchema(OAuthAccountUpdateModel, APISchema):
    provider: ExcludedField = None
    provider_id: ExcludedField = None


@api_output_schema(AuthenticationSessionTable)
class AuthenticationSessionAPIOutputSchema(APISchema):
    pass


class AuthenticationSessionAPIUpdateSchema(AuthenticationSessionUpdateModel, APISchema):
    expires_at: ExcludedField = None
