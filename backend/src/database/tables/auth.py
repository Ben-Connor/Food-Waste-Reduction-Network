from typing import Optional

from sqlmodel import Relationship, Field

from ...lib.models.lib import DatabaseModel
from ...lib.models import (
    UserModel,
    OAuthAccountModel,
    AuthenticationSessionModel,
)


class User(UserModel, DatabaseModel, table=True):
    __tablename__ = "users"

    oauth_accounts: list["OAuthAccount"] = Relationship(back_populates="user", cascade_delete=True)
    authentication_session: Optional["AuthenticationSession"] = Relationship(
        back_populates="user", cascade_delete=True
    )


class OAuthAccount(OAuthAccountModel, DatabaseModel, table=True):
    __tablename__ = "oauth_accounts"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="oauth_accounts")


class AuthenticationSession(AuthenticationSessionModel, DatabaseModel, table=True):
    __tablename__ = "authentication_sessions"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="authentication_session")
