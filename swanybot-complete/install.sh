#!/bin/bash

set -e

echo "========================================"
echo "  SwanyBot Complete - Quick Installer"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check prerequisites
check_prerequisites() {
    echo -e "${BLUE}Checking prerequisites...${NC}"

    if ! command -v docker &> /dev/null; then
        echo -e "${RED}Error: Docker is required but not installed.${NC}"
        echo "Please install Docker: https://docs.docker.com/get-docker/"
        exit 1
    fi

    if ! command -v git &> /dev/null; then
        echo -e "${RED}Error: Git is required but not installed.${NC}"
        exit 1
    fi

    echo -e "${GREEN}✓ All prerequisites met${NC}"
    echo ""
}

# Clone or update repository
setup_repository() {
    REPO_DIR="swanybot-complete"

    if [ -d "$REPO_DIR" ]; then
        echo "Repository exists, pulling latest changes..."
        cd "$REPO_DIR"
        git pull origin main 2>/dev/null || echo "Using existing code"
    else
        echo "This is a new installation"
        mkdir -p "$REPO_DIR"
        cd "$REPO_DIR"
    fi
    echo ""
}

# Prompt for API key
setup_api_key() {
    echo -e "${BLUE}API Key Configuration${NC}"

    if [ -z "$ANTHROPIC_API_KEY" ]; then
        echo ""
        echo "An Anthropic API key is required for AI features."
        echo "Get one at: https://console.anthropic.com/"
        echo ""
        read -p "Enter your ANTHROPIC_API_KEY (or press Enter to skip): " api_key

        if [ -n "$api_key" ]; then
            ANTHROPIC_API_KEY="$api_key"
        fi
    fi
    echo ""
}

# Create environment file
create_env_file() {
    echo "Creating environment configuration..."

    cat > .env << EOF
# SwanyBot Complete - Environment Configuration

# Required: Anthropic API Key
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY:-your-api-key-here}

# Optional: Additional API Keys
OPENROUTER_API_KEY=
WISPRFLOW_API_KEY=

# Optional: Supabase (for persistent storage)
SUPABASE_URL=
SUPABASE_KEY=

# Database
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/swanybot
DB_PASSWORD=postgres

# n8n Workflow Automation
N8N_USER=admin
N8N_PASSWORD=admin123

# API URL (for production)
API_URL=http://localhost:4000/graphql
EOF

    echo -e "${GREEN}✓ Environment file created${NC}"
    echo ""
}

# Run setup script
run_setup() {
    echo -e "${BLUE}Running setup...${NC}"

    chmod +x setup.sh
    ./setup.sh
}

# Main
main() {
    check_prerequisites
    setup_repository
    setup_api_key
    create_env_file
    run_setup

    echo ""
    echo "========================================"
    echo -e "${GREEN}  Installation Complete!${NC}"
    echo "========================================"
    echo ""
    echo "SwanyBot Complete is now running!"
    echo ""
    echo "Access your services:"
    echo "  - Frontend:  http://localhost:3000"
    echo "  - GraphQL:   http://localhost:4000/graphql"
    echo "  - AI Engine: http://localhost:8000"
    echo "  - n8n:       http://localhost:5678"
    echo ""
    echo -e "${YELLOW}Note: Make sure to add your ANTHROPIC_API_KEY to .env${NC}"
    echo ""
}

main
