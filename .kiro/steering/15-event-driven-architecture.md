# Event-Driven Architecture

This document defines the event-driven patterns, domain event standards, and asynchronous communication rules for the AI Receptionist Platform.

## Purpose

Event-driven architecture decouples domains, enables asynchronous processing, supports future scaling, and provides a foundation for analytics, auditing, and multi-agent coordination without tight coupling between services.

## Philosophy

- Events represent facts that have already happened — they are immutable.
- Events enable loose coupling: the producer does not know or care who consumes the event.
- Events are the foundation for analytics, notifications, audit trails, and future multi-agent coordination.
- Design for eventual consistency where immediate consistency is not business-critical.

## Event Categories

### Domain Events
Business-meaningful state changes within a bounded context.

Examples:
- `ReservationCreated`
- `ReservationCancelled`
- `OrderPlaced`
- `OrderCompleted`
- `CustomerRegistered`
- `PaymentSucceeded`
- `KnowledgeBaseUpdated`
- `ConversationCompleted`
- `EscalationTriggered`

### Integration Events
Events published for cross-service communication.

Examples:
- `RestaurantOnboarded` → triggers welcome email, analytics setup
- `SubscriptionUpgraded` → triggers feature flag update
- `MenuItemUpdated` → triggers RAG re-embedding

### System Events
Infrastructure and operational events.

Examples:
- `HealthCheckFailed`
- `RateLimitExceeded`
- `LLMProviderTimeout`
- `CircuitBreakerOpened`

## Event Schema Standard

Every event must follow this structure:

```json
{
  "eventId": "evt_a1b2c3d4",
  "eventType": "ReservationCreated",
  "version": "1.0",
  "timestamp": "2026-08-10T19:00:00.000Z",
  "source": "reservation-service",
  "correlationId": "CONV-928413",
  "restaurantId": "R102",
  "payload": {
    "reservationId": "RES-23819",
    "customerId": "CUS-4821",
    "date": "2026-08-11",
    "time": "19:00",
    "guestCount": 4
  },
  "metadata": {
    "userId": "USR-1001",
    "triggeredBy": "ai-agent"
  }
}
```

### Required Fields

| Field | Purpose |
|-------|---------|
| eventId | Unique identifier (UUID) for deduplication |
| eventType | PascalCase event name |
| version | Schema version for backward compatibility |
| timestamp | ISO-8601 UTC when the event occurred |
| source | Which service/module produced the event |
| correlationId | Traces the event back to its originating request |
| restaurantId | Tenant isolation |
| payload | Event-specific data |

## Event Naming Convention

- PascalCase
- Past tense (events are facts that already happened)
- Format: `{Entity}{Action}`

Good: `ReservationCreated`, `OrderCancelled`, `CustomerUpdated`, `PaymentFailed`
Bad: `CreateReservation`, `order_placed`, `CUSTOMER_UPDATED`

## Event Versioning

- Events are versioned: `"version": "1.0"`
- Adding optional fields → same version (backward compatible)
- Removing fields or changing types → new version (breaking change)
- Consumers must tolerate unknown fields (forward compatibility)
- Old event versions supported for minimum 6 months after deprecation

## Event Bus (Implementation)

### Phase 1 (Current — In-Process)
- NestJS: Use `@nestjs/event-emitter` for in-process domain events
- FastAPI: Use a simple async event dispatcher
- Events are synchronous within the process but trigger async side effects

### Phase 2 (Scale)
- Redis Pub/Sub or BullMQ for cross-service async events
- Persistent event store for replay capability

### Phase 3 (Enterprise)
- Dedicated message broker (RabbitMQ, NATS, or Kafka)
- Event sourcing for critical domains (optional)
- Dead letter queues for failed processing

## Event Producers

Each domain publishes events when significant state changes occur:

| Domain | Events Published |
|--------|-----------------|
| IAM | `UserRegistered`, `UserLoggedIn`, `PasswordChanged`, `RoleAssigned` |
| Restaurant | `RestaurantCreated`, `RestaurantUpdated`, `BusinessHoursChanged` |
| Menu | `MenuItemCreated`, `MenuItemUpdated`, `MenuItemDisabled` |
| Reservations | `ReservationCreated`, `ReservationModified`, `ReservationCancelled`, `ReservationConfirmed` |
| Ordering | `OrderPlaced`, `OrderConfirmed`, `OrderCompleted`, `OrderCancelled` |
| CRM | `CustomerRegistered`, `CustomerUpdated`, `PreferenceChanged` |
| Billing | `SubscriptionCreated`, `PaymentSucceeded`, `PaymentFailed`, `SubscriptionCancelled` |
| AI Brain | `ConversationStarted`, `ConversationCompleted`, `EscalationTriggered`, `IntentDetected` |
| Knowledge | `KnowledgeIngested`, `EmbeddingsUpdated`, `KnowledgeDeleted` |

## Event Consumers

| Event | Consumers |
|-------|-----------|
| `ReservationCreated` | Notifications (email), CRM (history), Analytics |
| `OrderPlaced` | Kitchen display, Notifications, Analytics |
| `MenuItemUpdated` | Knowledge (re-embed), Cache (invalidate) |
| `ConversationCompleted` | Analytics, CRM (update history), Memory (persist) |
| `PaymentFailed` | Notifications (alert owner), Analytics |
| `KnowledgeIngested` | RAG (index new vectors) |

## Event Processing Rules

- Events are processed asynchronously unless real-time response is required.
- Event handlers must be idempotent — processing the same event twice produces the same result.
- Failed event processing → retry with exponential backoff → dead letter queue.
- Event order is not guaranteed across different event types.
- Within the same entity, events should be processed in order when possible.
- Duplicate event delivery is expected — consumers must handle it gracefully via `eventId` deduplication.
- Event replay must be safe: all handlers must tolerate re-processing historical events.

## Side Effects via Events (Not Direct Calls)

Instead of:
```
ReservationService → directly calls → EmailService
ReservationService → directly calls → AnalyticsService
ReservationService → directly calls → CRMService
```

Use:
```
ReservationService → publishes → ReservationCreated
    EmailHandler listens → sends confirmation
    AnalyticsHandler listens → updates metrics
    CRMHandler listens → updates customer history
```

This keeps the Reservation domain focused on reservations.

## Event Store (Future)

For audit and replay capabilities:
- All domain events persisted in append-only event log
- Enables: event replay, temporal queries, debugging, compliance
- Not required for Phase 1 — design for it, implement when needed

## Rules

- Every significant business state change must emit a domain event.
- Event publishers must NOT know who consumes their events.
- Event handlers must be idempotent.
- Events must include `restaurantId` for tenant isolation.
- Events must include `correlationId` for tracing.
- Events must be versioned from day one.
- Never put business logic in event handlers that belongs in the originating domain.
- Failed event handlers must never block the producing service.
- Design events as if they will be consumed by services that don't exist yet.

## Related Documents

- [14-Domain Boundaries](./14-domain-boundaries.md) — Which domain publishes which events
- [10-Error Recovery & Observability](./10-error-recovery-and-observability.md) — Event-driven telemetry
- [18-MCP & Plugin Architecture](./18-mcp-and-plugin-architecture.md) — Plugins subscribe to events
