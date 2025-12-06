from pydantic_settings import BaseSettings, SettingsConfigDict

from .consts import Environment


class _Environment(BaseSettings):
    ENVIRONMENT: Environment

    model_config = SettingsConfigDict(extra="ignore")


def get_environment() -> Environment:
    return _Environment().ENVIRONMENT  # type: ignore[call-arg]
