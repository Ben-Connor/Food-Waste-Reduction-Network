from fastapi import status
from fastapi.testclient import TestClient

from src.database.tables import ListingTable


def test_create_report(client: TestClient, listing: ListingTable) -> None:
    payload = {"listing_id": listing.id, "reason": "Unsafe food item"}
    response = client.post("api/v1/reports/", json=payload)

    assert response.status_code == status.HTTP_201_CREATED

    data = response.json()
    assert data["report"]["listing_id"] == listing.id
    assert data["report"]["reason"] == "Unsafe food item"


def test_create_report_unauthenticated(
    unauthenticated_client: TestClient, listing: ListingTable
) -> None:
    payload = {"listing_id": listing.id, "reason": "Unsafe food item"}
    response = unauthenticated_client.post("api/v1/reports/", json=payload)

    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_create_report_nonexistent_listing(client: TestClient) -> None:
    payload = {"listing_id": 999999, "reason": "Fake listing"}
    response = client.post("api/v1/reports/", json=payload)

    assert response.status_code == status.HTTP_400_BAD_REQUEST
