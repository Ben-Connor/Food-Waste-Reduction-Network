from datetime import timedelta, datetime, timezone

from sqlmodel import select

from .database import get_session
from ..configuration import LOGGER, CONFIGURATION
from .tables import UserTable, ListingTable, UserBlockTable
from ..lib.models.lib.consts import ListingCategory, ListingStatus, Allergen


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
            email_verified=datetime.now(timezone.utc),
            image=None,
            is_active=True,
            reputation_score=5.0,
        )
        session.add(user_table)

        blocked_user = UserTable(
            username="BlockedUser",
            email="blocked@example.com",
            email_verified=datetime.now(timezone.utc),
            image=None,
            is_active=True,
            reputation_score=1.0,
        )
        session.add(blocked_user)
        session.flush()

        user_block = UserBlockTable(
            blocker_id=user_table.id,
            blocked_id=blocked_user.id,
        )
        session.add(user_block)

        listings = [
            ListingTable(
                title="Sourdough Bread",
                description="Freshly baked sourdough loaf. Leftover from bakery.",
                category=ListingCategory.BAKERY,
                quantity_description="2 Loaves",
                approximate_location="Downtown Bakery",
                pickup_instructions="Ask for John at the counter",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=2),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes="Baked in facility with nuts",
                dietary_info="Vegan",
                image_url="https://images.unsplash.com/photo-1589367920969-ab8e050eb0e9",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
            ),
            ListingTable(
                title="Fresh Apples",
                description="A big bag of fresh organic apples from my garden.",
                category=ListingCategory.FRUIT_AND_VEG,
                quantity_description="5 kg",
                approximate_location="Northside Suburbs",
                pickup_instructions="Leave by the front porch",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=5),
                status=ListingStatus.AVAILABLE,
                allergens=[],
                allergen_notes=None,
                dietary_info="Vegan, Organic",
                image_url=None,
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
            ),
            ListingTable(
                title="Hidden Cake",
                description="This should not be seen by DemoUser.",
                category=ListingCategory.BAKERY,
                quantity_description="1 Cake",
                approximate_location="Secret Spot",
                pickup_instructions="Don't come here",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=1),
                status=ListingStatus.AVAILABLE,
                allergens=[],
                allergen_notes=None,
                dietary_info="Vegetarian",
                image_url=None,
                safety_questionnaire_completed=True,
                lister_id=blocked_user.id,
            ),
        ]

        for listing in listings:
            session.add(listing)

    LOGGER.info("Database seeded successfully.")
