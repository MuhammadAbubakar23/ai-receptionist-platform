# API Standards

This document defines enforceable API design rules for both the NestJS Business Backend and FastAPI AI Service.

## API Philosophy

- The API is a product, not just a transport layer.
- Every endpoint must feel consistent regardless of who built it.
- Developers should never have to guess how an endpoint behaves.

## API Categories

| Category | Used By | Exposure |
|----------|---------|----------|
| Public API | Website, Mobile Apps, Partners | External |
| Internal API | Frontend ↔ Backend, Backend ↔ AI Service | Never exposed publicly |
| MCP Tool API | AI Agents (machine consumption) | Internal only |

## URL Design Rules

- Use plural nouns: `/api/v1/restaurants`, `/api/v1/reservations`, `/api/v1/orders`
- Never use verbs: ❌ `/getReservations`, `/createOrderNow`, `/update123`
- Maximum nesting: 2 levels deep (`/restaurants/{id}/reservations`)
- Always version public APIs: `/api/v1/`
- Never introduce breaking changes without a new version

## HTTP Methods

| Method | Purpose | Idempotent |
|--------|---------|-----------|
| GET | Retrieve | Yes |
| POST | Create | No (use Idempotency-Key for critical ops) |
| PUT | Replace entire resource | Yes |
| PATCH | Partial update | Yes |
| DELETE | Remove | Yes |

Never misuse methods (e.g., GET with side effects).

## Request Format

- Content-Type: `application/json`
- Property naming: camelCase everywhere in JSON payloads
- Dates: ISO-8601 (`2026-08-10T19:00:00Z`)
- Timestamps: UTC always — convert only at presentation layer
- Money: integer smallest currency unit or Decimal (never floating-point)

## Response Format

### Success
```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "pageSize": 20, "total": 142 }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "RESERVATION_NOT_AVAILABLE",
    "message": "Requested time is unavailable."
  }
}
```

### Rules
- Never return 200 for failures.
- Never expose stack traces or internal error details.
- Error codes are machine-readable UPPER_SNAKE_CASE strings.
- Error messages are human-readable.

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 204 | No Content (successful delete) |
| 400 | Bad Request (malformed input) |
| 401 | Unauthorized (not authenticated) |
| 403 | Forbidden (authenticated but not allowed) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 422 | Validation Error (well-formed but invalid data) |
| 429 | Rate Limited |
| 500 | Internal Server Error |

## Pagination (Mandatory for lists)

```
GET /api/v1/reservations?page=1&pageSize=20
```

- Never return unbounded collections.
- Default page size: 20
- Maximum page size: 100
- Response includes: `meta.page`, `meta.pageSize`, `meta.total`

## Filtering, Sorting, Searching

```
GET /api/v1/reservations?status=confirmed&date=2026-08-10
GET /api/v1/orders?sort=createdAt&order=desc
GET /api/v1/customers?search=john
```

## Idempotency

Critical POST operations require `Idempotency-Key` header:
- Payment creation
- Reservation booking
- Order placement

Repeated requests with same key → same result (no duplicates).

## Authentication Headers

```
Authorization: Bearer <access_token>
```

- Never expose tokens in URLs or query parameters.
- Access tokens: short-lived
- Refresh tokens: longer-lived, rotation on use

## Required Headers

Every request must include or generate:
- `Correlation-ID`: Unique per-request ID for distributed tracing
- `Authorization`: JWT Bearer token (for protected routes)

Every response must include:
- `X-Correlation-ID`: Echo back the correlation ID
- `X-Request-Duration`: Processing time in ms

## Validation Rules

Validate BEFORE business logic executes:
- Required fields present
- Correct data types
- Value ranges valid
- Format valid (email, phone, date)
- Ownership verified (restaurant_id matches authenticated user)
- Permissions checked

## Rate Limiting

Every public endpoint must be rate-limited:

| Consumer | Limit |
|----------|-------|
| Guest (unauthenticated) | 60 req/min |
| Restaurant Staff | 300 req/min |
| Internal Services | Configurable (higher) |
| AI Agents | Separate limits |

Return `429 Too Many Requests` with `Retry-After` header.

## API Gateway Pattern

All external requests flow through:
```
Internet → API Gateway → Auth → Rate Limit → Validation → Logging → Backend Service
```

Individual services stay focused on business logic — cross-cutting concerns handled at gateway level.

## Async Operations

Long-running operations (embedding generation, email campaigns, report generation):
1. Return `202 Accepted` immediately
2. Process in background
3. Notify via webhook or polling endpoint

Never block customer requests for long-running work.

## Internal Service Communication

- Backend ↔ AI Service: REST over internal network
- Authenticated with service-to-service tokens
- Never exposed publicly
- Same response format as public APIs
- AI Service never accesses database directly — requests through Backend API

## MCP Tool Interface

AI tools communicate through MCP-compatible interfaces:
- Structured input/output schemas
- Business logic remains behind service boundaries
- AI never gets direct database access

## API Lifecycle

```
Design → Review → Implement → Test → Document → Deploy → Monitor → Improve
```

No endpoint skips documentation (auto-generated from code decorators).

## Versioning Rules

- API version in URL path: `/api/v1/`, `/api/v2/`
- Breaking changes require new version
- Old versions supported for minimum 6 months after deprecation
- Non-breaking additions (new optional fields) do NOT require new version

## Documentation

- NestJS: `@ApiTags()`, `@ApiOperation()`, `@ApiResponse()` decorators on every endpoint
- FastAPI: Pydantic models with `Field(description=...)` and docstrings
- Swagger UI accessible at `/api/docs` (development only, disabled in production)
- Every endpoint documents: purpose, request body, response, errors, authentication, examples

## Related Documents

- [19-API Contract-First](./19-api-contract-first.md) — Contract workflow and shared types
- [04-Coding Standards](./04-coding-standards.md) — Naming conventions used in API code
- [05-Security Rules](./05-security-rules.md) — Authentication, rate limiting, input validation
- [15-Event-Driven Architecture](./15-event-driven-architecture.md) — Async API patterns
