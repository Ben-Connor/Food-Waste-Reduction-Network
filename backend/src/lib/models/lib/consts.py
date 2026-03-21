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


class Allergen(StrEnum):
    CELERY = "celery"
    GLUTEN = "gluten"
    CRUSTACEANS = "crustaceans"
    EGGS = "eggs"
    FISH = "fish"
    LUPIN = "lupin"
    MILK = "milk"
    MOLLUSCS = "molluscs"
    MUSTARD = "mustard"
    TREE_NUTS = "tree_nuts"
    PEANUTS = "peanuts"
    SESAME = "sesame"
    SOYBEANS = "soybeans"
    SULPHITES = "sulphites"
    UNKNOWN = "unknown"


class DietaryCategory(StrEnum):
    ORGANIC = "organic"
    VEGAN = "vegan"
    HALAL = "halal"
    VEGETARIAN = "vegetarian"
    PESCATARIAN = "pescatarian"
    KOSHER = "kosher"
    GLUTEN_FREE = "gluten_free"
    DAIRY_FREE = "dairy_free"
    NUT_FREE = "nut_free"
    NONE = "none"
