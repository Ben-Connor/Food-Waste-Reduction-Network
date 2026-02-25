from src.configuration import CONFIGURATION


def test_environment() -> None:
    assert CONFIGURATION.is_testing()
