from sqlmodel import insert

from src.database import BegunSession
from src.database.tables import UserTable
from src.lib.models import UserModel


def insert_user(session: BegunSession, user_model: UserModel) -> UserTable:
    user = session.scalar(
        insert(UserTable)
        .values(
            username=user_model.username,
            email=user_model.email,
            email_verified=user_model.email_verified,
            image=user_model.image,
            is_active=user_model.is_active,
        )
        .returning(UserTable)
    )
    if user is None:
        raise RuntimeError(f"Error inserting {user_model=}.")
    return user
