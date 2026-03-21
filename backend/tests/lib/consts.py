from datetime import timedelta, datetime, timezone

from src.lib.models import (
    UserModel,
    AuthenticationSessionModel,
    ListingModel,
    MessageModel,
)
from src.lib.models.lib.consts import (
    ListingCategory,
    ListingStatus,
    Allergen,
    DietaryCategory,
)
from src.lib import now


USER_001 = UserModel(
    username="Username",
    email="username@email.com",
    email_verified=now() - timedelta(days=365),
    image=None,
)
USER_002 = UserModel(
    username="OtherUser",
    email="other@email.com",
    email_verified=None,
    image=None,
    is_active=True,
)

AUTHENTICATION_SESSION = AuthenticationSessionModel(
    expires_at=datetime.now(timezone.utc) + timedelta(days=1),
)

LISTING_001 = ListingModel(
    title="Test Listing",
    description="This is a test listing description.",
    category=ListingCategory.BAKERY,
    quantity_description="1 Loaf",
    postcode="BA2 7AY",
    pickup_instructions="Test Instructions",
    expiry_date=datetime.now(timezone.utc) + timedelta(days=3),
    status=ListingStatus.AVAILABLE,
    allergens=[Allergen.GLUTEN],
    allergen_notes="Contains gluten",
    dietary_categories=[DietaryCategory.VEGETARIAN],
    image_url="http://test.com/image.jpg",
    safety_questionnaire_completed=True,
)

MESSAGE_001 = MessageModel(
    content="Hello, is this listing still available?",
)
