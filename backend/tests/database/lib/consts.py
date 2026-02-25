from pathlib import Path

from alembic.config import Config as AlembicConfiguration


POSTGRESQL_CONTAINER_IMAGE = "postgres:18"
ALEMBIC_CONFIGURATION = AlembicConfiguration(Path("./alembic.ini"))
POSTGRESQL_CONTAINER_HEALTHCHECK = {
    "test": ["CMD-SHELL", "pg_isready -U racelink -d racelink"],
    "interval": 1_000_000_000,
    "timeout": 3_000_000_000,
    "retries": 10,
    "start_period": 1_000_000_000,
}
NO_USER_TABLES = ["alembic_version"]
N_TABLES = 6
