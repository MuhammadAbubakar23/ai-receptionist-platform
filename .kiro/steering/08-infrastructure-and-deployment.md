# Infrastructure & Deployment

This document defines mandatory infrastructure, deployment, and operational rules for the AI Receptionist Platform.

## Infrastructure Philosophy

- Infrastructure is treated as code.
- Servers are replaceable.
- Deployments are automated.
- Nothing depends on one specific machine.
- Start small, scale only when metrics justify it.

## Environment Strategy

Maintain completely separate environments:

```
Development → Staging → Production
```

- Production NEVER shares infrastructure with Development.
- Each environment has its own database, Redis, and secrets.

## Phase 1 Production Architecture (Current)

```
Cloudflare DNS + SSL
        │
        ▼
    Vercel (Frontend)
    
Cloudflare DNS + SSL
        │
        ▼
    Traefik (Reverse Proxy)
        │
 ┌──────┼──────────────┐
 │      │              │
Backend  AI-Service   Redis
 (NestJS) (FastAPI)
        │
        ▼
  Supabase PostgreSQL
        │
        ▼
     Qdrant
        │
        ▼
  LLM Providers (Gemini)
```

### Deployment Targets
| Component | Development | Production |
|-----------|------------|------------|
| Frontend | Docker Compose (local) | Vercel |
| Backend (NestJS) | Docker Compose | VPS (Hetzner/DigitalOcean) |
| AI Service (FastAPI) | Docker Compose | VPS |
| PostgreSQL | Docker container | Supabase |
| Redis | Docker container | VPS |
| Qdrant | Docker container | VPS |
| Object Storage | Cloudflare R2 | Cloudflare R2 |

## Docker Rules

- Every backend service runs inside Docker — containers are mandatory.
- Docker Compose for local development — entire app starts with one command.
- Dockerfiles must be multi-stage builds (build stage + production stage).
- Never store secrets in Docker images.
- Use `.dockerignore` to exclude `node_modules`, `.env`, etc.
- Persistent volumes for database data (survives container restarts).

## Reverse Proxy (Traefik)

- HTTPS mandatory in production (certificates via Let's Encrypt).
- Handles: routing, compression, security headers, load balancing.
- Never expose backend services directly to the internet.

## CI/CD Pipeline

```
Push → Build → Lint → Type Check → Test → Security Scan → Deploy → Health Check
```

- No manual production deployments — everything automated via GitHub Actions.
- Every PR triggers: lint + type check + tests + security scan.
- Main branch deploys to production automatically after all checks pass.
- Deployment strategy: Rolling deployment (zero-downtime goal).

## Health Checks

Every service must expose:
- `GET /health` — basic liveness (is the process running?)
- `GET /health/ready` — readiness (are dependencies connected?)

Health checks support automatic recovery and load balancer routing.

## Monitoring (Mandatory)

See [10-Error Recovery & Observability](./10-error-recovery-and-observability.md) for comprehensive monitoring, metrics, dashboards, and alerting rules.

### Tools
- Sentry: Error tracking and alerting
- Better Stack: Centralized logging
- OpenTelemetry: Distributed tracing

## Logging Rules

- Structured JSON logs only — never plain text `console.log`.
- Never store logs only inside containers — centralize externally.
- Every log includes: timestamp, correlation_id, restaurant_id, component, severity, event_type.
- Log levels: DEBUG, INFO, WARNING, ERROR, CRITICAL.
- Never log: passwords, tokens, API keys, payment details.

## Backup Strategy

| Target | Frequency | Storage |
|--------|-----------|---------|
| Database | Daily (automated) | Encrypted cloud backup |
| Redis | Optional | — |
| Object Storage (R2) | Daily | Cross-region |
| Configuration | Version controlled | Git |

- Backups must be encrypted.
- Backups must be tested regularly (untested backup = no backup).
- Restore procedures documented and verified quarterly.

## Secrets Management

- Development: `.env` files (never committed)
- Production: Environment variables on VPS (future: dedicated secrets manager)
- Secrets rotated periodically
- If a secret leaks: rotate immediately, audit, document

## Scaling Strategy (Future)

- Scale horizontally whenever possible.
- Backend: multiple instances behind load balancer.
- Database: read replicas (when needed).
- Redis: cluster mode (when needed).
- LLM: provider-managed scaling.
- Adding new services should not require rewriting existing ones.

## Vendor Lock-In Prevention

Prefer portable technologies:
- Docker (runs anywhere)
- PostgreSQL (not proprietary DB)
- Redis (standard)
- Qdrant (open source, self-hostable)
- Traefik (open source)
- S3-compatible storage (R2, MinIO, AWS S3 all compatible)

Migration to AWS/Kubernetes should require infrastructure changes only — not application rewrites.

## Performance Targets

| Component | Target |
|-----------|--------|
| API (standard CRUD) | < 300ms |
| Static assets | < 100ms |
| AI first response | < 3 seconds |
| Voice response | < 2 seconds |
| Dashboard page load | < 2 seconds |

## Disaster Recovery

Plan for:
- Server failure → automated health checks + restart
- Database failure → Supabase manages failover
- Cloud outage → documented manual recovery procedures
- Accidental deletion → backups + audit logs

## Cost Optimization

- Start with smallest viable VPS — upgrade when metrics demand it.
- Monitor LLM token costs per restaurant.
- Cache aggressively (Redis, CDN) to reduce compute.
- Never over-provision infrastructure before customers exist.
- Review infrastructure costs monthly.

## Git Strategy

- `main` branch: Production (protected, requires PR + passing CI)
- `develop` branch: Integration
- Feature branches: `feature/description` or `fix/description`

For commit conventions, PR standards, and review process, see [12-Development Workflow](./12-development-workflow.md).

## Related Documents

- [02-Technology Stack](./02-technology-stack.md) — Confirmed hosting and tooling decisions
- [10-Error Recovery & Observability](./10-error-recovery-and-observability.md) — Monitoring and alerting rules
- [16-Feature Flags](./16-feature-flags.md) — Progressive rollout strategy
- [20-Database Evolution](./20-database-evolution.md) — Production migration deployment
