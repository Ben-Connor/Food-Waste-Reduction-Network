from typing import TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import EntityTableModel
from ...lib.models import ReportsModel

if TYPE_CHECKING:
    from .user import User


class Reports(ReportsModel, EntityTableModel, table=True):
    __tablename__ = "reports"

    reporter_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    listing_id: int = Field(foreign_key="listings.id", index=True, ondelete="CASCADE")

    reporter: "User" = Relationship(back_populates="reports")
