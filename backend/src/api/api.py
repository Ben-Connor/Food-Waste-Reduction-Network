import asyncio
from contextlib import asynccontextmanager
from typing import AsyncIterator
from ..database.seed import seed_database
from .tasks import expire_listings_loop

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from .routers import (
    auth_router,
    meta_router,
    user_router,
    listing_router,
    message_router,
    message_ws_router,
    report_router,
)
from .lib.consts import API_ORIGINS, API_PREFIX, ALL
from ..configuration import CONFIGURATION


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    seed_database()
    task = asyncio.create_task(expire_listings_loop())
    try:
        yield
    finally:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    SessionMiddleware,
    secret_key=CONFIGURATION.SESSION_MIDDLEWARE_SECRET_KEY,
    https_only=True,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=API_ORIGINS,
    allow_credentials=True,
    allow_methods=[ALL],
    allow_headers=[ALL],
)

app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(meta_router, prefix=API_PREFIX)
app.include_router(user_router, prefix=API_PREFIX)
app.include_router(listing_router, prefix=API_PREFIX)
app.include_router(message_router, prefix=API_PREFIX)
app.include_router(message_ws_router)
app.include_router(report_router, prefix=API_PREFIX)
