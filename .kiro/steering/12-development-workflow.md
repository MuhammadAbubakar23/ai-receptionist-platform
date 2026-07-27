# Development Workflow

This document defines the mandatory development workflow, sprint process, and feature delivery process for the AI Receptionist Platform.

## Sprint Philosophy

- Quality over deadlines — never ship broken code to hit a date.
- Every sprint builds upon the previous one.
- No feature is complete until it meets the Definition of Done.
- Infrastructure sprints (like Sprint 1) are investments, not delays.

## Current Sprint Context

### Sprint 1 — Engineering Foundation (Current)
**Goal:** Build the complete engineering foundation. No business features.

**In scope:**
- Production-ready project structure (Turborepo + pnpm)
- Local development environment (Docker Compose)
- Dockerized application (Frontend + Backend + AI Service)
- Authentication system (custom JWT)
- Authorization system (RBAC)
- PostgreSQL connected (Prisma)
- Redis connected
- Health endpoints
- Structured logging with Correlation IDs
- Configuration management (env validation)
- Testing framework (Jest, pytest, Vitest)
- CI pipeline (GitHub Actions)
- Code quality (ESLint, Prettier, Husky, conventional commits)

**Out of scope (Sprint 1):**
- ❌ AI features
- ❌ Reservations
- ❌ Restaurant management
- ❌ Voice
- ❌ Orders
- ❌ Payments
- ❌ Memory / RAG / MCP
- ❌ Analytics

### Sprint Exit Criteria
Sprint 1 is complete ONLY when a new developer can:
1. Clone the repository
2. Follow the README
3. Start the entire application with documented setup
4. Log in successfully
5. Run the test suite successfully
6. Begin Sprint 2 without additional infrastructure work

## Feature Development Process

### Before Starting Any Feature

1. Read the relevant architecture documents
2. Read the current sprint scope
3. Understand which module the feature belongs to
4. Verify the feature fits existing architecture
5. Plan the implementation approach

### Implementation Order

For any new feature:
1. Database schema / migrations
2. Backend service logic
3. API endpoints (with Swagger docs)
4. Input validation (DTOs)
5. Error handling
6. Logging
7. Unit tests
8. Integration tests
9. Frontend implementation (if applicable)
10. Documentation update

### Definition of Done (Every Task)

A task is complete ONLY when:
- [ ] Code compiles without errors
- [ ] All tests pass (unit + integration)
- [ ] No lint errors
- [ ] Logging implemented (structured, with correlation IDs)
- [ ] Error handling implemented (graceful, no silent failures)
- [ ] Architecture respected (feature-based folders, single responsibility)
- [ ] Multi-tenant isolation verified (restaurant_id filtering)
- [ ] Input validation present
- [ ] Security reviewed (auth, authz, input sanitization)
- [ ] Performance acceptable
- [ ] Documentation updated (if architectural change)
- [ ] Code reviewed and approved

## Pull Request Standards

Every PR must clearly answer:
- **Why?** — What problem does this solve?
- **What changed?** — Summary of modifications
- **Risk?** — What could break?
- **Testing?** — How was it verified?
- **Future impact?** — Does this affect other modules?

### PR Size
- Small, focused PRs (prefer < 400 lines changed)
- One logical change per PR
- Large features split into multiple PRs

## Commit Standards

- Format: Conventional Commits
  - `feat: add reservation creation endpoint`
  - `fix: correct timezone handling in booking`
  - `docs: update API documentation for orders`
  - `chore: update dependencies`
  - `refactor: extract prompt builder into service`
  - `test: add integration tests for auth flow`
- Never commit broken code
- Never push failing tests
- Each commit should be independently buildable

## Code Review Checklist

Reviewers verify:
- Architecture alignment
- Single responsibility maintained
- No duplicated logic
- Tests adequate and meaningful
- Error handling present
- Logging present
- Security (no secrets, proper auth/authz)
- Multi-tenant isolation
- Performance (no N+1, proper pagination)
- Naming conventions followed
- Documentation current

## When Architecture Is Unclear

If you encounter an architectural decision that isn't documented:
1. Read existing architecture documents first
2. Check if similar patterns exist in the codebase
3. Ask for clarification — NEVER guess
4. Document the decision once resolved

## Versioning Rules

Version everything:
- APIs (URL path versioning)
- Prompts (ID + version number)
- Database schemas (migrations)
- Events (payload versioning)
- Configuration (documented changes)

Breaking changes require explicit version bumps.

## Backlog Priority

| Priority | Meaning |
|----------|---------|
| P0 | Required before MVP launch |
| P1 | Strong customer value, immediately after MVP |
| P2 | Important improvements after validation |
| P3 | Future enhancements, no commitment |

Features move from backlog to sprint only when prerequisites are complete.

## Product Roadmap (High Level)

```
Sprint 1: Engineering Foundation ← CURRENT
Sprint 2+: Restaurant Management, Menu, Reservations
Sprint 3+: AI Receptionist, RAG, Knowledge Base
Sprint 4+: Orders, Payments, Widget
Sprint 5+: Voice, Analytics, Notifications
Future: Multi-language, WhatsApp, CRM, Multi-Agent
```

## When Unsure About Anything

1. Read the Architecture Documents
2. Read the Developer Guide
3. Read the relevant steering files
4. Ask for clarification
5. Then implement

Never invent architectural decisions. Never guess. The architecture exists to protect the product.

## Related Documents

- [01-Engineering Constitution](./01-engineering-constitution.md) — Principles behind the workflow
- [07-Testing & Quality](./07-testing-and-quality.md) — Test requirements for Definition of Done
- [13-Architecture Decision Records](./13-architecture-decision-records.md) — When to write an ADR
- [16-Feature Flags](./16-feature-flags.md) — Progressive delivery during rollout
