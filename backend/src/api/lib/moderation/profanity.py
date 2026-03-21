import re

# A curated subset of commonly used profane words. Case-insensitive matching.
_PROFANITY_WORDS: frozenset[str] = frozenset(
    {
        "fuck",
        "shit",
        "ass",
        "bitch",
        "damn",
        "crap",
        "dick",
        "bastard",
        "cunt",
        "piss",
        "cock",
        "wanker",
        "twat",
        "bollocks",
        "arse",
        "bugger",
        "tosser",
        "bellend",
        "knob",
        "slut",
        "whore",
        "prick",
    }
)

_WORD_BOUNDARY_PATTERN = re.compile(r"\b\w+\b")


def _contains_profanity(text: str) -> bool:
    """Check if text contains any profane words (case-insensitive, word-boundary matching)."""
    words = _WORD_BOUNDARY_PATTERN.findall(text.lower())
    return bool(set(words) & _PROFANITY_WORDS)


def validate_listing_content(
    title: str,
    description: str,
    pickup_instructions: str | None = None,
) -> str | None:
    """Validate listing text fields for profanity.

    Returns the name of the first field containing profanity, or None if clean.
    """
    if _contains_profanity(title):
        return "title"
    if _contains_profanity(description):
        return "description"
    if pickup_instructions and _contains_profanity(pickup_instructions):
        return "pickup instructions"
    return None
