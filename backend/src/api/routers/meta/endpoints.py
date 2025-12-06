from fastapi import APIRouter

from .schemas import GetIsHealthyResponseSchema
from ...lib.consts import RouterTag


router = APIRouter()
_router = APIRouter()


@_router.get("/health", response_model=GetIsHealthyResponseSchema)
def get_is_healthy() -> GetIsHealthyResponseSchema:
    return GetIsHealthyResponseSchema(is_healthy=True)


router.include_router(_router, tags=[RouterTag.META])
