from fastapi import APIRouter, HTTPException, status
from sqlmodel import insert, select, update, col
from sqlalchemy.exc import IntegrityError

from .schemas import (
    PostReportRequestSchema,
    PostReportResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ReportsTable, ListingTable
from ...lib.consts import RouterTag
from ....configuration import LOGGER

REPORT_HIDE_THRESHOLD = 3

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
    stmt = insert(ReportsTable).values(**values, reporter_id=user.id).returning(ReportsTable)
    try:
        new_report = session.scalar(stmt)
    except IntegrityError as exc:
        if exc.orig is not None and hasattr(exc.orig, "pgcode") and exc.orig.pgcode == "23503":
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                detail="Cannot report a non-existent listing.",
            )
        raise
    if new_report is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to create report.")

    # Increment report_count and auto-hide if threshold reached
    listing_stmt = select(ListingTable).where(col(ListingTable.id) == report_data.listing_id)
    listing = session.scalar(listing_stmt)
    if listing is not None:
        new_count = listing.report_count + 1
        hide = new_count >= REPORT_HIDE_THRESHOLD
        update_stmt = (
            update(ListingTable)
            .where(col(ListingTable.id) == report_data.listing_id)
            .values(report_count=new_count, is_hidden=hide)
        )
        session.execute(update_stmt)

    LOGGER.warning(
        "report_created",
        extra={
            "reporter_id": user.id,
            "listing_id": report_data.listing_id,
            "reason": report_data.reason,
        },
    )

    return PostReportResponseSchema(report=new_report)


router.include_router(_router, tags=[RouterTag.REPORT])
