from __future__ import annotations

from typing import Iterator, AsyncIterator, Annotated

from fastapi import Depends, Request, HTTPException, status
from pydantic import ValidationError
from sqlmodel import select

from ...database import get_session, get_async_session, BegunSession, AsyncBegunSession
from ...database.tables import UserTable, AuthenticationSessionTable
from .schemas import RequestSessionSchema


def get_session_dependency() -> Iterator[BegunSession]:
    with get_session() as session:
        yield session


SessionDep = Annotated[BegunSession, Depends(get_session_dependency)]


async def get_async_session_dependency() -> AsyncIterator[AsyncBegunSession]:
    async with get_async_session() as async_session:
        yield async_session


AsyncSessionDep = Annotated[AsyncBegunSession, Depends(get_async_session_dependency)]


def get_request_session(request: Request) -> RequestSessionSchema | None:
    try:
        return RequestSessionSchema.model_validate(request.session, from_attributes=False)
    except ValidationError:
        return None


RequestSessionDep = Annotated[RequestSessionSchema | None, Depends(get_request_session)]


def get_user_dependency(request_session: RequestSessionDep, session: SessionDep) -> UserTable:
    if request_session is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated properly.",
        )
    user = session.scalar(
        select(UserTable)
        .join(AuthenticationSessionTable)
        .where(AuthenticationSessionTable.id == request_session.session_id)
    )
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated properly.",
        )
    return user


UserDep = Annotated[UserTable, Depends(get_user_dependency)]
