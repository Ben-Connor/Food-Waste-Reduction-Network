from enum import StrEnum


class OAuthProviderName(StrEnum):
    DISCORD = "discord"
    GITHUB = "github"


class ListingStatus(StrEnum):
    AVAILABLE = "available"
    RESERVED = "reserved"
    COLLECTED = "collected"
    EXPIRED = "expired"


class ListingCategory(StrEnum):
    FRUIT_AND_VEG = "fruit_and_veg"
    MEAT = "meat"
    BAKERY = "bakery"
    DAIRY = "dairy"
    PREPARED = "prepared"
    CANNED = "canned"
    OTHER = "other"
