# Testing & Quality Assurance

This document defines mandatory testing practices for the AI Receptionist Platform. Untested business logic must never be merged.

## Testing Philosophy

- Every feature must include tests before merging.
- Tests prove correctness — not just code coverage.
- Tests are part of the product, not an afterthought.
- A feature is incomplete without passing tests.

## Required Test Types

### Unit Tests (Mandatory for all business logic)
- Test individual functions, services, and utilities in isolation.
- Mock external dependencies (database, APIs, LLM providers).
- Fast execution — entire unit test suite should run in seconds.

### Integration Tests (Mandatory for critical flows)
- Test modules working together with real dependencies (database, Redis).
- Verify API endpoints end-to-end within a service.
- Use test database with seed data.

### Critical Workflow Tests (E2E)
- Verify complete user journeys:
  - Authentication flow
  - Reservation creation
  - Order placement
  - Payment processing
  - AI conversation flow
  - Human escalation

## Testing Frameworks

| Service | Framework | Runner |
|---------|-----------|--------|
| NestJS Backend | Jest + Supertest | `pnpm test` |
| FastAPI AI Service | pytest + httpx | `pytest` |
| Frontend | Vitest + React Testing Library | `pnpm test` |
| E2E (future) | Playwright | `pnpm test:e2e` |

## Testing Rules

- Never merge untested business logic.
- Tests must be deterministic — no flaky tests allowed.
- Test files live alongside source code (`__tests__/` directories).
- Test naming: `describe('ServiceName')` → `it('should do expected behavior')`.
- Use meaningful test data — not `foo`, `bar`, `test123`.
- Every bug fix must include a regression test.
- Mock external services (LLM, Stripe, Resend) — never call real APIs in tests.
- Database tests use transactions that rollback after each test.

## What Must Be Tested

### Backend (NestJS)
- Every service method
- Every controller endpoint (HTTP status, response shape, validation)
- Authentication guards
- Authorization middleware
- Input validation (DTOs)
- Error handling (exception filters)
- Database queries (with test DB)

### AI Service (FastAPI)
- Decision Engine logic
- Intent detection
- State machine transitions (valid + invalid)
- Tool registry and selection
- Prompt builder output
- Memory retrieval pipeline
- RAG retrieval quality
- Response validation
- LLM Gateway (mocked providers)
- Error recovery paths

### Frontend
- Component rendering
- Form validation
- API integration (mocked)
- User interactions
- Accessibility (automated checks)

## Test Quality Standards

- Minimum meaningful coverage (not a vanity metric):
  - Business logic services: 90%+
  - Controllers/routes: 80%+
  - Utilities: 90%+
  - Frontend components: 70%+
- Focus on behavior, not implementation details.
- Test edge cases: empty inputs, invalid data, boundary values, error paths.
- Test multi-tenant isolation: verify Restaurant A cannot access Restaurant B.

## CI Pipeline Test Requirements

Every PR must pass:
1. Lint (ESLint / Ruff)
2. Type check (TypeScript strict / mypy)
3. Unit tests
4. Integration tests
5. Security scan (dependency vulnerabilities)

Failing any step blocks the merge.

## Performance Testing (Guidelines)

- API response time: < 300ms for standard CRUD
- Dashboard load: < 2 seconds
- AI response: < 2 seconds first token
- Database queries: monitor for N+1, slow queries

## AI-Specific Testing

- Test that the AI never hallucates when knowledge is missing (returns uncertainty response).
- Test prompt injection resistance (malicious inputs don't override system behavior).
- Test tool permission enforcement (unauthorized tools rejected).
- Test state machine: invalid transitions impossible.
- Test escalation triggers fire correctly.
- Test multi-tenant RAG isolation (Restaurant A query never returns Restaurant B data).

## Acceptance Criteria (Feature Completeness)

A feature is considered complete ONLY when:
1. Functional requirements implemented
2. Unit tests pass
3. Integration tests pass
4. Security review passes
5. Performance requirements met
6. Documentation updated
7. Product Owner approves

## Related Documents

- [17-AI Evaluation & Datasets](./17-ai-evaluation-and-datasets.md) — AI-specific evaluation pipeline
- [12-Development Workflow](./12-development-workflow.md) — Definition of Done includes test requirements
- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — CI pipeline test gates
