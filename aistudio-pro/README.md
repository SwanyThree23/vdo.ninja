# AI Studio Pro - Enterprise SaaS Platform

A production-ready, enterprise-grade SaaS platform with AI capabilities, complete monetization, and industry-standard security.

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Node.js 18, Express, TypeScript
- **Database**: PostgreSQL 15 + Prisma ORM
- **Cache**: Redis 7
- **Auth**: JWT + bcrypt
- **Payments**: Stripe
- **Email**: SendGrid
- **Analytics**: PostHog
- **Monitoring**: Sentry
- **Deployment**: Docker + Kubernetes

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (for containerized deployment)

### Development Setup

1. Clone the repository:
```bash
git clone https://github.com/your-org/aistudio-pro.git
cd aistudio-pro
```

2. Install dependencies:
```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

3. Set up environment variables:
```bash
# Copy example env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

4. Set up the database:
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

5. Start development servers:
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

### Docker Compose (Recommended)

```bash
docker-compose up -d
```

This starts:
- PostgreSQL on port 5432
- Redis on port 6379
- Backend API on port 3001
- Frontend on port 3000

## Project Structure

```
aistudio-pro/
├── backend/              # Express API server
│   ├── src/
│   │   ├── middleware/   # Auth, rate limiting, validation
│   │   ├── routes/       # API route handlers
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Helper functions
│   │   └── types/        # TypeScript definitions
│   └── tests/            # Jest tests
├── frontend/             # Next.js application
│   ├── src/
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # React components
│   │   ├── lib/          # Utilities and API client
│   │   ├── hooks/        # Custom React hooks
│   │   └── types/        # TypeScript definitions
│   └── public/           # Static assets
├── prisma/               # Database schema and migrations
├── k8s/                  # Kubernetes configurations
├── .github/              # GitHub Actions workflows
├── docker-compose.yml    # Docker Compose config
└── README.md
```

## Pricing Tiers

| Feature | Free | Pro ($29/mo) | Enterprise ($299/mo) |
|---------|------|--------------|---------------------|
| Credits/month | 100 | 5,000 | 50,000 |
| Videos | 5 | Unlimited | Unlimited |
| Projects | 3 | Unlimited | Unlimited |
| API Access | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ✅ | ✅ |
| Dedicated Support | ❌ | ❌ | ✅ |
| SLA | ❌ | ❌ | ✅ |
| White-label | ❌ | ❌ | ✅ |

## API Documentation

### Authentication

```bash
# Signup
POST /api/auth/signup
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"
}

# Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

# Refresh Token
POST /api/auth/refresh
{
  "refreshToken": "..."
}
```

### Credits & Usage

```bash
# Deduct credits
POST /api/usage/deduct
{
  "amount": 10,
  "action": "video_generation"
}

# Purchase credits
POST /api/billing/purchase-credits
{
  "package": "500" # 100, 500, or 1000
}
```

### AI Generation

```bash
# Generate video
POST /api/generate/video
{
  "prompt": "Create a marketing video...",
  "platform": "youtube"
}

# Optimize prompt
POST /api/optimize/prompt
{
  "prompt": "Your long prompt here..."
}
```

## Environment Variables

See `.env.example` files in backend and frontend directories for required environment variables.

## Testing

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

## Deployment

### Kubernetes

```bash
# Apply configurations
kubectl apply -f k8s/

# Check status
kubectl get pods -n aistudio
```

### Manual Deployment

1. Build Docker images:
```bash
docker build -t aistudio-backend ./backend
docker build -t aistudio-frontend ./frontend
```

2. Push to registry and deploy to your infrastructure.

## Security

- JWT authentication with refresh tokens
- bcrypt password hashing (10 rounds)
- Rate limiting (tier-based)
- CSRF protection
- XSS prevention
- SQL injection protection (Prisma)
- Security headers (Helmet.js)
- Audit logging

## License

Proprietary - All rights reserved.

## Support

- Documentation: https://docs.aistudio.pro
- Email: support@aistudio.pro
- Enterprise: enterprise@aistudio.pro
