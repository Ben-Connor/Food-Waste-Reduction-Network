from fastapi import APIRouter, HTTPException, status, Query
from typing import Annotated
from sqlmodel import select, update, insert, delete, col

from .schemas import (
    PatchListingRequestSchema,
    PatchListingResponseSchema,
    GetListingResponseSchema,
    PostListingRequestSchema,
    PostListingResponseSchema,
    DeleteListingResponseSchema,
    GetListingsResponseSchema,
    GetListingsQueryParameters,
    ListingFilterOptions,
    ReserveListingResponseSchema,
    CollectListingResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ListingTable
from ....database.tables.user import UserBlock as UserBlockTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib.models.lib.consts import ListingStatus, ListingCategory


router = APIRouter(prefix="/listings")
_router = APIRouter()


@_router.get("/", response_model=GetListingsResponseSchema)
def get_listings(
    session: SessionDep,
    query: Annotated[GetListingsQueryParameters, Query()],
    user: UserDep,
) -> GetListingsResponseSchema:
    selection = select(ListingTable)

    blocked_subquery = select(UserBlockTable.blocked_id).where(UserBlockTable.blocker_id == user.id)
    selection = selection.where(col(ListingTable.lister_id).notin_(blocked_subquery))

    if query.lister_id is not None:
        selection = selection.where(ListingTable.lister_id == query.lister_id)
    if query.reserved_by is not None:
        selection = selection.where(ListingTable.reserved_by == query.reserved_by)
    if ListingFilterOptions.IS_AVAILABLE in query.filters:
        selection = selection.where(ListingTable.status == ListingStatus.AVAILABLE)

    listings = session.scalars(selection).all()
    return GetListingsResponseSchema(listings=list(listings))


@_router.get("/{listing_id}", response_model=GetListingResponseSchema)
def get_listing(listing_id: int, session: SessionDep) -> GetListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    listing = session.scalar(selection)
    if listing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    return GetListingResponseSchema(listing=listing)


@_router.patch("/{listing_id}", response_model=PatchListingResponseSchema)
def update_listing(
    listing_data: PatchListingRequestSchema,
    listing_id: int,
    session: SessionDep,
    user: UserDep,
) -> PatchListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.lister_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not allowed to modify this listing.")

    values = listing_data.model_dump(exclude_unset=True)
    stmt = (
        (
            update(ListingTable)
            .values(**values)
            .where(id_in_selection(ListingTable, selection))
            .returning(ListingTable)
        )
        if values
        else selection
    )
    updated = session.scalar(stmt)
    if updated is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to update listing.")
    return PatchListingResponseSchema(listing=updated)


@_router.post("/", response_model=PostListingResponseSchema, status_code=status.HTTP_201_CREATED)
def create_listing(
    listing_data: PostListingRequestSchema,
    session: SessionDep,
    user: UserDep,
) -> PostListingResponseSchema:
    if listing_data.category in [ListingCategory.PREPARED, ListingCategory.MEAT]:
        if not listing_data.safety_questionnaire_completed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Safety questionnaire must be completed for high-risk food categories.",
            )

    values = listing_data.model_dump()
    stmt = insert(ListingTable).values(**values, lister_id=user.id).returning(ListingTable)
    new_listing = session.scalar(stmt)
    if new_listing is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to create listing.")
    return PostListingResponseSchema(listing=new_listing)


@_router.delete("/{listing_id}", response_model=DeleteListingResponseSchema)
def delete_listing(
    listing_id: int,
    session: SessionDep,
    user: UserDep,
) -> DeleteListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.lister_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not allowed to delete this listing.")

    stmt = (
        delete(ListingTable)
        .where(ListingTable.id == listing_id)  # type: ignore[arg-type]
        .returning(ListingTable)
    )
    deleted_id = session.scalar(stmt)
    if deleted_id is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to delete listing.")
    return DeleteListingResponseSchema(listing_id=listing_id)


@_router.post("/{listing_id}/reserve", response_model=ReserveListingResponseSchema)
def reserve_listing(
    listing_id: int,
    session: SessionDep,
    user: UserDep,
) -> ReserveListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.lister_id == user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, detail="You cannot reserve your own listing."
        )
    if existing.status != ListingStatus.AVAILABLE:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, detail="Listing is not available for reservation."
        )

    stmt = (
        update(ListingTable)
        .values(status=ListingStatus.RESERVED, reserved_by=user.id)
        .where(id_in_selection(ListingTable, selection))
        .returning(ListingTable)
    )
    updated = session.scalar(stmt)
    if updated is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to reserve listing.")
    return ReserveListingResponseSchema(listing=updated)


@_router.post("/{listing_id}/collect", response_model=CollectListingResponseSchema)
def collect_listing(
    listing_id: int,
    session: SessionDep,
    user: UserDep,
) -> CollectListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.lister_id != user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, detail="Only the listing owner can mark as collected."
        )
    if existing.status != ListingStatus.RESERVED:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail="Listing must be reserved before it can be collected.",
        )

    stmt = (
        update(ListingTable)
        .values(status=ListingStatus.COLLECTED)
        .where(id_in_selection(ListingTable, selection))
        .returning(ListingTable)
    )
    updated = session.scalar(stmt)
    if updated is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, detail="Failed to mark listing as collected."
        )
    return CollectListingResponseSchema(listing=updated)


@_router.post("/{listing_id}/unreserve", response_model=ReserveListingResponseSchema)
def unreserve_listing(
    listing_id: int,
    session: SessionDep,
    user: UserDep,
) -> ReserveListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.reserved_by != user.id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN,
            detail="Only the user who reserved the listing can unreserve it.",
        )
    if existing.status != ListingStatus.RESERVED:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            detail="Listing must be reserved before it can be unreserved.",
        )

    stmt = (
        update(ListingTable)
        .values(status=ListingStatus.AVAILABLE, reserved_by=None)
        .where(id_in_selection(ListingTable, selection))
        .returning(ListingTable)
    )
    updated = session.scalar(stmt)
    if updated is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to unreserve listing.")
    return ReserveListingResponseSchema(listing=updated)


router.include_router(_router, tags=[RouterTag.LISTING])
