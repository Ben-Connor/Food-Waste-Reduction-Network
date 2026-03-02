from typing import Optional, TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import EntityTableModel
from ...lib.models import ListingModel

if TYPE_CHECKING:
    from .user import User


class Listing(ListingModel, EntityTableModel, table=True):
    __tablename__ = "listings"

    lister_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    reserved_by: int | None = Field(default=None, foreign_key="users.id", index=True)

    lister: "User" = Relationship(
        back_populates="listings_posted",
        sa_relationship_kwargs={"foreign_keys": "Listing.lister_id"},
    )
    reserver: Optional["User"] = Relationship(
        back_populates="listings_reserved",
        sa_relationship_kwargs={"foreign_keys": "Listing.reserved_by"},
    )
