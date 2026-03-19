from fastapi import status
from fastapi.testclient import TestClient

from src.database.tables import ListingTable, UserTable


def test_get_stats_as_admin(client: TestClient, user: UserTable, listing: ListingTable) -> None:
    user.is_admin = True

    response = client.get("/api/v1/stats")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["totalListings"] >= 1
    assert data["totalUsers"] >= 1
    assert isinstance(data["listingsByCategory"], list)
    assert isinstance(data["listingsByStatus"], list)

    user.is_admin = False


def test_get_stats_non_admin_forbidden(client: TestClient, listing: ListingTable) -> None:
    response = client.get("/api/v1/stats")
    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_get_stats_unauthenticated(
    unauthenticated_client: TestClient,
) -> None:
    response = unauthenticated_client.get("/api/v1/stats")
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
