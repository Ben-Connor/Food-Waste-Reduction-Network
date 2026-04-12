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
                title="Fresh Pears",
                description="Ripe conference pears from a student allotment near campus.",
                category=ListingCategory.FRUIT_AND_VEG,
                quantity_description="3 kg",
                postcode="BA2 7AY",
                pickup_instructions="Collect from the Student Centre reception, weekdays 9-5.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=4),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes=None,
                dietary_categories=[DietaryCategory.VEGAN, DietaryCategory.ORGANIC],
                image_url="https://images.unsplash.com/photo-1514756331096-242fdeb70d4a?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3782,
                longitude=-2.3264,
            ),
            ListingTable(
                title="Sourdough Loaves",
                description="Two leftover sourdough loaves from a bakery near Bath Abbey.",
                category=ListingCategory.BAKERY,
                quantity_description="2 loaves",
                postcode="BA1 1LT",
                pickup_instructions="Ask at the counter for Anya; mention FWRN.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=2),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes="Baked in a facility that handles nuts.",
                dietary_categories=[DietaryCategory.VEGAN],
                image_url="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3812,
                longitude=-2.3590,
            ),
            ListingTable(
                title="Oat Cookies",
                description="Homemade oat cookies using certified gluten-free oats. Perfect with tea.",
                category=ListingCategory.BAKERY,
                quantity_description="12 cookies",
                postcode="BA2 1RN",
                pickup_instructions="Doorstep pickup in Twerton; please message before arriving.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=3),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.EGGS, Allergen.MILK],
                allergen_notes="Contains eggs and butter. Made in a gluten-free kitchen.",
                dietary_categories=[DietaryCategory.GLUTEN_FREE, DietaryCategory.VEGETARIAN],
                image_url="https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3835,
                longitude=-2.4050,
            ),
            ListingTable(
                title="Organic Carrots",
                description="Bunch of organic carrots from a Weston community garden harvest. Coated in syrup.",
                category=ListingCategory.FRUIT_AND_VEG,
                quantity_description="2 kg",
                postcode="BA1 4BD",
                pickup_instructions="Pickup from the community garden shed on Weston High Street.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=6),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes=None,
                dietary_categories=[DietaryCategory.VEGAN, DietaryCategory.ORGANIC],
                image_url="https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3997,
                longitude=-2.3855,
            ),
            ListingTable(
                title="Vegetarian Lasagne",
                description="Large tray of freshly made vegetable lasagne. Serves four.",
                category=ListingCategory.PREPARED,
                quantity_description="1 tray (serves 4)",
                postcode="BA2 3NF",
                pickup_instructions="Collect from Oldfield Park after 6pm; bring a container if possible.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=1),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN, Allergen.MILK, Allergen.EGGS],
                allergen_notes="Contains wheat pasta, cheese, and egg in the bechamel.",
                dietary_categories=[DietaryCategory.VEGETARIAN],
                image_url="https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3773,
                longitude=-2.3813,
            ),
            ListingTable(
                title="Canned Chickpeas",
                description="Four unopened tins of chickpeas in water. Well within date.",
                category=ListingCategory.CANNED,
                quantity_description="4 x 400g tins",
                postcode="BA2 2PR",
                pickup_instructions="Pickup from Odd Down park-and-ride area; happy to drop nearby.",
                expiry_date=datetime.now(timezone.utc) + timedelta(days=120),
                status=ListingStatus.AVAILABLE,
                allergens=[Allergen.GLUTEN],
                allergen_notes=None,
                dietary_categories=[
                    DietaryCategory.VEGAN,
                    DietaryCategory.HALAL,
                    DietaryCategory.KOSHER,
                ],
                image_url="https://images.unsplash.com/photo-1610725664285-7c57e6eeac3f?w=640",
                safety_questionnaire_completed=True,
                lister_id=user_table.id,
                latitude=51.3590,
                longitude=-2.3810,
            ),
        ]

        for listing in listings:
            session.add(listing)

    LOGGER.info("Database seeded successfully.")
