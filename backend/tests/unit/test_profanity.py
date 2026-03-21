from src.api.lib.moderation.profanity import (
    _contains_profanity,
    validate_listing_content,
)


def test_clean_text_passes() -> None:
    assert not _contains_profanity("Fresh organic apples from my garden")


def test_profane_text_detected() -> None:
    assert _contains_profanity("This is a shit listing")


def test_case_insensitive_detection() -> None:
    assert _contains_profanity("What the FUCK")


def test_partial_word_not_detected() -> None:
    """Words like 'class' or 'assume' should not trigger profanity detection."""
    assert not _contains_profanity("This is a classic assumption")


def test_validate_listing_content_clean() -> None:
    result = validate_listing_content("Fresh Bread", "Delicious sourdough", "Pick up at gate")
    assert result is None


def test_validate_listing_content_title_profane() -> None:
    result = validate_listing_content("Shit Bread", "Delicious sourdough", None)
    assert result == "title"


def test_validate_listing_content_description_profane() -> None:
    result = validate_listing_content("Fresh Bread", "This damn bread", None)
    assert result == "description"
