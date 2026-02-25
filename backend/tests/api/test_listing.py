from fastapi import status
from fastapi.testclient import TestClient

from src.api.routers.listing.schemas import (
    GetListingResponseSchema,
    PatchListingResponseSchema,
    PostListingResponseSchema,
    DeleteListingResponseSchema,
    GetListingsResponseSchema,
)
from src.database import BegunSession
from src.database.tables import ListingTable, UserTable

from ..lib.consts import LISTING_001, USER_002
from ..lib.queries import insert_listing, insert_user


def test_get_listing(client: TestClient, listing: ListingTable) -> None:
    response = client.get(f"api/v1/listings/{listing.id}")

    assert response.status_code == status.HTTP_200_OK

    data = GetListingResponseSchema.model_validate(response.json())

    assert data.listing.model_dump() == listing.model_dump()


def test_get_listings(client: TestClient, listing: ListingTable) -> None:
    response = client.get("api/v1/listings/")
    assert response.status_code == status.HTTP_200_OK
    data = GetListingsResponseSchema.model_validate(response.json())
    assert len(data.listings) > 0
    assert data.listings[0].id == listing.id

    response_filtered = client.get(f"api/v1/listings/?lister_id={listing.lister_id}")
    assert response_filtered.status_code == status.HTTP_200_OK
    data_filtered = GetListingsResponseSchema.model_validate(response_filtered.json())
    assert len(data_filtered.listings) > 0

    response_filtered_status = client.get("api/v1/listings/?filters=is_available")
    assert response_filtered_status.status_code == status.HTTP_200_OK


def test_get_listing_not_found(client: TestClient) -> None:
    response = client.get("api/v1/listings/999999")

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_listing(client: TestClient, listing: ListingTable) -> None:
    new_description = "Updated description"
    payload = {"description": new_description}

    response = client.patch(f"api/v1/listings/{listing.id}", json=payload)

    assert response.status_code == status.HTTP_200_OK

    data = PatchListingResponseSchema.model_validate(response.json())

    assert data.listing.description == new_description
    assert data.listing.title == listing.title


def test_update_listing_not_found(client: TestClient) -> None:
    payload = {"description": "Updated description"}
    response = client.patch("api/v1/listings/999999", json=payload)

    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_listing_forbidden(
    client: TestClient, session: BegunSession, listing: ListingTable, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    other_listing = insert_listing(session, LISTING_001, lister_id=other_user.id)

    payload = {"description": "Updated description"}
    response = client.patch(f"api/v1/listings/{other_listing.id}", json=payload)

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_update_listing_no_updates(client: TestClient, listing: ListingTable) -> None:
    response = client.patch(f"api/v1/listings/{listing.id}", json={})

    assert response.status_code == status.HTTP_200_OK

    data = PatchListingResponseSchema.model_validate(response.json())

    assert data.listing.model_dump() == listing.model_dump()


def test_create_listing(client: TestClient, user: UserTable) -> None:
    response = client.post("api/v1/listings/", json=LISTING_001.model_dump(mode="json"))
    assert response.status_code == status.HTTP_201_CREATED

    data = PostListingResponseSchema.model_validate(response.json())
    assert data.listing.title == LISTING_001.title


def test_delete_listing(client: TestClient, listing: ListingTable) -> None:
    response = client.delete(f"api/v1/listings/{listing.id}")
    assert response.status_code == status.HTTP_200_OK

    data = DeleteListingResponseSchema.model_validate(response.json())
    assert data.listing_id == listing.id


def test_delete_listing_not_found(client: TestClient) -> None:
    response = client.delete("api/v1/listings/999999")
    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_delete_listing_forbidden(
    client: TestClient, session: BegunSession, listing: ListingTable, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    other_listing = insert_listing(session, LISTING_001, lister_id=other_user.id)

    response = client.delete(f"api/v1/listings/{other_listing.id}")
    assert response.status_code == status.HTTP_403_FORBIDDEN
