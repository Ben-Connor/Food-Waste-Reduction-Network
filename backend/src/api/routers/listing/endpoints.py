from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update

from .schemas import (
    PatchListingRequestSchema,
    PatchListingResponseSchema,
    GetListingResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ListingTable
from ...lib.consts import RouterTag
from ....lib import conditional_model_dump

router = APIRouter(prefix="/listing")
_router = APIRouter()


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
    # only the lister may update their listing

    values = conditional_model_dump(listing_data)

    if not values:
        # No fields to update — just return current listing safely
        listing = session.get(ListingTable, listing_id)
        if listing is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
        return PatchListingResponseSchema(listing=listing)

    stmt = (
        update(ListingTable)
        .values(**values)
        .where(
            ListingTable.id == listing_id,
            ListingTable.lister_id == user.id,
        )
        .returning(ListingTable)
    )
    updated = session.scalar(stmt)
    if updated is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Failed to update listing.")
    return PatchListingResponseSchema(listing=updated)


router.include_router(_router, tags=[RouterTag.LISTING])
