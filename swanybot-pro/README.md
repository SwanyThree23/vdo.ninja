# SwanyBot Pro - AI-Powered Feature Builder Platform

SwanyBot Pro is a production-ready full-stack application that allows users to describe features in natural language and automatically generates complete implementation code using Claude AI.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, TailwindCSS, Apollo Client
- **Backend**: Node.js, Express, Apollo Server (GraphQL), Prisma ORM, PostgreSQL
- **AI Engine**: Python FastAPI, Anthropic Claude API, Celery for async processing
- **Infrastructure**: Docker, Docker Compose, PostgreSQL 16, Redis

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 20+ (for local development)
- Python 3.11+ (for local development)
- Anthropic API key

### Setup

1. Clone the repository and navigate to the swanybot-pro directory:
   ```bash
   cd swanybot-pro
   ```

2. Copy the environment file and configure:
   ```bash
   cp .env.example .env
   # Edit .env with your ANTHROPIC_API_KEY
   ```

3. Run the setup script:
   ```bash
   ./setup.sh
   ```

4. Access the application:
   - Frontend: http://localhost:3000
   - GraphQL API: http://localhost:4000/graphql
   - AI Engine: http://localhost:8000/docs

### Demo Credentials

- Email: `demo@swanybot.com`
- Password: `demo123`

## Project Structure

```
swanybot-pro/
├── backend/                 # Node.js GraphQL API
│   ├── prisma/             # Database schema and migrations
│   ├── src/
│   │   ├── resolvers/      # GraphQL resolvers
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Auth, rate limiting
│   │   └── utils/          # Helpers and validators
│   └── Dockerfile
├── frontend/               # Next.js 14 application
│   ├── app/               # App router pages
│   ├── components/        # React components
│   │   ├── ui/           # Base UI components
│   │   ├── features/     # Feature-specific components
│   │   ├── layouts/      # Layout components
│   │   └── code/         # Code viewer
│   └── lib/              # Apollo client, GraphQL ops
├── ai-engine/            # Python FastAPI service
│   ├── services/         # Claude AI integration
│   ├── tasks/           # Celery async tasks
│   ├── models/          # Pydantic schemas
│   └── utils/           # Prompt templates
├── docker-compose.yml
└── setup.sh
```

## Features

- **AI Code Generation**: Describe features in natural language and get production-ready code
- **Multi-mode Builds**: Generate frontend, backend, database, API, tests, or full-stack code
- **Real-time Updates**: GraphQL subscriptions for live build status
- **Project Organization**: Organize features into projects
- **Build History**: Track all code generations with token usage and duration
- **User Authentication**: JWT-based auth with API key support
- **Rate Limiting**: Tiered rate limits (free, pro, enterprise)

## Development

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### AI Engine

```bash
cd ai-engine
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## API Documentation

### GraphQL Playground

Access at http://localhost:4000/graphql

### AI Engine OpenAPI

Access at http://localhost:8000/docs

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `ANTHROPIC_API_KEY`: Your Claude API key (required)
- `JWT_SECRET`: Secret for JWT token signing
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string

## Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Rebuild and restart
docker compose up -d --build
```

## License

MIT License - See LICENSE file for details.
