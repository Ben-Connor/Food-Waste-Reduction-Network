from __future__ import annotations

from sqlmodel import SQLModel


class Message(SQLModel):
    content: str
    is_read: bool = False
