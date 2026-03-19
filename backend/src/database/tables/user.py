from typing import Optional, TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import EntityTableModel, TableModel
from ...lib.models import RatingModel, UserModel

if TYPE_CHECKING:
    from .auth import OAuthAccount, AuthenticationSession
    from .listing import Listing
    from .message import Message
    from .reports import Reports


class UserBlock(TableModel, table=True):
    __tablename__ = "user_blocks"

    blocker_id: int = Field(foreign_key="users.id", primary_key=True, ondelete="CASCADE")
    blocked_id: int = Field(foreign_key="users.id", primary_key=True, ondelete="CASCADE")


class User(UserModel, EntityTableModel, table=True):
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
    blocked_users: list["User"] = Relationship(
        link_model=UserBlock,
        sa_relationship_kwargs={
            "primaryjoin": "User.id==UserBlock.blocker_id",
            "secondaryjoin": "User.id==UserBlock.blocked_id",
        },
    )

    listings_reserved: list["Listing"] = Relationship(
        back_populates="reserver",
        sa_relationship_kwargs={
            "foreign_keys": "Listing.reserved_by",
        },
    )
    messages_sent: list["Message"] = Relationship(
        back_populates="sender",
        cascade_delete=True,
        sa_relationship_kwargs={
            "foreign_keys": "Message.sender_id",
        },
    )
    messages_received: list["Message"] = Relationship(
        back_populates="receiver",
        cascade_delete=True,
        sa_relationship_kwargs={
            "foreign_keys": "Message.receiver_id",
        },
    )
    reports: list["Reports"] = Relationship(
        back_populates="reporter",
        cascade_delete=True,
        sa_relationship_kwargs={"foreign_keys": "Reports.reporter_id"},
    )


class Rating(RatingModel, EntityTableModel, table=True):
    __tablename__ = "ratings"

    rater_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    rated_user_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    rater: "User" = Relationship(
        back_populates="ratings_given",
        sa_relationship_kwargs={"foreign_keys": "Rating.rater_id"},
    )
    rated_user: "User" = Relationship(
        back_populates="ratings_received",
        sa_relationship_kwargs={"foreign_keys": "Rating.rated_user_id"},
    )
