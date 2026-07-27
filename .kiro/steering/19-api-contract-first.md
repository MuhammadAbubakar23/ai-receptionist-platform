# API Contract-First Development

This document defines the contract-first development methodology for API design across the AI Receptionist Platform. Contracts are agreed upon before implementation begins.

## Purpose

Contract-first development ensures that frontend, backend, and AI service teams can work in parallel against agreed-upon interfaces. It prevents integration surprises, enables mock-based development, and makes API changes deliberate rather than accidental.

## Philosophy

- The API contract is the agreement between producer and consumer.
- Contracts are defined before implementation — not extracted after.
- Breaking a contract is treated as seriously as breaking a test.
- Frontend and backend can develop in parallel once the contract exists.
- AI Service tools have contracts that the Decision Engine relies upon.

## Contract-First Workflow

```
1. Define Contract (API shape, types, errors)
       │
       ▼
2. Review Contract (frontend + backend + AI agree)
       │
       ▼
3. Generate Types (shared package from contract)
       │
       ▼
4. Implement Backend (must satisfy contract)
       │
       ▼
5. Implement Frontend (develops against contract mocks)
       │
       ▼
6. Integration Test (verify both sides match contract)
```

## Contract Artifacts

### For Backend ↔ Frontend Communication

Contracts are expressed through:
- NestJS Swagger decorators (auto-generates OpenAPI spec)
- Shared TypeScript types in `packages/shared/`
- Generated API client from OpenAPI spec

### For Backend ↔ AI Service Communication

Contracts are expressed through:
- FastAPI Pydantic models (auto-generates OpenAPI spec)
- MCP Tool schemas (JSON Schema for inputs/outputs)
- Shared interface documentation

## Shared Types Package

The `packages/shared/` package contains types used by both frontend and backend:

```
packages/shared/
├── src/
│   ├── api/
│   │   ├── reservation.types.ts    # Request/response types
│   │   ├── order.types.ts
│   │   ├── restaurant.types.ts
│   │   ├── auth.types.ts
│   │   └── common.types.ts         # Pagination, errors, etc.
│   ├── events/
│   │   ├── reservation.events.ts   # Event payload types
│   │   ├── order.events.ts
│   │   └── base.event.ts
│   ├── enums/
│   │   ├── reservation-status.enum.ts
│   │   ├── order-status.enum.ts
│   │   └── roles.enum.ts
│   └── index.ts
├── package.json
└── tsconfig.json
```

### Example Shared Types

```typescript
// packages/shared/src/api/reservation.types.ts

export interface CreateReservationRequest {
  date: string;          // ISO date
  time: string;          // HH:MM
  guestCount: number;    // 1-50
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  notes?: string;
}

export interface ReservationResponse {
  id: string;
  restaurantId: string;
  status: ReservationStatus;
  date: string;
  time: string;
  guestCount: number;
  customerName: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
}
```

## Contract Change Process

### Non-Breaking Changes (MINOR)
- Adding optional fields to request or response
- Adding new endpoints
- Adding new error codes

Process: Implement directly, update shared types, no coordination needed.

### Breaking Changes (MAJOR)
- Removing or renaming fields
- Changing field types
- Changing required/optional status
- Changing URL paths

Process:
1. Propose change as an ADR
2. Discuss with all consumers (frontend, AI service)
3. Create new API version (`/api/v2/`)
4. Implement new version alongside old
5. Migrate consumers
6. Deprecate old version (90-day notice)
7. Remove old version

## Mock Generation

From contracts, generate mocks for parallel development:

### Frontend Mocks
```typescript
// Auto-generated or manually created from shared types
export const mockReservationResponse: ApiResponse<ReservationResponse> = {
  success: true,
  data: {
    id: 'RES-001',
    restaurantId: 'R102',
    status: ReservationStatus.Confirmed,
    date: '2026-08-10',
    time: '19:00',
    guestCount: 4,
    customerName: 'Ahmed Khan',
    createdAt: '2026-08-09T10:00:00Z'
  }
};
```

### AI Service Tool Mocks
```python
# Mock tool responses for AI evaluation and testing
mock_availability_response = {
    "success": True,
    "data": {
        "available": True,
        "tables": [{"id": "T14", "seats": 4}],
        "nextAvailable": "19:30"
    }
}
```

## Contract Testing

### Consumer-Driven Contract Tests

Verify that the backend satisfies what consumers expect:

```typescript
// Backend contract test
describe('Reservation API Contract', () => {
  it('POST /api/v1/reservations returns correct shape', async () => {
    const response = await request(app)
      .post('/api/v1/reservations')
      .send(validCreateReservationRequest);
    
    // Validate against shared type schema
    expect(response.body).toMatchSchema(ApiResponse<ReservationResponse>);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBeDefined();
    expect(response.body.data.status).toBe('confirmed');
  });
});
```

### Provider Contract Tests

Verify the backend doesn't accidentally break its contract:

```typescript
// Runs in CI — fails if response shape changes unexpectedly
it('should maintain backward compatibility', async () => {
  const response = await request(app).get('/api/v1/restaurants/R102');
  validateAgainstOpenApiSpec(response, 'GET /api/v1/restaurants/{id}');
});
```

## API Client Generation

From the OpenAPI spec, generate a typed API client for the frontend:

```
Backend OpenAPI Spec (auto-generated from decorators)
    │
    ▼
Code Generator (openapi-typescript or similar)
    │
    ▼
Typed API Client (used by frontend)
```

This ensures the frontend always uses the correct types and endpoints.

## Cross-Service Contracts (Backend ↔ AI Service)

Communication between NestJS and FastAPI follows the same discipline:

| Direction | Contract Mechanism |
|-----------|-------------------|
| Frontend → Backend | Shared TypeScript types + OpenAPI |
| Backend → AI Service | OpenAPI spec (FastAPI auto-generates) |
| AI Service → Backend | MCP Tool schemas (JSON Schema) |

### Internal API Contract Example

```yaml
# AI Service calls Backend to create reservation
POST /internal/v1/reservations
Authorization: Bearer <service-token>

Request:
  restaurantId: string (required)
  date: string (required, ISO date)
  time: string (required, HH:MM)
  guestCount: integer (required, 1-50)
  customerId: string (optional)
  source: "ai-agent" | "widget" | "dashboard"

Response (201):
  success: true
  data:
    reservationId: string
    status: "confirmed" | "pending"
    table: integer

Response (409):
  success: false
  error:
    code: "TIME_SLOT_UNAVAILABLE"
    message: "No tables available at requested time"
```

## Rules

- Shared TypeScript types (`packages/shared/`) are the single source of truth for request/response shapes.
- Backend implementations must satisfy the contracts defined in shared types — tests verify this.
- Frontend must never define its own API response types — always import from `packages/shared/`.
- Breaking API changes require an ADR, version bump, and migration plan.
- Every new endpoint must have its contract defined in shared types BEFORE implementation begins.
- Contract tests run in CI — contract violations block merge.
- AI Service tool schemas are contracts — changing them follows MCP versioning rules.
- API clients should be generated from specs when possible, not hand-written.
- Internal service-to-service APIs follow the same contract discipline as public APIs.
- Mock data for development must be generated from or validated against contracts.

## Related Documents

- [09-API Standards](./09-api-standards.md) — API design rules that contracts enforce
- [03-Project Structure](./03-project-structure.md) — `packages/shared/` location
- [14-Domain Boundaries](./14-domain-boundaries.md) — Cross-domain communication contracts
- [18-MCP & Plugin Architecture](./18-mcp-and-plugin-architecture.md) — MCP tool schemas as contracts
