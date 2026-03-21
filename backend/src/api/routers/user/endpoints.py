from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update, insert, func
from sqlalchemy.exc import IntegrityError
from psycopg2.errors import ForeignKeyViolation

from .schemas import (
    PatchUserRequestSchema,
    PatchUserResponseSchema,
    GetUserResponseSchema,
    GetPublicUserResponseSchema,
    PostUserRatingRequestSchema,
    PostUserRatingResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import UserTable, RatingTable
from ....database.tables.user import UserBlock as UserBlockTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib import conditional_model_dump


router = APIRouter(prefix="/users")
_router = APIRouter()


@_router.post("/rating/{target_user_id}", response_model=PostUserRatingResponseSchema)
def rate_user(
    rating_data: PostUserRatingRequestSchema,
    target_user_id: int,
    session: SessionDep,
    user: UserDep,
) -> PostUserRatingResponseSchema:
    if user.id == target_user_id:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail="Cannot submit a self-referential rating.",
        )
    values = rating_data.model_dump()
    stmt = (
        insert(RatingTable)
        .values(
            **values,
            rater_id=user.id,
            rated_user_id=target_user_id,
        )
        .returning(RatingTable)
    )
    try:
        new_rating = session.scalar(stmt)
    except IntegrityError as exc:
        if isinstance(exc.orig, ForeignKeyViolation):
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST, detail="Cannot rate a non-existent user."
            )
        raise
    if new_rating is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to add rating.")

    avg_stmt = select(func.avg(RatingTable.rating)).where(
        RatingTable.rated_user_id == target_user_id
    )
    new_average = session.scalar(avg_stmt)
    if new_average is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail="Error calculating new target user reputation.",
        )

    selection = select(UserTable).where(UserTable.id == target_user_id)
    update_target_stmt = (
        (
            update(UserTable)
            .values(reputation_score=new_average)
            .where(id_in_selection(UserTable, selection))
            .returning(UserTable)
        )
        if values
        else selection
    )

    updated_target_user = session.scalar(update_target_stmt)
    if updated_target_user is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to update user.")

    return PostUserRatingResponseSchema(target_user=updated_target_user)


@_router.get("/", response_model=GetUserResponseSchema)
def get_user(user: UserDep) -> GetUserResponseSchema:
    return GetUserResponseSchema(user=user)


@_router.get("/{user_id}", response_model=GetPublicUserResponseSchema)
def get_public_user(
    user_id: int,
    session: SessionDep,
) -> GetPublicUserResponseSchema:
    selection = select(UserTable).where(UserTable.id == user_id)
    target_user = session.scalar(selection)
    if target_user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="User not found.")
    return GetPublicUserResponseSchema(user=target_user)


@_router.patch("/", response_model=PatchUserResponseSchema)
def update_user(
    user_data: PatchUserRequestSchema, session: SessionDep, user: UserDep
) -> PatchUserResponseSchema:
    values = conditional_model_dump(
        user_data,
        exclude_if_none={"username"},
        exclude_if_unset={"image"},
    )
    selection = select(UserTable).where(UserTable.id == user.id)
    stmt = (
        (
            update(UserTable)
            .values(**values)
            .where(id_in_selection(UserTable, selection))
            .returning(UserTable)
        )
        if values
        else selection
    )

    updated_user = session.scalar(stmt)
    if updated_user is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to update user.")

    return PatchUserResponseSchema(user=updated_user)


@_router.post("/block/{target_user_id}", status_code=status.HTTP_204_NO_CONTENT)
def block_user(
    target_user_id: int,
    session: SessionDep,
    user: UserDep,
) -> None:
    if user.id == target_user_id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="You cannot block yourself.")

    stmt = insert(UserBlockTable).values(blocker_id=user.id, blocked_id=target_user_id)
    try:
        session.execute(stmt)
        session.commit()
    except IntegrityError:
        # User is already blocked or target doesn't exist
        session.rollback()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Unable to block user.")

    return


router.include_router(_router, tags=[RouterTag.USER])
