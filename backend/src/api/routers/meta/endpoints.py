from fastapi import APIRouter
from sqlmodel import select, func

from .schemas import (
    GetIsHealthyResponseSchema,
    GetStatsResponseSchema,
    CategoryCount,
    StatusCount,
)
from ...lib.consts import RouterTag
from ...lib.dependencies import AdminDep, SessionDep
from ....database.tables import UserTable, ListingTable, ReportsTable
from ....lib.models.lib.consts import ListingStatus


router = APIRouter()
_router = APIRouter()


@_router.get("/health", response_model=GetIsHealthyResponseSchema)
def get_is_healthy() -> GetIsHealthyResponseSchema:
    return GetIsHealthyResponseSchema(is_healthy=True)


@_router.get("/stats", response_model=GetStatsResponseSchema)
def get_stats(session: SessionDep, user: AdminDep) -> GetStatsResponseSchema:
    total_listings = session.scalar(select(func.count()).select_from(ListingTable)) or 0
    total_collected = (
        session.scalar(
            select(func.count())
            .select_from(ListingTable)
            .where(ListingTable.status == ListingStatus.COLLECTED)
        )
        or 0
    )
    total_users = session.scalar(select(func.count()).select_from(UserTable)) or 0
    total_reports = session.scalar(select(func.count()).select_from(ReportsTable)) or 0

    category_rows = session.exec(
        select(ListingTable.category, func.count().label("count")).group_by(ListingTable.category)
    ).all()
    listings_by_category = [
        CategoryCount(category=str(row[0]), count=row[1]) for row in category_rows
    ]

    status_rows = session.exec(
        select(ListingTable.status, func.count().label("count")).group_by(ListingTable.status)
    ).all()
    listings_by_status = [StatusCount(status=str(row[0]), count=row[1]) for row in status_rows]

    return GetStatsResponseSchema(
        total_listings=total_listings,
        total_collected=total_collected,
        total_users=total_users,
        total_reports=total_reports,
        listings_by_category=listings_by_category,
        listings_by_status=listings_by_status,
    )


router.include_router(_router, tags=[RouterTag.META])
