from fastapi import status
from fastapi.testclient import TestClient

from src.api.routers.message.schemas import (
    PostMessageResponseSchema,
    GetConversationResponseSchema,
    GetConversationsResponseSchema,
    MarkReadResponseSchema,
)
from src.database import BegunSession
from src.database.tables import UserTable

from ..lib.consts import MESSAGE_001, USER_002
from ..lib.queries import insert_user, insert_message, insert_block


def test_send_message(client: TestClient, session: BegunSession, user: UserTable) -> None:
    other_user = insert_user(session, USER_002)
    response = client.post(
        "api/v1/messages/",
        json={"receiverId": other_user.id, "content": "Hello there!"},
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = PostMessageResponseSchema.model_validate(response.json())
    assert data.message.content == "Hello there!"
    assert data.message.sender_id == user.id
    assert data.message.receiver_id == other_user.id
    assert data.message.is_read is False


def test_send_message_to_self(client: TestClient, user: UserTable) -> None:
    response = client.post(
        "api/v1/messages/",
        json={"receiverId": user.id, "content": "Talking to myself"},
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST


def test_send_message_to_nonexistent_user(client: TestClient) -> None:
    response = client.post(
        "api/v1/messages/",
        json={"receiverId": 999999, "content": "Hello?"},
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_send_message_to_blocked_user(
    client: TestClient, session: BegunSession, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    insert_block(session, blocker_id=user.id, blocked_id=other_user.id)
    response = client.post(
        "api/v1/messages/",
        json={"receiverId": other_user.id, "content": "Blocked!"},
    )
    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_get_conversations(client: TestClient, session: BegunSession, user: UserTable) -> None:
    other_user = insert_user(session, USER_002)
    insert_message(session, MESSAGE_001, sender_id=user.id, receiver_id=other_user.id)

    response = client.get("api/v1/messages/")
    assert response.status_code == status.HTTP_200_OK
    data = GetConversationsResponseSchema.model_validate(response.json())
    assert len(data.conversations) == 1
    assert data.conversations[0].partner_id == other_user.id
    assert data.conversations[0].partner_username == other_user.username


def test_get_conversation(client: TestClient, session: BegunSession, user: UserTable) -> None:
    other_user = insert_user(session, USER_002)
    insert_message(session, MESSAGE_001, sender_id=user.id, receiver_id=other_user.id)

    response = client.get(f"api/v1/messages/{other_user.id}")
    assert response.status_code == status.HTTP_200_OK
    data = GetConversationResponseSchema.model_validate(response.json())
    assert len(data.messages) == 1
    assert data.messages[0].content == MESSAGE_001.content


def test_get_conversation_not_found(client: TestClient) -> None:
    response = client.get("api/v1/messages/999999")
    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_mark_messages_read(client: TestClient, session: BegunSession, user: UserTable) -> None:
    other_user = insert_user(session, USER_002)
    msg = insert_message(session, MESSAGE_001, sender_id=other_user.id, receiver_id=user.id)

    response = client.patch(
        "api/v1/messages/read",
        json={"messageIds": [msg.id]},
    )
    assert response.status_code == status.HTTP_200_OK
    data = MarkReadResponseSchema.model_validate(response.json())
    assert data.updated_count == 1


def test_mark_messages_read_wrong_user(
    client: TestClient, session: BegunSession, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    msg = insert_message(session, MESSAGE_001, sender_id=user.id, receiver_id=other_user.id)

    response = client.patch(
        "api/v1/messages/read",
        json={"messageIds": [msg.id]},
    )
    assert response.status_code == status.HTTP_200_OK
    data = MarkReadResponseSchema.model_validate(response.json())
    assert data.updated_count == 0


def test_get_conversations_excludes_blocked_user(
    client: TestClient, session: BegunSession, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    insert_message(session, MESSAGE_001, sender_id=user.id, receiver_id=other_user.id)
    insert_block(session, blocker_id=user.id, blocked_id=other_user.id)

    response = client.get("api/v1/messages/")
    assert response.status_code == status.HTTP_200_OK
    data = GetConversationsResponseSchema.model_validate(response.json())
    assert len(data.conversations) == 0


def test_get_conversation_blocked_returns_403(
    client: TestClient, session: BegunSession, user: UserTable
) -> None:
    other_user = insert_user(session, USER_002)
    insert_message(session, MESSAGE_001, sender_id=user.id, receiver_id=other_user.id)
    insert_block(session, blocker_id=user.id, blocked_id=other_user.id)

    response = client.get(f"api/v1/messages/{other_user.id}")
    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_send_message_unauthenticated(
    unauthenticated_client: TestClient, session: BegunSession
) -> None:
    other_user = insert_user(session, USER_002)
    response = unauthenticated_client.post(
        "api/v1/messages/",
        json={"receiverId": other_user.id, "content": "Hello!"},
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED
