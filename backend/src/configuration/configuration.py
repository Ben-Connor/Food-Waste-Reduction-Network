from pathlib import Path

from pydantic import AnyHttpUrl
from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict,
    PydanticBaseSettingsSource,
)
from starlette.config import Config

from .lib import get_environment, DockerSecretsKebabSettingsSource
from .lib.consts import Environment, LOCAL_ENVIRONMENTS


class FWRNConfiguration(BaseSettings):
    ENVIRONMENT: Environment

    BACKEND_BASE_URL: AnyHttpUrl
    FRONTEND_BASE_URL: AnyHttpUrl

    DATABASE_URL: str
    SEED_DATABASE: bool

    SESSION_MIDDLEWARE_SECRET_KEY: str
    JWT_SECRET_KEY: str

    DISCORD_CLIENT_ID: str
    DISCORD_CLIENT_SECRET: str

    GH_CLIENT_ID: str
    GH_CLIENT_SECRET: str

    PYTHONUNBUFFERED: str = "1"

    def is_testing(self) -> bool:
        return self.ENVIRONMENT == Environment.TEST

    def is_development(self) -> bool:
        return self.ENVIRONMENT == Environment.DEVELOPMENT

    def is_staging(self) -> bool:
        return False  # TODO: Staging

    def is_production(self) -> bool:
        return False  # TODO: Staging

    def starlette_configuration(self) -> Config:
        return Config(environ=self.model_dump())


def _get_configuration() -> FWRNConfiguration:
    if (environment := get_environment()) in LOCAL_ENVIRONMENTS:

        class LocalFWRNConfiguration(FWRNConfiguration):
            model_config = SettingsConfigDict(env_file=Path(f"./env/.env.{environment}"))

        return LocalFWRNConfiguration()  # type: ignore[call-arg]

    class DockerFWRNConfiguration(FWRNConfiguration):
        @classmethod
        def settings_customise_sources(
            cls,
            settings_cls: type[BaseSettings],
            init_settings: PydanticBaseSettingsSource,
            env_settings: PydanticBaseSettingsSource,
            dotenv_settings: PydanticBaseSettingsSource,
            file_secret_settings: PydanticBaseSettingsSource,
        ) -> tuple[PydanticBaseSettingsSource, ...]:
            return (
                init_settings,
                env_settings,
                DockerSecretsKebabSettingsSource(settings_cls, secrets_dir=Path("/run/secrets")),
            )

    return DockerFWRNConfiguration()  # type: ignore[call-arg]


CONFIGURATION = _get_configuration()
