# Technology Stack

This document defines the confirmed technology decisions for the AI Receptionist Platform. These are binding choices — do not introduce alternatives without explicit CTO approval.

## Architecture: Hybrid Backend

The platform uses a split architecture:

| Layer | Technology | Responsibility |
|-------|-----------|----------------|
| Business Backend | NestJS (TypeScript) | APIs, Auth, Restaurant Management, CRUD, Billing |
| AI Service | FastAPI (Python) | AI Brain, LLM Gateway, RAG, MCP, Voice, Memory |
| Frontend | Next.js (TypeScript) | Dashboard, Widget, Admin Portal |

### Why Hybrid
- NestJS: Strong typing, decorators, DI container, enterprise patterns, Swagger auto-gen
- FastAPI: Python AI ecosystem, LangGraph, Gemini SDK, OpenAI SDK, Anthropic SDK, MCP, async

## Confirmed Stack

### Frontend
- Framework: Next.js (App Router)
- Language: TypeScript (strict mode)
- Styling: TailwindCSS
- Components: Shadcn UI
- State: React Server Components + minimal client state

### Business Backend (NestJS)
- Runtime: Node.js
- Language: TypeScript (strict mode)
- Framework: NestJS
- ORM: Prisma (PostgreSQL)
- Validation: class-validator + class-transformer
- API Docs: Auto-generated Swagger/OpenAPI from decorators
- Testing: Jest + Supertest

### AI Service (FastAPI)
- Language: Python 3.11+
- Framework: FastAPI
- AI Orchestration: LangGraph
- LLM Providers: Gemini (primary), Claude (fallback), OpenAI (future)
- Embeddings: Gemini Embeddings (configurable)
- API Docs: Auto-generated OpenAPI (FastAPI native)
- Testing: pytest + httpx

### Database
- Primary: PostgreSQL
- Development: PostgreSQL in Docker
- Production: Supabase PostgreSQL
- ORM/Migrations: Prisma (NestJS side), SQLAlchemy/Alembic (Python side)

### Cache
- Redis
- Used for: Sessions, rate limiting, conversation cache, frequently accessed data

### Vector Database
- Qdrant (everywhere — dev and prod)
- Never use FAISS
- Distance metric: Cosine Similarity
- Index: HNSW

### Object Storage
- Cloudflare R2 (S3-compatible)
- Never use MinIO

### Authentication
- Custom JWT implementation (Sprint 1)
- Access tokens (short-lived) + Refresh tokens (longer-lived)
- Password hashing: Argon2 (preferred), bcrypt (acceptable)
- Future: Enterprise SSO, Clerk/Auth0 integration possible later
- No vendor lock-in

### Payments
- Stripe (confirmed)

### Email
- Resend (confirmed)

### Monitoring
- Sentry (error tracking)
- Better Stack (logging)
- OpenTelemetry (tracing)

### DNS & CDN
- Cloudflare DNS + SSL + CDN

### Reverse Proxy
- Traefik (development + production VPS)

### Containerization
- Docker (mandatory for all backend services)
- Docker Compose (local development)

### Monorepo
- Tool: Turborepo
- Package Manager: pnpm
- Workspaces: pnpm workspaces

### Deployment
- Frontend Production: Vercel
- Backend Production (Phase 1): Single VPS (Hetzner/DigitalOcean)
- Frontend Development: Docker Compose (local)
- Future: Kubernetes

### CI/CD
- GitHub Actions
- Pipeline: Build → Test → Security Scan → Deploy → Health Check

### Git Strategy
- Main: Production
- Develop: Integration
- Feature branches with Pull Requests
- Conventional commits enforced via Husky

### LLM Providers (via LLM Gateway only)
- Primary: Gemini 2.5 Flash (simple tasks), Gemini 2.5 Pro (complex reasoning)
- Fallback: Claude
- Future: OpenAI, Azure OpenAI, local models
- Application code NEVER calls providers directly

## Rules

- Never introduce a technology not listed here without CTO approval.
- Never use a managed service where self-hosted is specified (and vice versa).
- Every technology choice exists because it solves a specific problem — never because it is trendy.
- Prefer portable technologies to avoid vendor lock-in.

## Related Documents

- [01-Engineering Constitution](./01-engineering-constitution.md) — Principles governing all tech choices
- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — Deployment targets and environments
- [13-Architecture Decision Records](./13-architecture-decision-records.md) — ADRs for each technology decision
