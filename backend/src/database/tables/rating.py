from typing import TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import DatabaseModel
from ...lib.models import RatingModel

if TYPE_CHECKING:
    from .auth import User


class Rating(RatingModel, DatabaseModel, table=True):
    __tablename__ = "ratings"

    rater_id: int = Field(
        foreign_key="users.id",
        index=True,
        ondelete="CASCADE",
    )

    rated_user_id: int = Field(
        foreign_key="users.id",
        index=True,
        ondelete="CASCADE",
    )

    rater: "User" = Relationship(
        back_populates="ratings_given", sa_relationship_kwargs={"foreign_keys": "Rating.rater_id"}
    )

    rated_user: "User" = Relationship(
        back_populates="ratings_received",
        sa_relationship_kwargs={"foreign_keys": "Rating.rated_user_id"},
    )
