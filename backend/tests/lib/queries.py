from datetime import timezone, datetime, timedelta

from sqlmodel import insert

from src.database import BegunSession
from src.database.tables import UserTable, AuthenticationSessionTable
from src.lib.models import UserModel, AuthenticationSessionModel


def insert_user(session: BegunSession, user_model: UserModel) -> UserTable:
    try:
        reputation_score = user_model.reputation_score
    except AttributeError:
        reputation_score = 0

    user = session.scalar(
        insert(UserTable)
        .values(
            username=user_model.username,
            email=user_model.email,
            email_verified=user_model.email_verified,
            image=user_model.image,
            is_active=user_model.is_active,
            reputation_score=reputation_score,
        )
        .returning(UserTable)
    )
    if user is None:
        raise RuntimeError(f"Error inserting {user_model=}.")
    return user


def insert_authentication_session(
    session: BegunSession, authentication_session_model: AuthenticationSessionModel, *, user_id: int
) -> AuthenticationSessionTable:
    authentication_session = session.scalar(
        insert(AuthenticationSessionTable)
        .values(
            expires_at=datetime.now(timezone.utc) + timedelta(days=1),
            user_id=user_id,
        )
        .returning(AuthenticationSessionTable)
    )
    if authentication_session is None:
        raise RuntimeError(f"Error inserting {authentication_session_model=}.")
    return authentication_session
