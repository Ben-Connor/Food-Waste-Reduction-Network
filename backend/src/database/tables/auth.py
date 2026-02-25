from typing import TYPE_CHECKING

from sqlmodel import Relationship, Field

from ...lib.models.lib import DatabaseModel
from ...lib.models import (
    OAuthAccountModel,
    AuthenticationSessionModel,
)

if TYPE_CHECKING:
    from .user import User


class OAuthAccount(OAuthAccountModel, DatabaseModel, table=True):
    __tablename__ = "oauth_accounts"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="oauth_accounts")


class AuthenticationSession(AuthenticationSessionModel, DatabaseModel, table=True):
    __tablename__ = "authentication_sessions"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="authentication_session")
