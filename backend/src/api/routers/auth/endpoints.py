from fastapi import APIRouter, HTTPException, status, Request
from fastapi.responses import RedirectResponse
from authlib.integrations.base_client import MismatchingStateError
from sqlmodel import delete, and_, exists

from ....auth import OAUTH_PROVIDER_LOOKUP
from ...lib.schemas import RequestSessionSchema
from ....lib.models.lib.consts import OAuthProviderName
from .consts import LOGIN_REDIRECT_URL, LOGOUT_REDIRECT_URL
from ...lib.dependencies import SessionDep, RequestSessionDep
from ...lib.consts import AUTHENTICATION_SESSION_DURATION, RouterTag
from ....database.tables import AuthenticationSessionTable
from ....database.statements import upsert
from ....lib import now


router = APIRouter(prefix="/auth")
_router = APIRouter()


@_router.get("/logout", status_code=302)
async def logout(
    request: Request, request_session: RequestSessionDep, session: SessionDep
) -> RedirectResponse:
    RequestSessionSchema.clear_cookie(request.session)
    if request_session:
        session.exec(
            delete(AuthenticationSessionTable).where(
                AuthenticationSessionTable.id == request_session.session_id  # type: ignore[arg-type]
            )
        )
    return RedirectResponse(url=LOGOUT_REDIRECT_URL, status_code=302)


@_router.get("/{oauth_provider_name}", status_code=302)
async def get_oauth_redirect(
    request: Request,
    oauth_provider_name: OAuthProviderName,
    request_session: RequestSessionDep,
    session: SessionDep,
) -> RedirectResponse:
    oauth_provider = OAUTH_PROVIDER_LOOKUP[oauth_provider_name]
    if request_session is not None:
        stmt = (
            exists(AuthenticationSessionTable)
            .where(
                and_(
                    AuthenticationSessionTable.id == request_session.session_id,
                    AuthenticationSessionTable.expires_at <= request_session.expires_at,
                )
            )
            .select()
        )
        authentication_session_exists = session.scalar(stmt)
        if authentication_session_exists:
            return RedirectResponse(url=LOGIN_REDIRECT_URL, status_code=302)
    return await oauth_provider.authorized_redirect(request)


@_router.get("/{oauth_provider_name}/callback", status_code=302)
async def get_oauth_callback(
    request: Request, oauth_provider_name: OAuthProviderName, session: SessionDep
) -> RedirectResponse:
    oauth_provider = OAUTH_PROVIDER_LOOKUP[oauth_provider_name]
    try:
        oauth_user = await oauth_provider.get_oauth_user(request)
    except MismatchingStateError:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Invalid CSRF state.",
        )
    try:
        user_table = oauth_user.link()
    except ValueError as e:
        if str(e) == "UNIVERSITY_EMAIL_REQUIRED":
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "UNIVERSITY_EMAIL_REQUIRED",
            )
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "User is invalid.",
        )
    stmt = (
        upsert(AuthenticationSessionTable)
        .values(
            user_id=user_table.id,
            expires_at=now() + AUTHENTICATION_SESSION_DURATION,
        )
        .returning(AuthenticationSessionTable)
    )
    authentication_session_table = session.scalar(stmt)
    if authentication_session_table is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "AUthentication session is invalid.",
        )
    RequestSessionSchema.mutate_cookie(
        request.session,
        session_id=authentication_session_table.id,
        expires_at=authentication_session_table.expires_at,
    )
    return RedirectResponse(url=LOGIN_REDIRECT_URL, status_code=302)


router.include_router(_router, tags=[RouterTag.AUTH])
