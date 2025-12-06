from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update

from .schemas import (
    PatchUserRequestSchema,
    PatchUserResponseSchema,
    GetUserResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import UserTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib import conditional_model_dump


router = APIRouter(prefix="/user")
_router = APIRouter()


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
