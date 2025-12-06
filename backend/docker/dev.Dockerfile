FROM python:3.13-slim AS base

WORKDIR /app

RUN apt-get update && \
    apt-get install -y curl && \
    curl -sSL https://install.python-poetry.org | python3 - && \
    ln -s /root/.local/bin/poetry /usr/local/bin/poetry

ENV PATH="$PATH:/root/.local/bin"

COPY ../pyproject.toml ../poetry.lock ../alembic.ini /app/
COPY ../alembic /app/alembic/
COPY ../src /app/src/
COPY ../env/.env.dev /app/.env

RUN mkdir /app/logs && touch /app/logs/log.jsonl
RUN poetry config virtualenvs.create false && \
    poetry install --no-interaction --no-ansi --without dev

CMD ["poetry", "run", "python", "-m", "src.api"]
