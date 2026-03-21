from fastapi import APIRouter, HTTPException, status, Query
from typing import Annotated
from sqlmodel import select, update, insert, delete, col, or_, and_
from sqlalchemy import func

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
from ...lib.dependencies import SessionDep, UserDep, OptionalUserDep
from ...lib.moderation import validate_listing_content
from ....database.tables import ListingTable
from ....database.tables.user import UserBlock as UserBlockTable
from ....database.statements import id_in_selection
from ...lib.consts import RouterTag
from ....lib.models.lib.consts import ListingStatus, ListingCategory
from ...lib.geocoding import geocode_postcode


router = APIRouter(prefix="/listings")
_router = APIRouter()


@_router.get("/", response_model=GetListingsResponseSchema)
def get_listings(
    session: SessionDep,
    query: Annotated[GetListingsQueryParameters, Query()],
    user: OptionalUserDep,
) -> GetListingsResponseSchema:
    selection = select(ListingTable)

    if user is not None:
        blocked_subquery = (
            select(UserBlockTable.blocked_id)
            .where(UserBlockTable.blocker_id == user.id)
            .union(select(UserBlockTable.blocker_id).where(UserBlockTable.blocked_id == user.id))
        )
        selection = selection.where(col(ListingTable.lister_id).notin_(blocked_subquery))

    # Baseline filters: exclude hidden and expired
    selection = selection.where(col(ListingTable.is_hidden).is_(False))
    selection = selection.where(ListingTable.status != ListingStatus.EXPIRED)

    if query.lister_id is not None:
        selection = selection.where(ListingTable.lister_id == query.lister_id)
    if query.reserved_by is not None:
        selection = selection.where(ListingTable.reserved_by == query.reserved_by)
    if ListingFilterOptions.IS_AVAILABLE in query.filters:
        selection = selection.where(ListingTable.status == ListingStatus.AVAILABLE)

    # Distance filter
    if (
        query.latitude is not None
        and query.longitude is not None
        and query.radius_miles is not None
    ):
        radius_meters = query.radius_miles * 1609.34
        distance_expr = func.earth_distance(
            func.ll_to_earth(query.latitude, query.longitude),
            func.ll_to_earth(ListingTable.latitude, ListingTable.longitude),
        )
        selection = selection.where(
            col(ListingTable.latitude).is_not(None),
            col(ListingTable.longitude).is_not(None),
            distance_expr <= radius_meters,
        )
        selection = selection.order_by(distance_expr)

    listings = list(session.scalars(selection).all())

    # Strip pickup_instructions for non-owner/non-reserver
    for listing in listings:
        if user is None or (listing.lister_id != user.id and listing.reserved_by != user.id):
            listing.pickup_instructions = ""

    return GetListingsResponseSchema(listings=listings)


@_router.get("/{listing_id}", response_model=GetListingResponseSchema)
def get_listing(
    listing_id: int, session: SessionDep, user: OptionalUserDep
) -> GetListingResponseSchema:
    selection = select(ListingTable).where(ListingTable.id == listing_id)
    listing = session.scalar(selection)
    if listing is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")

    if user is not None and listing.lister_id != user.id:
        block_exists = session.scalar(
            select(UserBlockTable).where(
                or_(
                    and_(
                        UserBlockTable.blocker_id == user.id,
                        UserBlockTable.blocked_id == listing.lister_id,
                    ),
                    and_(
                        UserBlockTable.blocker_id == listing.lister_id,
                        UserBlockTable.blocked_id == user.id,
                    ),
                )
            )
        )
        if block_exists is not None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Listing not found.")

    if user is None or (listing.lister_id != user.id and listing.reserved_by != user.id):
        listing.pickup_instructions = ""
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

    profane_field = validate_listing_content(
        listing_data.title or existing.title,
        listing_data.description or existing.description,
        listing_data.pickup_instructions
        if listing_data.pickup_instructions is not None
        else existing.pickup_instructions,
    )
    if profane_field is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Inappropriate content detected in {profane_field}.",
        )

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

    # Re-geocode if postcode was updated
    if "postcode" in values:
        coords = geocode_postcode(values["postcode"])
        if coords is not None:
            update_coords_stmt = (
                update(ListingTable)
                .values(latitude=coords[0], longitude=coords[1])
                .where(col(ListingTable.id) == listing_id)
            )
            session.execute(update_coords_stmt)
            session.flush()
            updated = session.scalar(select(ListingTable).where(col(ListingTable.id) == listing_id))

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

    profane_field = validate_listing_content(
        listing_data.title,
        listing_data.description,
        listing_data.pickup_instructions,
    )
    if profane_field is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Inappropriate content detected in {profane_field}.",
        )

    values = listing_data.model_dump()
    if values.get("allergen_notes") is None:
        values["allergen_notes"] = ""
    if values.get("pickup_instructions") is None:
        values["pickup_instructions"] = ""
    if values.get("dietary_categories") is None:
        values["dietary_categories"] = []
    coords = geocode_postcode(listing_data.postcode)
    if coords is not None:
        values["latitude"] = coords[0]
        values["longitude"] = coords[1]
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
            status.HTTP_400_BAD_REQUEST,
            detail="Listing is not available for reservation.",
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
            status.HTTP_403_FORBIDDEN,
            detail="Only the listing owner can mark as collected.",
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
