from typing import TYPE_CHECKING
from sqlmodel import Field, Relationship

from ...lib.models.lib import EntityTableModel
from ...lib.models import MessageModel

if TYPE_CHECKING:
    from .user import User


class Message(MessageModel, EntityTableModel, table=True):
    __tablename__ = "messages"

    sender_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")
    receiver_id: int = Field(foreign_key="users.id", index=True, ondelete="CASCADE")

    sender: "User" = Relationship(
        back_populates="messages_sent",
        sa_relationship_kwargs={"foreign_keys": "Message.sender_id"},
    )
    receiver: "User" = Relationship(
        back_populates="messages_received",
        sa_relationship_kwargs={"foreign_keys": "Message.receiver_id"},
    )
