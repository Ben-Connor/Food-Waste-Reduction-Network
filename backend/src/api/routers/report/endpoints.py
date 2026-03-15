from fastapi import APIRouter, HTTPException, status
from typing import Annotated
from sqlmodel import select, insert
from sqlalchemy.exc import IntegrityError
from psycopg2.errors import ForeignKeyViolation

from .schemas import (
    PostReportRequestSchema,
    PostReportResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ReportsTable
from ...lib.consts import RouterTag

router = APIRouter(prefix="/reports")
_router = APIRouter()


@_router.post(
    "/",
    response_model=PostReportResponseSchema,
    status_code=status.HTTP_201_CREATED,
)
def create_report(
    report_data: PostReportRequestSchema,
    session: SessionDep,
    user: UserDep,
) -> PostReportResponseSchema:
    values = report_data.model_dump()
    stmt = (
        insert(ReportsTable)
        .values(**values, reporter_id=user.id)
        .returning(ReportsTable)
    )
    try:
        new_report = session.scalar(stmt)
    except IntegrityError as exc:
        # if the listing_id FK is invalid
        if isinstance(exc.orig, ForeignKeyViolation):
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                detail="Cannot report a non‑existent listing.",
            )
        raise
    if new_report is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to create report.")
    return PostReportResponseSchema(report=new_report)


router.include_router(_router, tags=[RouterTag.REPORT])