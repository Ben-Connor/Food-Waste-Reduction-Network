from fastapi import status
from fastapi.testclient import TestClient

from src.database.begun_session import BegunSession
from src.api.routers.user.schemas import (
    PatchUserResponseSchema,
    GetUserResponseSchema,
    GetPublicUserResponseSchema,
)
from src.database.tables import UserTable

from ..lib.queries import insert_block, insert_listing, insert_user
from ..lib.consts import LISTING_001, USER_002


def test_get_current_user(client: TestClient, user: UserTable) -> None:
    response = client.get("api/v1/users")

    assert response.status_code == status.HTTP_200_OK

    data = GetUserResponseSchema.model_validate(response.json())

    assert data.user.model_dump() == user.model_dump()


def test_get_current_user_unauthenticated(unauthenticated_client: TestClient) -> None:
    response = unauthenticated_client.get("api/v1/users")

    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_patch_user_update_username(client: TestClient, user: UserTable) -> None:
    new_username = "updated_username"

    payload = {"username": new_username}
    response = client.patch("api/v1/users", json=payload)

    assert response.status_code == status.HTTP_200_OK

    data = PatchUserResponseSchema.model_validate(response.json())

    assert data.user.username == new_username


def test_patch_user_no_updates(client: TestClient, user: UserTable) -> None:
    response = client.patch("api/v1/users", json={})

    assert response.status_code == status.HTTP_200_OK

    data = PatchUserResponseSchema.model_validate(response.json())

    assert data.user.model_dump() == user.model_dump()


def test_rate_user_happy_path(client: TestClient, session: BegunSession, user: UserTable) -> None:
    other_user = insert_user(session, USER_002)

    response = client.post(f"api/v1/users/rating/{other_user.id}", json={"rating": 5})
    assert response.status_code == status.HTTP_200_OK

    data = response.json()
    assert data["targetUser"]["id"] == other_user.id
    assert data["targetUser"]["reputationScore"] == 5


def test_rate_user_unauthenticated(
    unauthenticated_client: TestClient, session: BegunSession
) -> None:
    other_user = insert_user(session, USER_002)

    response = unauthenticated_client.post(
        f"api/v1/users/rating/{other_user.id}",
        json={"rating": 5},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_rate_user_invalid_rating_low(client: TestClient, session: BegunSession) -> None:
    other_user = insert_user(session, USER_002)

    response = client.post(f"api/v1/users/rating/{other_user.id}", json={"rating": 0})
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_rate_user_invalid_rating_high(client: TestClient, session: BegunSession) -> None:
    other_user = insert_user(session, USER_002)

    response = client.post(f"api/v1/users/rating/{other_user.id}", json={"rating": 6})
    assert response.status_code == status.HTTP_422_UNPROCESSABLE_CONTENT


def test_rate_user_self_rating_rejected(client: TestClient, user: UserTable) -> None:
    response = client.post(f"api/v1/users/rating/{user.id}", json={"rating": 5})

    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_rate_user_unknown_target_user(client: TestClient) -> None:
    response = client.post("api/v1/users/rating/999999999", json={"rating": 5})
    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_get_public_user(client: TestClient, user: UserTable) -> None:
    response = client.get(f"/api/v1/users/{user.id}")
    assert response.status_code == 200
    data = GetPublicUserResponseSchema.model_validate(response.json())
    assert data.user.id == user.id
    assert data.user.username == user.username


def test_get_public_user_not_found(client: TestClient) -> None:
    response = client.get("/api/v1/users/999999")
    assert response.status_code == 404


def test_get_public_user_unauthenticated(
    unauthenticated_client: TestClient, session: BegunSession, user: UserTable
) -> None:
    response = unauthenticated_client.get(f"/api/v1/users/{user.id}")
    assert response.status_code == 200
    data = GetPublicUserResponseSchema.model_validate(response.json())
    assert data.user.id == user.id


def test_user_blocking(client: TestClient, user: UserTable, session: BegunSession) -> None:
    other_user = insert_user(session, USER_002)
    insert_block(session, blocker_id=user.id, blocked_id=other_user.id)
    insert_listing(session, LISTING_001, lister_id=other_user.id)

    response = response = client.get("api/v1/listings")
    data = response.json()
    assert data == {"listings": []}
