test:
	ENVIRONMENT=test poetry run pytest tests
mypy:
	MYPY_FORCE_COLOR=1 poetry run mypy src tests alembic mypy-plugins --show-traceback
lint:
	poetry run ruff check src tests alembic mypy-plugins

coverage:
	bunx http-server ./htmlcov

github-upload-secrets:
	GH_REPO="Ben-Connor/Food-Waste-Reduction-Network" ./scripts/upload-secrets.sh ./env/.env.test

database:
	docker compose -f ../docker/docker-compose.database.yml build
	docker compose -f ../docker/docker-compose.database.yml up --remove-orphans --detach --wait
	docker compose -f ../docker/docker-compose.database.yml exec alembic-migrations poetry run alembic upgrade head
	psql -h 127.0.0.1 -p 5432 -U fwrn
database-down:
	docker compose -f ../docker/docker-compose.database.yml down --remove-orphans --volumes
database-revision:
	@if [ -z "$(m)" ]; then \
		echo "Please provide a message with 'make database-revision m=\"{message}\"'"; \
		exit 1; \
	fi
	docker compose -f ../docker/docker-compose.database.yml build
	docker compose -f ../docker/docker-compose.database.yml up --remove-orphans --detach --wait
	docker compose -f ../docker/docker-compose.database.yml exec alembic-migrations poetry run alembic upgrade head
	docker compose -f ../docker/docker-compose.database.yml exec alembic-migrations poetry run alembic revision --autogenerate -m "$(m)"
	docker compose -f ../docker/docker-compose.database.yml down --remove-orphans --volumes
database-revisions-ownership:
	sudo chown -R $(shell id -u):$(shell id -g) ./alembic/versions
