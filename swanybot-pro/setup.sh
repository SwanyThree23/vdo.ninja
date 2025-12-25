#!/bin/bash

set -e

echo "========================================"
echo "  SwanyBot Pro - Complete Setup"
echo "========================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check for required tools
check_requirements() {
    echo "Checking requirements..."

    if ! command -v docker &> /dev/null; then
        echo -e "${RED}Docker is not installed. Please install Docker first.${NC}"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        echo -e "${RED}Docker Compose is not installed. Please install Docker Compose first.${NC}"
        exit 1
    fi

    echo -e "${GREEN}All requirements met!${NC}"
}

# Environment Check
check_env() {
    if [ ! -f .env ]; then
        echo -e "${YELLOW}No .env file found. Copying from .env.example...${NC}"
        cp .env.example .env
        echo -e "${YELLOW}Please edit .env file with your configuration (especially ANTHROPIC_API_KEY)${NC}"
        echo "Press Enter to continue after editing, or Ctrl+C to exit..."
        read
    fi
}

# Database Setup
setup_database() {
    echo ""
    echo "Setting up PostgreSQL..."
    docker compose up -d postgres redis

    echo "Waiting for PostgreSQL to be ready..."
    sleep 5

    # Check if postgres is healthy
    until docker compose exec postgres pg_isready -U postgres > /dev/null 2>&1; do
        echo "Waiting for PostgreSQL..."
        sleep 2
    done

    echo -e "${GREEN}PostgreSQL is ready!${NC}"
}

# Backend Setup
setup_backend() {
    echo ""
    echo "Setting up Backend..."
    cd backend

    if [ ! -d "node_modules" ]; then
        echo "Installing dependencies..."
        npm install
    fi

    echo "Generating Prisma client..."
    npx prisma generate

    echo "Running database migrations..."
    npx prisma migrate deploy || npx prisma migrate dev --name init

    echo "Seeding database with demo data..."
    npm run seed || true

    cd ..
    echo -e "${GREEN}Backend setup complete!${NC}"
}

# AI Engine Setup
setup_ai_engine() {
    echo ""
    echo "Setting up AI Engine..."
    cd ai-engine

    if [ ! -d "venv" ]; then
        echo "Creating virtual environment..."
        python3 -m venv venv
    fi

    echo "Installing Python dependencies..."
    source venv/bin/activate
    pip install -r requirements.txt
    deactivate

    cd ..
    echo -e "${GREEN}AI Engine setup complete!${NC}"
}

# Frontend Setup
setup_frontend() {
    echo ""
    echo "Setting up Frontend..."
    cd frontend

    if [ ! -d "node_modules" ]; then
        echo "Installing dependencies..."
        npm install
    fi

    cd ..
    echo -e "${GREEN}Frontend setup complete!${NC}"
}

# Start Services
start_services() {
    echo ""
    echo "Starting all services..."
    docker compose up -d

    echo ""
    echo "Waiting for services to start..."
    sleep 10
}

# Health Checks
run_health_checks() {
    echo ""
    echo "Running health checks..."

    # Check backend
    if curl -sf http://localhost:4000/health > /dev/null 2>&1; then
        echo -e "${GREEN}Backend is healthy${NC}"
    else
        echo -e "${YELLOW}Backend not responding (may still be starting)${NC}"
    fi

    # Check AI engine
    if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}AI Engine is healthy${NC}"
    else
        echo -e "${YELLOW}AI Engine not responding (may still be starting)${NC}"
    fi

    # Check frontend
    if curl -sf http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}Frontend is healthy${NC}"
    else
        echo -e "${YELLOW}Frontend not responding (may still be starting)${NC}"
    fi
}

# Print Summary
print_summary() {
    echo ""
    echo "========================================"
    echo "  Setup Complete!"
    echo "========================================"
    echo ""
    echo "Access your services:"
    echo ""
    echo "  Frontend:     http://localhost:3000"
    echo "  GraphQL API:  http://localhost:4000/graphql"
    echo "  AI Engine:    http://localhost:8000/docs"
    echo ""
    echo "Demo credentials:"
    echo "  Email:    demo@swanybot.com"
    echo "  Password: demo123"
    echo ""
    echo "Useful commands:"
    echo "  View logs:      docker compose logs -f"
    echo "  Stop services:  docker compose down"
    echo "  Restart:        docker compose restart"
    echo ""
}

# Main
main() {
    check_requirements
    check_env
    setup_database
    setup_backend
    setup_ai_engine
    setup_frontend
    start_services
    run_health_checks
    print_summary
}

# Run main function
main
