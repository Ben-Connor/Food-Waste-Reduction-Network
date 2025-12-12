from fastapi import status
from fastapi.testclient import TestClient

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


def test_get_current_user_unauthenticated(
    unauthenticated_client: TestClient, user: UserTable
) -> None:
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
    payload = {}
    response = client.patch("api/v1/user", json=payload)

    assert response.status_code == status.HTTP_200_OK

    data = PatchUserResponseSchema.model_validate(response.json())

    assert data.user.model_dump() == user.model_dump()
