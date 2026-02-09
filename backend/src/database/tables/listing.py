from typing import TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import DatabaseModel
from ...lib.models import ListingModel

if TYPE_CHECKING:
    from .auth import User


class Listing(ListingModel, DatabaseModel, table=True):
    __tablename__ = "listings"

    lister_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    lister: "User" = Relationship(
        back_populates="listings_posted", sa_relationship_kwargs={"foreign_keys": "Listing.lister_id"}
    )
