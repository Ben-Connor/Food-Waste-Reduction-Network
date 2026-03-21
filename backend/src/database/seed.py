from datetime import timedelta, datetime, timezone

from sqlmodel import select

from .database import get_session
from ..configuration import LOGGER, CONFIGURATION
from .tables import UserTable, ListingTable
from ..lib.models.lib.consts import (
    DietaryCategory,
    ListingCategory,
    ListingStatus,
    Allergen,
)
from ..lib import now


def seed_database() -> None:
    if not CONFIGURATION.SEED_DATABASE:
        LOGGER.info("Database seeding is disabled; skipping seed.")
        return
    with get_session() as session:
        user_exists = session.exec(select(UserTable)).first()
        if user_exists is not None:
            LOGGER.info("Database already contains data; skipping seed.")
            return

        LOGGER.info("Seeding the database...")

        user_table = UserTable(
            username="DemoUser",
            email="demo@example.com",
            email_verified=now(),
            image=None,
            is_active=True,
            reputation_score=5.0,
        )
        session.add(user_table)
        session.flush()

        listings = [
            ListingTable(
                title="Sourdough Bread",
                description="Freshly baked sourdough loaf. Leftover from bakery.",
                category=ListingCategory.BAKERY,
                quantity_description="2 Loaves",
                postcode="BA2 7AY",
                pickup_instructions="Ask for John at the counter",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=2),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes="Baked in facility with nuts",
                dietary_categories=[DietaryCategory.VEGAN],
                image_url="https://images.unsplash.com/photo-1589367920969-ab8e050eb0e9",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3811,
                longitude=-2.3590,
            ),
            ListingTable(
                title="Fresh Apples",
                description="A big bag of fresh organic apples from my garden.",
                category=ListingCategory.FRUIT_AND_VEG,
                quantity_description="5 kg",
                postcode="BA1 5BG",
                pickup_instructions="Leave by the front porch",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=5),
                status=ListingStatus.AVAILABLE,
                allergens=[],
                allergen_notes=None,
                dietary_categories=[DietaryCategory.VEGAN, DietaryCategory.ORGANIC],
                image_url=None,
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3890,
                longitude=-2.3556,
            ),
        ]

        for listing in listings:
            session.add(listing)

    LOGGER.info("Database seeded successfully.")
