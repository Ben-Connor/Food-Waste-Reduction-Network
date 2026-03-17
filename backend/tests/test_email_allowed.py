from src.auth.oauth_user.oauth_user import email_allowed


def test_valid_university_email() -> None:
    allowed = ["*.ac.uk"]
    assert email_allowed("student@bath.ac.uk", allowed) is True
    assert email_allowed("student@cs.bath.ac.uk", allowed) is True


def test_invalid_university_email() -> None:
    allowed = ["*.ac.uk"]
    assert email_allowed("student@gmail.com", allowed) is False
    assert email_allowed("invalid-email", allowed) is False
    assert email_allowed("student@ac.uk", allowed) is False
