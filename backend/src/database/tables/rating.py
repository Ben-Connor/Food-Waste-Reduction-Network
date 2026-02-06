from sqlmodel import Field

from ...lib.models.lib import DatabaseModel
from ...lib.models import RatingModel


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
