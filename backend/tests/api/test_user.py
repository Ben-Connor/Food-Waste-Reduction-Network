from fastapi import status
from fastapi.testclient import TestClient

from src.lib.models import UserModel
from tests.lib.queries import insert_user
from datetime import datetime, timezone

from src.api.routers.user.schemas import (
    PatchUserResponseSchema,
    GetUserResponseSchema,
)
from src.database.tables import UserTable


def test_get_current_user(client: TestClient, user: UserTable) -> None:
    response = client.get("api/v1/user")

    assert response.status_code == status.HTTP_200_OK

    data = GetUserResponseSchema.model_validate(response.json())

    assert data.user.model_dump() == user.model_dump()


def test_get_current_user_unauthenticated(unauthenticated_client: TestClient) -> None:
    response = unauthenticated_client.get("api/v1/user")

    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_patch_user_update_username(client: TestClient, user: UserTable) -> None:
    new_username = "updated_username"

    payload = {"username": new_username}
    response = client.patch("api/v1/user", json=payload)

    assert response.status_code == status.HTTP_200_OK

    data = PatchUserResponseSchema.model_validate(response.json())

    assert data.user.username == new_username


def test_patch_user_no_updates(client: TestClient, user: UserTable) -> None:
    response = client.patch("api/v1/user", json={})

    assert response.status_code == status.HTTP_200_OK

    data = PatchUserResponseSchema.model_validate(response.json())

    assert data.user.model_dump() == user.model_dump()


def _make_other_user(session) -> UserTable:
    other_user_model = UserModel(
        username="other_user",
        email="other@example.com",
        email_verified=datetime.now(timezone.utc),
        image=None,
        is_active=True,
    )
    other_user = insert_user(session, other_user_model)
    session.commit()
    session.refresh(other_user)
    return other_user


def test_rate_user_happy_path(client: TestClient, session, user: UserTable) -> None:
    other_user = _make_other_user(session)

    response = client.post(f"api/v1/user/reputation/{other_user.id}", json={"rating": 5})
    assert response.status_code == status.HTTP_200_OK

    data = response.json()
    assert data["user"]["id"] == other_user.id
    assert data["user"]["reputation_score"] == 5


def test_rate_user_unauthenticated(unauthenticated_client: TestClient, session) -> None:
    other_user = _make_other_user(session)

    response = unauthenticated_client.post(
        f"api/v1/user/reputation/{other_user.id}",
        json={"rating": 5},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_rate_user_invalid_rating_low(client: TestClient, session) -> None:
    other_user = _make_other_user(session)

    response = client.post(f"api/v1/user/reputation/{other_user.id}", json={"rating": 0})
    assert response.status_code in (
        status.HTTP_400_BAD_REQUEST,
        status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


def test_rate_user_invalid_rating_high(client: TestClient, session) -> None:
    other_user = _make_other_user(session)

    response = client.post(f"api/v1/user/reputation/{other_user.id}", json={"rating": 6})
    assert response.status_code in (
        status.HTTP_400_BAD_REQUEST,
        status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


def test_rate_user_self_rating_rejected(client: TestClient, user: UserTable) -> None:
    response = client.post(f"api/v1/user/reputation/{user.id}", json={"rating": 5})

    assert response.status_code in (
        status.HTTP_400_BAD_REQUEST,
        status.HTTP_403_FORBIDDEN,
        status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


def test_rate_user_unknown_target_user(client: TestClient) -> None:
    response = client.post("api/v1/user/reputation/999999999", json={"rating": 5})
    assert response.status_code == status.HTTP_404_NOT_FOUND
