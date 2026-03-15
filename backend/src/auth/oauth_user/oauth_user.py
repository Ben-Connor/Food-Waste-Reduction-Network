from __future__ import annotations

from dataclasses import dataclass
from abc import ABC, abstractmethod

from sqlmodel import insert, select

from ...database import get_session
from ...database.tables import UserTable
from .lib.schemas import OAuthUserSchema

from ...configuration.configuration import CONFIGURATION  # noqa: F401 — used by commented-out email enforcement


def email_allowed(email: str, allowed_domains: list[str]) -> bool:
    if "@" not in email:
        return False

    domain = email.split("@", 1)[1].lower().strip()

    for pattern in allowed_domains:
        pattern = pattern.lower().strip()

        if pattern.startswith("*."):
            suffix = pattern[2:]  # "ac.uk"
            if domain.endswith("." + suffix):
                return True
        elif domain == pattern:
            return True

    return False


@dataclass(slots=True)
class OAuthUser[T: OAuthUserSchema](ABC):
    schema: T

    @property
    @abstractmethod
    def email(self) -> str | None: ...

    @property
    def email_strict(self) -> str:
        email = self.email
        if email is None:
            raise ValueError("No email.")
        return email

    @property
    @abstractmethod
    def username(self) -> str | None: ...

    @property
    def username_strict(self) -> str:
        username = self.username
        if username is None:
            raise ValueError("No username.")
        return username

    @property
    @abstractmethod
    def image(self) -> str | None: ...

    def link(self) -> UserTable:
        if not self.email:
            raise ValueError("Cannot authorize without linked email.")
        # if not email_allowed(self.email, CONFIGURATION.ALLOWED_UNIVERSITY_EMAIL_DOMAINS):
        #     raise ValueError("UNIVERSITY_EMAIL_REQUIRED")
        with get_session() as session:
            user_table = session.scalar(select(UserTable).where(UserTable.email == self.email))
            if user_table is None:
                user_table = session.scalar(
                    insert(UserTable)
                    .values(
                        username=self.username_strict,
                        email=self.email_strict,
                        email_verified=None,
                        image=self.image,
                        is_active=True,
                    )
                    .returning(UserTable)
                )
        if user_table is None:
            raise ValueError("Failed to create user.")
        return user_table
