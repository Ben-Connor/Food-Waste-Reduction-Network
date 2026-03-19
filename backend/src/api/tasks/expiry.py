import asyncio

from sqlmodel import update, col
from sqlalchemy import and_

from ...database import get_session
from ...database.tables import ListingTable
from ...lib.models.lib.consts import ListingStatus
from ...lib import now
from ...configuration import LOGGER

_EXPIRY_CHECK_INTERVAL_SECONDS = 60


def _expire_listings() -> int:
    """Mark expired AVAILABLE listings as EXPIRED. Returns the count of expired listings."""
    with get_session() as session:
        stmt = (
            update(ListingTable)
            .where(
                and_(
                    col(ListingTable.status) == ListingStatus.AVAILABLE,
                    col(ListingTable.expiry_date) < now(),
                )
            )
            .values(status=ListingStatus.EXPIRED)
        )
        result = session.execute(stmt)
        count = result.rowcount  # type: ignore[attr-defined]
        if count > 0:
            LOGGER.info("expired_listings", extra={"count": count})
        return int(count)


async def expire_listings_loop() -> None:
    """Periodically check for and expire stale listings."""
    while True:
        try:
            _expire_listings()
        except Exception:
            LOGGER.exception("expire_listings_error")
        await asyncio.sleep(_EXPIRY_CHECK_INTERVAL_SECONDS)
