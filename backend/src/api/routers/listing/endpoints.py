from fastapi import APIRouter, HTTPException, status
from sqlmodel import select, update

from .schemas import (
    PatchListingRequestSchema,
    PatchListingResponseSchema,
    GetListingResponseSchema,
)
from ...lib.dependencies import SessionDep, UserDep
from ....database.tables import ListingTable
from ....database.statements import id_in_selection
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
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    existing = session.scalar(selection)
    if existing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if existing.lister_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, detail="Not allowed to modify this listing.")

    values = conditional_model_dump(listing_data)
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


router.include_router(_router, tags=[RouterTag.LISTING])