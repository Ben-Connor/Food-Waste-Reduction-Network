from fastapi import APIRouter, HTTPException, status, Query
from typing import Annotated
from sqlmodel import select, update, insert, delete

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
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ListingTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib.models.lib.consts import ListingStatus, ListingCategory


router = APIRouter(prefix="/listings")
_router = APIRouter()


@_router.get("/", response_model=GetListingsResponseSchema)
def get_listings(
    session: SessionDep,
    query: Annotated[GetListingsQueryParameters, Query()],
) -> GetListingsResponseSchema:
    selection = select(ListingTable)

    if query.lister_id is not None:
        selection = selection.where(ListingTable.lister_id == query.lister_id)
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


router.include_router(_router, tags=[RouterTag.LISTING])
