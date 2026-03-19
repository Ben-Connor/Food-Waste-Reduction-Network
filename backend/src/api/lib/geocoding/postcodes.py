import httpx

from ....configuration import LOGGER

_POSTCODES_IO_BASE_URL = "https://api.postcodes.io/postcodes"
_TIMEOUT = 5.0


def geocode_postcode(postcode: str) -> tuple[float, float] | None:
    """Geocode a UK postcode to (latitude, longitude) using postcodes.io.

    Returns None on any failure (network, invalid postcode, etc.).
    """
    try:
        response = httpx.get(
            f"{_POSTCODES_IO_BASE_URL}/{postcode.strip()}",
            timeout=_TIMEOUT,
        )
        if response.status_code != 200:
            LOGGER.warning(
                "geocode_failed",
                extra={"postcode": postcode, "status": response.status_code},
            )
            return None
        data = response.json()
        result = data.get("result")
        if result is None:
            return None
        latitude = result.get("latitude")
        longitude = result.get("longitude")
        if latitude is None or longitude is None:
            return None
        return (float(latitude), float(longitude))
    except Exception:
        LOGGER.warning("geocode_exception", extra={"postcode": postcode}, exc_info=True)
        return None
