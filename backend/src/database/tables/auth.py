from typing import Optional, TYPE_CHECKING

from sqlmodel import Relationship, Field

from ...lib.models.lib import DatabaseModel
from ...lib.models import (
    UserModel,
    OAuthAccountModel,
    AuthenticationSessionModel,
)

if TYPE_CHECKING:
    from .rating import Rating
    from .listing import Listing


class User(UserModel, DatabaseModel, table=True):
    __tablename__ = "users"

    oauth_accounts: list["OAuthAccount"] = Relationship(back_populates="user", cascade_delete=True)
    authentication_session: Optional["AuthenticationSession"] = Relationship(
        back_populates="user", cascade_delete=True
    )
    ratings_given: list["Rating"] = Relationship(
        back_populates="rater",
        cascade_delete=True,
        sa_relationship_kwargs={
            "foreign_keys": "Rating.rater_id",
        },
    )
    ratings_received: list["Rating"] = Relationship(
        back_populates="rated_user",
        cascade_delete=True,
        sa_relationship_kwargs={
            "foreign_keys": "Rating.rated_user_id",
        },
    )

    listings_posted: list["Listing"] = Relationship(
        back_populates="lister",
        cascade_delete=True,
        sa_relationship_kwargs={
            "foreign_keys": "Listing.lister_id",
        },
    )


class OAuthAccount(OAuthAccountModel, DatabaseModel, table=True):
    __tablename__ = "oauth_accounts"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="oauth_accounts")


class AuthenticationSession(AuthenticationSessionModel, DatabaseModel, table=True):
    __tablename__ = "authentication_sessions"

    user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    user: "User" = Relationship(back_populates="authentication_session")
