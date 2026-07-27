# Coding Standards

This document defines enforceable coding conventions for all code in the AI Receptionist Platform.

## Naming Conventions

### TypeScript (NestJS + Frontend)

| Element | Convention | Example |
|---------|-----------|---------|
| Files | kebab-case | `reservation.service.ts` |
| Classes | PascalCase | `ReservationService` |
| Interfaces | PascalCase with prefix I (optional) | `IReservationRepository` |
| Functions/Methods | camelCase | `createReservation()` |
| Variables | camelCase | `guestCount` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Enums | PascalCase | `ReservationStatus` |
| Enum values | PascalCase | `ReservationStatus.Confirmed` |
| DTOs | PascalCase + Dto suffix | `CreateReservationDto` |
| Types | PascalCase | `ReservationResponse` |

### Python (FastAPI AI Service)

| Element | Convention | Example |
|---------|-----------|---------|
| Files | snake_case | `decision_engine.py` |
| Classes | PascalCase | `DecisionEngine` |
| Functions | snake_case | `create_reservation()` |
| Variables | snake_case | `guest_count` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Modules | snake_case | `memory.retrieval_pipeline` |

### Forbidden Names

Never use vague names:
- `Helper`, `Utils`, `Manager2`, `Service123`, `Misc`, `Common` (as standalone modules)
- Names must explain purpose: `ReservationService`, `CustomerMemory`, `DecisionEngine`

## API Conventions

See [09-API Standards](./09-api-standards.md) for complete API rules including URL design, request/response format, HTTP methods, pagination, and status codes.

## TypeScript Rules

- Strict mode enabled (`"strict": true` in tsconfig)
- No `any` type — use `unknown` if type is truly unknown
- Prefer interfaces for object shapes, types for unions/intersections
- Always use explicit return types on public methods
- Use readonly where mutation is not needed
- Prefer `const` over `let`; never use `var`
- Use optional chaining and nullish coalescing over manual null checks

## Python Rules

- Type hints mandatory on all function signatures
- Use Pydantic models for all data validation
- Use `async/await` for all I/O operations
- Use dependency injection (FastAPI's `Depends()`)
- Never use `# type: ignore` without a documented reason
- Format with Black, lint with Ruff

## Code Quality Rules

- DRY: If logic appears twice, extract a reusable component
- KISS: Simplest correct solution wins
- SOLID: Single Responsibility, Open/Closed, Liskov, Interface Segregation, Dependency Inversion
- Never ignore errors — every failure must: Log → Recover → Retry → Escalate
- Never silently fail
- No `console.log` in production (use structured logger)
- No commented-out code in committed files
- Maximum function length: prefer under 30 lines (soft guideline)
- Maximum file length: prefer under 300 lines (split if larger)

## Configuration Rules

- Never hardcode: restaurant names, phone numbers, business hours, emails, discounts, API URLs
- All configuration comes from environment variables or database
- Missing environment variables must fail application startup with a clear error message
- `.env.example` must document every required variable

## Secrets Rules

- Never commit: API keys, passwords, secrets, tokens, private URLs
- Use environment variables (development) or secrets manager (production)
- Never log: passwords, tokens, API keys, payment details

## Import Rules

- Imports ordered: external packages → internal packages → relative imports
- One blank line between import groups
- No circular imports
- Use path aliases (e.g., `@/modules/...` in NestJS, `@/components/...` in Next.js)

## Error Handling Pattern

### NestJS
```typescript
// Use exception filters — never catch and swallow
throw new NotFoundException('Reservation not found');
throw new BadRequestException('Invalid guest count');
throw new ForbiddenException('Access denied');
```

### FastAPI
```python
from fastapi import HTTPException, status

raise HTTPException(
    status_code=status.HTTP_404_NOT_FOUND,
    detail="Reservation not found"
)
```

## Database Rules

- UUID primary keys everywhere (never auto-increment integers)
- Every table must have: `id`, `created_at`, `updated_at`
- Soft deletes for business-critical tables (`deleted_at`)
- Multi-tenant: every business table must have `restaurant_id`
- No query may access restaurant data without filtering by `restaurant_id`
- Avoid N+1 queries; always paginate list endpoints
- Transactions mandatory for: order creation, reservation booking, subscription updates, payment updates

For migration patterns, zero-downtime strategies, and index management, see [20-Database Evolution](./20-database-evolution.md).

## Async Rules

- Long-running work must execute asynchronously: emails, embeddings, analytics, notifications
- Never block customer requests unnecessarily
- Background jobs must never block API responses

## Caching Rules

- Cache frequently requested data: menu, business hours, FAQ, RAG chunks
- Never cache dynamic transactional data without proper invalidation
- Redis TTL must be explicitly set — no indefinite caching

## Documentation Rules

- Every public API endpoint must have Swagger/OpenAPI decorators
- Every module must have a brief README or doc comment explaining its responsibility
- If architecture changes → update documentation immediately
- Documentation is part of the product

## Related Documents

- [09-API Standards](./09-api-standards.md) — Complete API design rules
- [20-Database Evolution](./20-database-evolution.md) — Migration and schema change rules
- [07-Testing & Quality](./07-testing-and-quality.md) — Test frameworks and coverage standards
- [10-Error Recovery](./10-error-recovery-and-observability.md) — Error handling patterns in detail
