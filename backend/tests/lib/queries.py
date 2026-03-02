from datetime import timezone, datetime, timedelta

from sqlmodel import insert

from src.database import BegunSession
from src.database.tables import UserTable, AuthenticationSessionTable, ListingTable, UserBlockTable
from src.lib.models import UserModel, AuthenticationSessionModel, ListingModel


def insert_user(session: BegunSession, user_model: UserModel) -> UserTable:
    user = session.scalar(
        insert(UserTable)
        .values(
            username=user_model.username,
            email=user_model.email,
            email_verified=user_model.email_verified,
            image=user_model.image,
            is_active=user_model.is_active,
            reputation_score=user_model.reputation_score,
        )
        .returning(UserTable)
    )
    if user is None:
        raise RuntimeError(f"Error inserting {user_model=}.")
    return user


def insert_block(session: BegunSession, *, blocker_id: int, blocked_id: int) -> UserBlockTable:
    block = session.scalar(
        insert(UserBlockTable)
        .values(blocker_id=blocker_id, blocked_id=blocked_id)
        .returning(UserBlockTable)
    )
    if block is None:
        raise RuntimeError(f"Error inserting {blocker_id=}.")
    return block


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


def insert_listing(
    session: BegunSession, listing_model: ListingModel, *, lister_id: int
) -> ListingTable:
    listing = session.scalar(
        insert(ListingTable)
        .values(
            title=listing_model.title,
            description=listing_model.description,
            category=listing_model.category,
            quantity_description=listing_model.quantity_description,
            approximate_location=listing_model.approximate_location,
            pickup_instructions=listing_model.pickup_instructions,
            expiry_date=listing_model.expiry_date,
            status=listing_model.status,
            allergens=listing_model.allergens,
            allergen_notes=listing_model.allergen_notes,
            dietary_info=listing_model.dietary_info,
            image_url=listing_model.image_url,
            safety_questionnaire_completed=listing_model.safety_questionnaire_completed,
            reserved_by=listing_model.reserved_by,
            lister_id=lister_id,
        )
        .returning(ListingTable)
    )
    if listing is None:
        raise RuntimeError(f"Error inserting {listing_model=}.")
    return listing
