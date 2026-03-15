from enum import StrEnum
from datetime import timedelta

from ...configuration import CONFIGURATION


class RouterTag(StrEnum):
    AUTH = "auth"
    META = "meta"
    USER = "users"
    LISTING = "listings"
    MESSAGING = "messaging"
    REPORT = "report"


API_APP_ENTRYPOINT = "src.api:app"

API_HOST = "0.0.0.0"

API_PORT = 8_000

API_PREFIX = "/api/v1"
ALL = "*"

API_ORIGINS = [
    str(CONFIGURATION.FRONTEND_BASE_URL).rstrip("/"),
]

SESSION_MIDDLEWARE_SAME_SITE_STRICT = "strict"

AUTHENTICATION_SESSION_DURATION = timedelta(weeks=2)
