#!/bin/bash

set -e

echo "========================================"
echo "  SwanyBot Complete - Setup Script"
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
        echo -e "${RED}Error: Docker is not installed${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓${NC} Docker found"

    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        echo -e "${RED}Error: Docker Compose is not installed${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓${NC} Docker Compose found"

    if ! command -v node &> /dev/null; then
        echo -e "${YELLOW}Warning: Node.js not found (optional for local development)${NC}"
    else
        echo -e "${GREEN}✓${NC} Node.js found: $(node --version)"
    fi

    if ! command -v python3 &> /dev/null; then
        echo -e "${YELLOW}Warning: Python 3 not found (optional for local development)${NC}"
    else
        echo -e "${GREEN}✓${NC} Python 3 found: $(python3 --version)"
    fi

    echo ""
}

# Create .env file if it doesn't exist
setup_env() {
    if [ ! -f .env ]; then
        echo "Creating .env file from template..."
        cp .env.example .env
        echo -e "${YELLOW}Please edit .env and add your API keys${NC}"
    else
        echo -e "${GREEN}✓${NC} .env file exists"
    fi
    echo ""
}

# Install local dependencies (optional)
install_local_deps() {
    echo "Installing local dependencies..."

    if command -v pip3 &> /dev/null; then
        echo "Installing Python dependencies..."
        cd ai-engine
        pip3 install -r requirements.txt --quiet || echo -e "${YELLOW}Warning: Some Python deps failed${NC}"
        cd ..
    fi

    if command -v npm &> /dev/null; then
        echo "Installing Backend dependencies..."
        cd backend
        npm install --silent
        npx prisma generate --schema=prisma/schema.prisma || true
        cd ..

        echo "Installing Frontend dependencies..."
        cd frontend
        npm install --silent
        cd ..

        echo "Installing Workflow dependencies..."
        cd workflows
        npm install --silent
        cd ..
    fi

    echo -e "${GREEN}✓${NC} Local dependencies installed"
    echo ""
}

# Build Docker images
build_docker() {
    echo "Building Docker images..."
    docker-compose build
    echo -e "${GREEN}✓${NC} Docker images built"
    echo ""
}

# Start services
start_services() {
    echo "Starting services..."
    docker-compose up -d

    echo "Waiting for services to be ready..."
    sleep 5

    # Run database migrations
    echo "Running database migrations..."
    docker-compose exec -T backend npx prisma migrate deploy 2>/dev/null || \
        echo -e "${YELLOW}Note: Migration will run on first backend start${NC}"

    echo ""
}

# Print success message
print_success() {
    echo "========================================"
    echo -e "${GREEN}  SwanyBot Complete - Setup Complete!${NC}"
    echo "========================================"
    echo ""
    echo "Your services are running at:"
    echo "  Frontend:  http://localhost:3000"
    echo "  Backend:   http://localhost:4000"
    echo "  GraphQL:   http://localhost:4000/graphql"
    echo "  AI Engine: http://localhost:8000"
    echo "  n8n:       http://localhost:5678"
    echo ""
    echo "Useful commands:"
    echo "  make dev      - Start development environment"
    echo "  make logs     - View logs"
    echo "  make restart  - Restart services"
    echo "  make clean    - Stop and remove containers"
    echo ""
    echo -e "${YELLOW}Don't forget to add your API keys to .env!${NC}"
    echo ""
}

# Main execution
main() {
    check_requirements
    setup_env
    install_local_deps
    build_docker
    start_services
    print_success
}

main
