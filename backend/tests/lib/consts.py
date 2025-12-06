from datetime import timedelta

from src.lib.models import UserModel
from src.lib import now


USER = UserModel(
    username="Username",
    email="username@email.com",
    email_verified=now() - timedelta(days=365),
    image=None,
)
