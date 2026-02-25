dev:
	docker compose -f ./docker/docker-compose.database.yml -f ./docker/docker-compose.dev.yml build
	docker compose -f ./docker/docker-compose.database.yml -f ./docker/docker-compose.dev.yml up --remove-orphans
down:
	docker compose -f ./docker/docker-compose.database.yml -f ./docker/docker-compose.dev.yml down --remove-orphans --volumes
test:
	$(MAKE) -C ./backend test
lint:
	$(MAKE) -C ./backend lint
pre-commit:
	pre-commit run --all-files
