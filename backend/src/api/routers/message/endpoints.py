from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update, col, func, case, and_, or_

from .schemas import (
    PostMessageRequestSchema,
    PostMessageResponseSchema,
    GetConversationResponseSchema,
    GetConversationsResponseSchema,
    ConversationSummarySchema,
    MarkReadRequestSchema,
    MarkReadResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import MessageTable, UserTable
from ....database.tables.user import UserBlock as UserBlockTable
from ...lib.consts import RouterTag


router = APIRouter(prefix="/messages")
_router = APIRouter()


@_router.post("/", response_model=PostMessageResponseSchema, status_code=status.HTTP_201_CREATED)
def send_message(
    message_data: PostMessageRequestSchema,
    session: SessionDep,
    user: UserDep,
) -> PostMessageResponseSchema:
    if message_data.receiver_id == user.id:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, detail="Cannot send a message to yourself."
        )

    receiver = session.scalar(select(UserTable).where(UserTable.id == message_data.receiver_id))
    if receiver is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Recipient user not found.")

    block_exists = session.scalar(
        select(UserBlockTable).where(
            or_(
                and_(
                    UserBlockTable.blocker_id == user.id,
                    UserBlockTable.blocked_id == message_data.receiver_id,
                ),
                and_(
                    UserBlockTable.blocker_id == message_data.receiver_id,
                    UserBlockTable.blocked_id == user.id,
                ),
            )
        )
    )
    if block_exists is not None:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Cannot send a message to this user.")

    new_message = MessageTable(
        sender_id=user.id,
        receiver_id=message_data.receiver_id,
        content=message_data.content,
    )
    session.add(new_message)
    session.flush()
    session.refresh(new_message)
    return PostMessageResponseSchema(message=new_message)


@_router.get("/", response_model=GetConversationsResponseSchema)
def get_conversations(
    session: SessionDep,
    user: UserDep,
) -> GetConversationsResponseSchema:
    blocked_ids = set(
        session.scalars(
            select(UserBlockTable.blocked_id).where(UserBlockTable.blocker_id == user.id)
        ).all()
    ) | set(
        session.scalars(
            select(UserBlockTable.blocker_id).where(UserBlockTable.blocked_id == user.id)
        ).all()
    )

    partner_id_expr = case(
        (MessageTable.sender_id == user.id, MessageTable.receiver_id),
        else_=MessageTable.sender_id,
    )

    latest_msg_subquery = (
        select(
            partner_id_expr.label("partner_id"),
            func.max(col(MessageTable.id)).label("max_id"),
        )
        .where(
            or_(
                MessageTable.sender_id == user.id,
                MessageTable.receiver_id == user.id,
            )
        )
        .group_by(partner_id_expr)
        .subquery()
    )

    latest_messages = session.scalars(
        select(MessageTable)
        .join(latest_msg_subquery, col(MessageTable.id) == latest_msg_subquery.c.max_id)
        .order_by(col(MessageTable.created_at).desc())
    ).all()

    conversations: list[ConversationSummarySchema] = []
    for msg in latest_messages:
        partner_user_id = msg.receiver_id if msg.sender_id == user.id else msg.sender_id
        if partner_user_id in blocked_ids:
            continue
        partner = session.scalar(select(UserTable).where(UserTable.id == partner_user_id))
        if partner is None:
            continue

        unread_count = (
            session.scalar(
                select(func.count(col(MessageTable.id))).where(
                    MessageTable.sender_id == partner_user_id,
                    MessageTable.receiver_id == user.id,
                    col(MessageTable.is_read).is_(False),
                )
            )
            or 0
        )

        conversations.append(
            ConversationSummarySchema(
                partner_id=partner_user_id,
                partner_username=partner.username,
                latest_message=msg,
                unread_count=unread_count,
            )
        )

    return GetConversationsResponseSchema(conversations=conversations)


@_router.get("/{partner_id}", response_model=GetConversationResponseSchema)
def get_conversation(
    partner_id: int,
    session: SessionDep,
    user: UserDep,
) -> GetConversationResponseSchema:
    partner = session.scalar(select(UserTable).where(UserTable.id == partner_id))
    if partner is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="User not found.")

    block_exists = session.scalar(
        select(UserBlockTable).where(
            or_(
                and_(
                    UserBlockTable.blocker_id == user.id,
                    UserBlockTable.blocked_id == partner_id,
                ),
                and_(
                    UserBlockTable.blocker_id == partner_id,
                    UserBlockTable.blocked_id == user.id,
                ),
            )
        )
    )
    if block_exists is not None:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, detail="Cannot view messages with this user."
        )

    messages = session.scalars(
        select(MessageTable)
        .where(
            or_(
                and_(
                    MessageTable.sender_id == user.id,
                    MessageTable.receiver_id == partner_id,
                ),
                and_(
                    MessageTable.sender_id == partner_id,
                    MessageTable.receiver_id == user.id,
                ),
            )
        )
        .order_by(col(MessageTable.created_at).asc())
    ).all()

    return GetConversationResponseSchema(messages=list(messages))


@_router.patch("/read", response_model=MarkReadResponseSchema)
def mark_messages_read(
    mark_data: MarkReadRequestSchema,
    session: SessionDep,
    user: UserDep,
) -> MarkReadResponseSchema:
    stmt = (
        update(MessageTable)
        .values(is_read=True)
        .where(
            col(MessageTable.id).in_(mark_data.message_ids),
            col(MessageTable.receiver_id) == user.id,
            col(MessageTable.is_read).is_(False),
        )
    )
    result = session.execute(stmt)
    return MarkReadResponseSchema(updated_count=result.rowcount)  # type: ignore[attr-defined]


router.include_router(_router, tags=[RouterTag.MESSAGING])
