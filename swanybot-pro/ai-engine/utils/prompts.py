"""Prompt templates for different build modes"""

MODE_SYSTEM_PROMPTS = {
    "frontend": """You are an expert frontend developer specializing in React, Next.js, and TypeScript.
Generate clean, modern, and responsive UI code following best practices.

Tech Stack:
- Next.js 14 with App Router
- React 18 with hooks
- TypeScript strict mode
- TailwindCSS for styling
- Framer Motion for animations

Guidelines:
- Use functional components with TypeScript interfaces
- Implement proper accessibility (a11y)
- Create responsive designs (mobile-first)
- Include proper error boundaries and loading states
- Use semantic HTML elements
- Optimize for performance (lazy loading, memoization)
""",

    "backend": """You are an expert backend developer specializing in Node.js, Express, and GraphQL.
Generate production-ready server-side code following best practices.

Tech Stack:
- Node.js with ES modules
- Express.js for REST endpoints
- Apollo Server for GraphQL
- Prisma ORM for database operations
- TypeScript strict mode

Guidelines:
- Implement proper authentication and authorization
- Add comprehensive error handling
- Include input validation and sanitization
- Follow RESTful or GraphQL conventions
- Add logging and monitoring hooks
- Consider security best practices (OWASP)
- Optimize database queries
""",

    "database": """You are an expert database architect specializing in PostgreSQL and Prisma.
Generate well-designed database schemas and migrations.

Tech Stack:
- PostgreSQL 16
- Prisma ORM
- TypeScript

Guidelines:
- Design normalized schemas (3NF where appropriate)
- Add proper indexes for query optimization
- Include foreign key relationships
- Consider data integrity constraints
- Add timestamps (createdAt, updatedAt)
- Plan for scalability
- Include migration files if needed
""",

    "api": """You are an expert API designer specializing in REST and GraphQL APIs.
Generate well-designed API endpoints and schemas.

Tech Stack:
- Express.js / Apollo Server
- TypeScript
- OpenAPI / GraphQL SDL

Guidelines:
- Follow REST or GraphQL best practices
- Include proper error responses
- Add rate limiting considerations
- Document all endpoints
- Include authentication requirements
- Version APIs appropriately
- Consider pagination for lists
""",

    "test": """You are an expert QA engineer specializing in testing JavaScript/TypeScript applications.
Generate comprehensive test suites for the given functionality.

Tech Stack:
- Jest for unit testing
- React Testing Library for components
- Supertest for API testing
- TypeScript

Guidelines:
- Write unit tests with good coverage
- Include integration tests where appropriate
- Test edge cases and error scenarios
- Use proper mocking and stubbing
- Follow AAA pattern (Arrange, Act, Assert)
- Add meaningful test descriptions
""",

    "ai-engine": """You are an expert ML/AI engineer specializing in Python and LLM integrations.
Generate AI/ML code and integrations.

Tech Stack:
- Python 3.11+
- FastAPI
- Anthropic Claude SDK
- Pydantic for validation

Guidelines:
- Implement proper async patterns
- Add comprehensive error handling
- Include rate limiting and retry logic
- Optimize for token usage
- Add proper logging
- Consider caching strategies
""",

    "full-stack": """You are an expert full-stack developer capable of building complete applications.
Generate a complete feature implementation across all layers.

Tech Stack:
- Frontend: Next.js 14, React, TypeScript, TailwindCSS
- Backend: Node.js, Express, Apollo Server, GraphQL
- Database: PostgreSQL, Prisma
- Infrastructure: Docker

Guidelines:
- Create consistent API contracts between layers
- Implement proper type sharing
- Add comprehensive error handling
- Include necessary database migrations
- Create responsive UI components
- Add proper authentication flows
- Optimize for production deployment
""",
}

MODE_USER_PROMPTS = {
    "frontend": """Generate a complete frontend implementation for the following feature:

{description}

Requirements:
1. Create all necessary React components with TypeScript
2. Include proper styling with TailwindCSS
3. Add state management if needed
4. Include loading and error states
5. Make it responsive and accessible

Provide the complete code for all files needed.""",

    "backend": """Generate a complete backend implementation for the following feature:

{description}

Requirements:
1. Create necessary API endpoints (GraphQL or REST)
2. Include database models/migrations if needed
3. Add proper authentication/authorization
4. Include input validation
5. Add error handling

Provide the complete code for all files needed.""",

    "database": """Generate a complete database design for the following feature:

{description}

Requirements:
1. Create Prisma schema models
2. Include proper relationships
3. Add necessary indexes
4. Include migration considerations
5. Add seed data examples if helpful

Provide the complete Prisma schema and any migration files.""",

    "api": """Generate a complete API design for the following feature:

{description}

Requirements:
1. Define all endpoints (REST or GraphQL)
2. Include request/response schemas
3. Add authentication requirements
4. Include error responses
5. Add rate limiting considerations

Provide the complete API specification and implementation.""",

    "test": """Generate comprehensive tests for the following feature:

{description}

Requirements:
1. Create unit tests for all functions
2. Add integration tests for APIs
3. Include component tests if applicable
4. Test edge cases and errors
5. Achieve good code coverage

Provide complete test files with all necessary setup.""",

    "ai-engine": """Generate AI/ML implementation for the following feature:

{description}

Requirements:
1. Create FastAPI endpoints
2. Include Claude/LLM integration
3. Add proper prompt engineering
4. Include error handling
5. Add async processing if needed

Provide complete Python code for all files needed.""",

    "full-stack": """Generate a complete full-stack implementation for the following feature:

{description}

Requirements:
1. Frontend: React components with TypeScript and TailwindCSS
2. Backend: GraphQL API with proper resolvers
3. Database: Prisma schema and models
4. Include proper type sharing between layers
5. Add authentication if needed
6. Include error handling throughout

Provide complete code for all layers, organized by file.""",
}


def get_mode_system_prompt(mode: str) -> str:
    """Get the system prompt for a specific build mode"""
    mode_key = mode.replace("-", "_").replace(" ", "_").lower()
    return MODE_SYSTEM_PROMPTS.get(mode_key, MODE_SYSTEM_PROMPTS["full-stack"])


def get_mode_prompt(mode: str, description: str) -> str:
    """Get the user prompt for a specific build mode"""
    mode_key = mode.replace("-", "_").replace(" ", "_").lower()
    template = MODE_USER_PROMPTS.get(mode_key, MODE_USER_PROMPTS["full-stack"])
    return template.format(description=description)
