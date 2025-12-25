# SwanyBot Complete

A full-stack AI development platform with multi-agent support, knowledge-enhanced code generation, and workflow automation.

## Features

- **Multi-Agent System**: Coordinated AI agents (Researcher, Coder, Tester, Documenter, Reviewer) using LangGraph
- **Extended Thinking**: Deep reasoning with Claude's thinking budget for complex tasks
- **NotebookLM Integration**: Knowledge-enhanced context for code generation
- **LLMLingua Compression**: Efficient prompt compression for large contexts
- **OpenRouter Multi-Model**: Intelligent routing to optimal LLMs based on task
- **Wisprflow Automation**: Workflow automation for AI pipelines
- **Design System**: Complete design tokens and component variants

## Tech Stack

### AI Engine (Python)
- FastAPI for API endpoints
- Anthropic Claude (claude-sonnet-4-20250514)
- LangGraph for multi-agent orchestration
- LLMLingua for prompt compression
- MCP SDK for NotebookLM integration

### Backend (Node.js)
- Express + Apollo Server
- GraphQL API
- Prisma ORM
- PostgreSQL database

### Frontend (Next.js 14)
- React with TypeScript
- Tailwind CSS
- Apollo Client
- Design system components

### Infrastructure
- Docker Compose
- n8n for workflow automation
- Nginx reverse proxy

## Quick Start

### One-Line Install

```bash
curl -fsSL https://raw.githubusercontent.com/your-repo/swanybot-complete/main/install.sh | bash
```

### Manual Setup

1. **Clone the repository**
```bash
git clone https://github.com/your-repo/swanybot-complete.git
cd swanybot-complete
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

3. **Run setup**
```bash
make setup
```

4. **Access the platform**
- Frontend: http://localhost:3000
- GraphQL: http://localhost:4000/graphql
- AI Engine: http://localhost:8000
- n8n: http://localhost:5678

## Usage Examples

### Build a Feature (cURL)

```bash
# YOLO Mode - Fast generation
curl -X POST http://localhost:8000/build \
  -H "Content-Type: application/json" \
  -d '{"spec": "Create a React button component with variants", "mode": "yolo"}'

# Extended Thinking - Deep reasoning
curl -X POST http://localhost:8000/build \
  -H "Content-Type: application/json" \
  -d '{"spec": "Design a complete authentication system", "mode": "extended"}'

# Multi-Agent - Coordinated workflow
curl -X POST http://localhost:8000/build \
  -H "Content-Type: application/json" \
  -d '{"spec": "Build a full CRUD API with tests", "mode": "multi-agent"}'
```

### GraphQL Mutation

```graphql
mutation BuildFeature {
  buildFeature(input: {
    description: "Create a user profile component with avatar"
    mode: EXTENDED
  }) {
    id
    code
    status
  }
}
```

### Generate Theme

```bash
curl -X POST http://localhost:8000/generate-theme \
  -H "Content-Type: application/json" \
  -d '{"brand": "Modern fintech startup with dark theme"}'
```

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Next.js)                      │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │  Build  │ │ Notebook │ │Wisprflow │ │  Theme/Design   │  │
│  └────┬────┘ └────┬─────┘ └────┬─────┘ └───────┬─────────┘  │
└───────┼───────────┼────────────┼───────────────┼────────────┘
        │           │            │               │
        ▼           ▼            ▼               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Backend (GraphQL)                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   Apollo Server                       │   │
│  │  Query: builds, workflows, notebooks                  │   │
│  │  Mutation: buildFeature, createWorkflow, deploy       │   │
│  └────────────────────────┬─────────────────────────────┘   │
└───────────────────────────┼─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    AI Engine (FastAPI)                       │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Unified Orchestrator                    │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │    │
│  │  │  Claude  │ │LLMLingua │ │ Multi-Agent      │    │    │
│  │  │ Extended │ │Compressor│ │ System           │    │    │
│  │  └──────────┘ └──────────┘ └──────────────────┘    │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │    │
│  │  │NotebookLM│ │OpenRouter│ │    Wisprflow     │    │    │
│  │  │  Client  │ │  Router  │ │     Client       │    │    │
│  │  └──────────┘ └──────────┘ └──────────────────┘    │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    Data Layer                                │
│  ┌──────────────┐  ┌──────────┐  ┌────────────────────┐    │
│  │  PostgreSQL  │  │   n8n    │  │   Design System    │    │
│  │   (Prisma)   │  │Workflows │  │  (tokens.json)     │    │
│  └──────────────┘  └──────────┘  └────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Commands Reference

| Command | Description |
|---------|-------------|
| `make setup` | Initial setup and installation |
| `make dev` | Start development environment |
| `make build` | Build all Docker images |
| `make deploy` | Deploy to production |
| `make migrate` | Run database migrations |
| `make logs` | View logs from all services |
| `make restart` | Restart all services |
| `make clean` | Stop and remove containers |
| `make test` | Run tests |

## API Endpoints

### AI Engine (Port 8000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/build` | POST | Main build endpoint |
| `/generate` | POST | Component generation |
| `/multi-agent` | POST | Multi-agent build |
| `/compress` | POST | LLMLingua compression |
| `/notebook-query` | POST | Query NotebookLM |
| `/notebook-create` | POST | Create notebook |
| `/generate-theme` | POST | Generate design theme |
| `/generate-component` | POST | Generate component |
| `/wisprflow/workflows` | POST | Create Wisprflow |
| `/wisprflow/execute` | POST | Execute workflow |

### Backend GraphQL (Port 4000)

Access GraphQL Playground at http://localhost:4000/graphql

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Anthropic API key for Claude |
| `OPENROUTER_API_KEY` | No | OpenRouter for multi-model |
| `WISPRFLOW_API_KEY` | No | Wisprflow automation |
| `SUPABASE_URL` | No | Supabase project URL |
| `SUPABASE_KEY` | No | Supabase anon key |
| `DATABASE_URL` | Yes | PostgreSQL connection |
| `N8N_USER` | No | n8n admin username |
| `N8N_PASSWORD` | No | n8n admin password |

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed production deployment instructions.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License - see LICENSE file for details.
