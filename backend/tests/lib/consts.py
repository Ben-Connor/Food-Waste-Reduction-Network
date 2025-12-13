from datetime import timedelta, datetime, timezone

from src.lib.models import UserModel, AuthenticationSessionModel
from src.lib import now


USER = UserModel(
    username="Username",
    email="username@email.com",
    email_verified=now() - timedelta(days=365),
    image=None,
)

AUTHENTICATION_SESSION = AuthenticationSessionModel(
    expires_at=datetime.now(timezone.utc) + timedelta(days=1),
)
