.PHONY: setup dev build deploy migrate logs restart clean test help

# Default target
help:
	@echo "SwanyBot Complete - Available Commands"
	@echo "======================================="
	@echo "make setup    - Initial setup and installation"
	@echo "make dev      - Start development environment"
	@echo "make build    - Build all Docker images"
	@echo "make deploy   - Deploy to production"
	@echo "make migrate  - Run database migrations"
	@echo "make logs     - View logs from all services"
	@echo "make restart  - Restart all services"
	@echo "make clean    - Stop and remove all containers"
	@echo "make test     - Run tests"

# Initial setup
setup:
	@echo "Setting up SwanyBot Complete..."
	chmod +x setup.sh
	./setup.sh

# Start development environment
dev:
	@echo "Starting development environment..."
	docker-compose up -d
	@echo ""
	@echo "SwanyBot Complete is starting!"
	@echo "================================"
	@echo "Frontend:  http://localhost:3000"
	@echo "Backend:   http://localhost:4000"
	@echo "GraphQL:   http://localhost:4000/graphql"
	@echo "AI Engine: http://localhost:8000"
	@echo "n8n:       http://localhost:5678"
	@echo ""

# Build all Docker images
build:
	@echo "Building Docker images..."
	docker-compose build

# Deploy to production
deploy:
	@echo "Deploying to production..."
	docker-compose -f docker-compose.prod.yml up -d --build
	@echo "Running migrations..."
	docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy
	@echo "Deployment complete!"

# Run database migrations
migrate:
	@echo "Running database migrations..."
	docker-compose exec -T backend npx prisma migrate deploy

# View logs
logs:
	docker-compose logs -f

# View logs for specific service
logs-%:
	docker-compose logs -f $*

# Restart all services
restart:
	@echo "Restarting all services..."
	docker-compose restart

# Restart specific service
restart-%:
	docker-compose restart $*

# Stop and clean up
clean:
	@echo "Stopping and removing containers..."
	docker-compose down -v
	@echo "Cleanup complete!"

# Run tests
test:
	@echo "Running tests..."
	cd backend && npm test
	cd frontend && npm test

# Generate Prisma client
prisma-generate:
	docker-compose exec -T backend npx prisma generate

# Open Prisma Studio
prisma-studio:
	docker-compose exec -T backend npx prisma studio

# Shell into a service
shell-%:
	docker-compose exec $* sh

# Check health of all services
health:
	@echo "Checking service health..."
	@curl -s http://localhost:8000/health | jq . || echo "AI Engine: Not responding"
	@curl -s http://localhost:4000/health | jq . || echo "Backend: Not responding"
	@echo ""

# View resource usage
stats:
	docker stats --no-stream
