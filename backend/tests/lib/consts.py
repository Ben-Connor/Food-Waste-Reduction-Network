from datetime import timedelta, datetime, timezone

from src.lib.models import UserModel, AuthenticationSessionModel
from src.lib import now


USER_001 = UserModel(
    username="Username",
    email="username@email.com",
    email_verified=now() - timedelta(days=365),
    image=None,
)
USER_002 = UserModel(
    username="OtherUser",
    email="other@email.com",
    email_verified=None,
    image=None,
    is_active=True,
)

AUTHENTICATION_SESSION = AuthenticationSessionModel(
    expires_at=datetime.now(timezone.utc) + timedelta(days=1),
)
