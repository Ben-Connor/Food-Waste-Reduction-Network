from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update, insert, func

from .schemas import (
    PatchUserRequestSchema,
    PatchUserResponseSchema,
    GetUserResponseSchema,
    PostUserRatingRequestSchema,  # Added
    PostUserRatingResponseSchema,  # Added
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import UserTable, RatingTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib import conditional_model_dump


router = APIRouter(prefix="/user")
_router = APIRouter()


@_router.post("/", response_model=PostUserRatingResponseSchema)
def rate_user(
    rating_data: PostUserRatingRequestSchema, session: SessionDep, user: UserDep
) -> PostUserRatingResponseSchema:
    values = rating_data.model_dump()
    values["rater_id"] = user.id

    stmt = insert(RatingTable).values(**values).returning(RatingTable)
    new_rating = session.scalar(stmt)

    if new_rating is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to add rating.")

    # 2. Fetch the target user to return in the response
    target_user = session.get(UserTable, rating_data.rated_id)
    if not target_user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Target user not found.")

    # 3. Calculate the new average score for the target user
    avg_stmt = select(func.avg(RatingTable.score)).where(RatingTable.rated_id == target_user.id)
    new_average = session.exec(avg_stmt).first() or 0.0

    return PostUserRatingResponseSchema(target_user=target_user, new_average=float(new_average))


@_router.get("/", response_model=GetUserResponseSchema)
def get_user(user: UserDep) -> GetUserResponseSchema:
    return GetUserResponseSchema(user=user)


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


router.include_router(_router, tags=[RouterTag.USER])
