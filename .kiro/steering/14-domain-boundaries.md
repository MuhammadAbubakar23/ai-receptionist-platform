# Domain Boundaries & Service Ownership

This document defines the bounded contexts, domain ownership rules, and service communication boundaries for the AI Receptionist Platform.

## Purpose

Clear domain boundaries prevent coupling, ensure each team/service owns its data, and make the system scalable without cross-domain entanglement. As the platform grows from monolithic services to potential microservices, these boundaries become the natural splitting points.

## Domain-Driven Design Principles

- Each domain owns its data, logic, and APIs.
- Domains communicate through well-defined interfaces — never by sharing databases.
- A domain never reaches into another domain's internal implementation.
- Domain models are not shared directly — use DTOs/events at boundaries.
- Each domain has a single owning team/service responsible for its correctness.

## Bounded Contexts

### 1. Identity & Access (IAM)
**Owner:** Backend (NestJS)
**Responsibility:** Who are you? What can you do?

Contains:
- User accounts
- Authentication (JWT, sessions)
- Authorization (RBAC, permissions)
- Password management
- Session management
- Role definitions

**Does NOT contain:** Restaurant data, business logic, AI behavior.

### 2. Restaurant Management
**Owner:** Backend (NestJS)
**Responsibility:** Restaurant configuration and business profile.

Contains:
- Restaurant profile (name, address, hours, timezone)
- Business hours and holidays
- Staff/employee accounts
- Restaurant settings
- Subscription/plan management
- Widget configuration

**Does NOT contain:** Individual orders, reservations, customer data, AI logic.

### 3. Menu & Catalog
**Owner:** Backend (NestJS)
**Responsibility:** What the restaurant offers.

Contains:
- Menu categories
- Menu items (name, description, price, availability)
- Modifiers and customizations
- Daily specials
- Item images

**Does NOT contain:** Orders, inventory counts, AI recommendations logic.

### 4. Reservations
**Owner:** Backend (NestJS)
**Responsibility:** Table booking lifecycle.

Contains:
- Reservation creation, modification, cancellation
- Availability checking
- Capacity management
- Table allocation
- Booking policies

**Does NOT contain:** Customer profile management, payment processing, AI decision-making.

### 5. Ordering
**Owner:** Backend (NestJS)
**Responsibility:** Food order lifecycle.

Contains:
- Order creation and tracking
- Order items and quantities
- Order status transitions
- Delivery/pickup logic
- Kitchen notifications

**Does NOT contain:** Payment processing, menu management, customer CRM.

### 6. Customer Management (CRM)
**Owner:** Backend (NestJS)
**Responsibility:** Customer identity and history.

Contains:
- Customer profiles
- Contact information
- Order history
- Reservation history
- Preferences and allergies
- Loyalty information
- Communication preferences

**Does NOT contain:** Active conversation state, AI memory, payment methods.

### 7. Billing & Payments
**Owner:** Backend (NestJS)
**Responsibility:** Money and subscriptions.

Contains:
- Subscription management
- Plan enforcement
- Invoice generation
- Payment method management (via Stripe)
- Usage tracking

**Does NOT contain:** Order totals calculation, restaurant settings, customer profiles.

### 8. Notifications
**Owner:** Backend (NestJS)
**Responsibility:** Delivering messages to humans.

Contains:
- Email delivery (Resend)
- SMS (future)
- Push notifications (future)
- WhatsApp (future)
- Notification templates
- Delivery tracking

**Does NOT contain:** Business logic that triggers notifications (other domains emit events).

### 9. AI Brain
**Owner:** AI Service (FastAPI)
**Responsibility:** Intelligence, reasoning, and conversation management.

Contains:
- Decision Engine
- State Machine
- Intent detection
- Response generation
- Response validation
- Prompt building
- LLM Gateway
- Conversation orchestration

**Does NOT contain:** Business data storage, reservation creation, order processing (uses tools).

### 10. Knowledge & Memory
**Owner:** AI Service (FastAPI)
**Responsibility:** AI context and retrieval.

Contains:
- Conversation memory (Redis)
- RAG retrieval pipeline
- Knowledge ingestion pipeline
- Embedding generation
- Vector store management (Qdrant)
- Memory retrieval orchestration
- Prompt context assembly

**Does NOT contain:** Customer profile storage (reads from CRM), business rule enforcement.

### 11. AI Tools
**Owner:** AI Service (FastAPI)
**Responsibility:** Bridge between AI decisions and business actions.

Contains:
- Tool registry
- Tool wrappers (reservation tool, menu tool, order tool, etc.)
- Tool permission enforcement
- Tool execution logging
- MCP interface layer

**Does NOT contain:** The actual business logic — tools call Backend APIs.

### 12. Analytics & Reporting
**Owner:** Backend (NestJS)
**Responsibility:** Business intelligence.

Contains:
- Reservation statistics
- Order metrics
- Revenue analytics
- AI performance metrics
- Customer behavior insights

**Does NOT contain:** Real-time operational data, active conversation state.

### 13. Platform Administration
**Owner:** Backend (NestJS)
**Responsibility:** Platform-wide management.

Contains:
- Restaurant approval
- System monitoring
- Feature flags
- Platform configuration
- Support tools
- Audit logs

**Does NOT contain:** Individual restaurant business logic.

## Communication Rules Between Domains

### Allowed Communication Patterns

| Pattern | When to Use |
|---------|-------------|
| Synchronous API call | Real-time data needed for current request |
| Domain events (async) | Notify other domains about state changes |
| Shared read models | Analytics, reporting, dashboards |

### Forbidden Communication Patterns

- ❌ Direct database access across domain boundaries
- ❌ Shared mutable state between domains
- ❌ Circular dependencies between domains
- ❌ Domain A modifying Domain B's data directly
- ❌ AI Service writing to PostgreSQL directly (always through Backend API)

### Cross-Domain Data Flow Example

```
Customer says "Reserve a table"
    │
    ▼
AI Brain (intent: reservation)
    │
    ▼
AI Tools (reservation tool wrapper)
    │
    ▼
Backend API: POST /api/v1/reservations
    │
    ▼
Reservation Domain (creates booking)
    │
    ▼
Event: ReservationCreated
    │
    ├──▶ Notification Domain (sends confirmation email)
    ├──▶ CRM Domain (updates customer history)
    └──▶ Analytics Domain (increments counters)
```

## Anti-Corruption Layers

When integrating with external systems (Stripe, Resend, Gemini), wrap them in anti-corruption layers:
- External models never leak into domain code
- Adapters translate between external formats and internal domain models
- If the external service changes, only the adapter changes — not business logic

## Future Service Extraction

These bounded contexts are designed as future service extraction points. When the monolith needs splitting:
- Each bounded context becomes an independent deployable service
- Communication switches from in-process calls to API/event calls
- Database schemas split along domain boundaries
- No business logic needs rewriting — only infrastructure wiring

## Rules

- Never add business logic to a domain it doesn't own
- Never query another domain's database tables directly — use its API
- When creating a new module, assign it to exactly one bounded context
- If a feature spans multiple domains, orchestrate through events or a dedicated workflow
- Document any new bounded context as an ADR before implementation

## Related Documents

- [15-Event-Driven Architecture](./15-event-driven-architecture.md) — Cross-domain communication via events
- [03-Project Structure](./03-project-structure.md) — Folder layout maps to bounded contexts
- [18-MCP & Plugin Architecture](./18-mcp-and-plugin-architecture.md) — AI Tools domain boundary
- [19-API Contract-First](./19-api-contract-first.md) — Contracts between domains
