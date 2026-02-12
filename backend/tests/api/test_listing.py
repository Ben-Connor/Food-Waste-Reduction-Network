from datetime import timedelta

from fastapi import status
from fastapi.testclient import TestClient

from src.api.routers.listing.schemas import (
    GetListingResponseSchema,
    PatchListingResponseSchema,
)
from src.database import BegunSession
from src.database.tables import ListingTable, UserTable
from src.lib import now
from src.lib.models import UserModel
from tests.lib.consts import LISTING
from tests.lib.queries import insert_listing, insert_user


def test_get_listing(client: TestClient, listing: ListingTable) -> None:
    response = client.get(f"api/v1/listing/{listing.id}")

    assert response.status_code == status.HTTP_200_OK

    data = GetListingResponseSchema.model_validate(response.json())

    assert data.listing.model_dump() == listing.model_dump()


def test_get_listing_not_found(client: TestClient) -> None:
    response = client.get("api/v1/listing/999999")

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_listing(client: TestClient, listing: ListingTable) -> None:
    new_description = "Updated description"
    payload = {"description": new_description}

    response = client.patch(f"api/v1/listing/{listing.id}", json=payload)

    assert response.status_code == status.HTTP_200_OK

    data = PatchListingResponseSchema.model_validate(response.json())

    assert data.listing.description == new_description
    assert data.listing.title == listing.title  # check other fields remain unchanged


def test_update_listing_not_found(client: TestClient) -> None:
    payload = {"description": "Updated description"}
    response = client.patch("api/v1/listing/999999", json=payload)

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_listing_forbidden(
    client: TestClient, session: BegunSession, listing: ListingTable, user: UserTable
) -> None:
    other_user_model = UserModel(
        username="OtherUser",
        email="other@email.com",
        email_verified=now() - timedelta(days=365),
        image=None,
    )
    other_user = insert_user(session, other_user_model)
    other_listing = insert_listing(session, LISTING, lister_id=other_user.id)

    payload = {"description": "Updated description"}
    response = client.patch(f"api/v1/listing/{other_listing.id}", json=payload)

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_update_listing_no_updates(client: TestClient, listing: ListingTable) -> None:
    response = client.patch(f"api/v1/listing/{listing.id}", json={})

    assert response.status_code == status.HTTP_200_OK

    data = PatchListingResponseSchema.model_validate(response.json())

    assert data.listing.model_dump() == listing.model_dump()
