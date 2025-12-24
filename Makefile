.PHONY: setup dev build deploy clean test migrate

setup:
	@chmod +x setup.sh && ./setup.sh

dev:
	@docker-compose up -d
	@echo "Running:"
	@echo "  Dashboard: http://localhost:3000"
	@echo "  API: http://localhost:4000/graphql"
	@echo "  n8n: http://localhost:5678"

build:
	@docker-compose build

deploy:
	@docker-compose -f docker-compose.prod.yml up -d
	@make migrate

test:
	@docker-compose exec ai-engine pytest
	@docker-compose exec backend npm test

clean:
	@docker-compose down -v

migrate:
	@docker-compose exec backend npx prisma migrate deploy

logs:
	@docker-compose logs -f

restart:
	@docker-compose restart
