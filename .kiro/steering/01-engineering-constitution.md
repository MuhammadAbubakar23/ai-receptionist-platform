# Engineering Constitution

This document defines non-negotiable engineering rules for the AI Receptionist Platform. Every developer (human or AI) must follow these rules. They are architectural decisions, not suggestions.

## Project Identity

- We are building an enterprise-grade AI Workforce Platform, not a chatbot.
- Today's product is an AI Receptionist. Tomorrow it becomes an AI Employee. Eventually an AI Workforce.
- Every engineering decision must support this evolution.

## Golden Principles (Priority Order)

1. Reliability
2. Maintainability
3. Scalability
4. Security
5. Simplicity
6. Performance
7. Testability
8. Modularity

Never optimize only for speed of development.

## Architecture-First Rules

- Every new feature must fit into the existing architecture.
- Never modify architecture to implement a shortcut.
- If a feature appears difficult because of the architecture, improve the architecture — do not bypass it.
- When two implementation options are both technically correct, always choose the one that reduces long-term maintenance cost, increases modularity, improves observability, and makes future replacement of components easier — even if it requires slightly more work today.

## Non-Negotiable Rules

These rules must never be violated without explicit CEO/CTO approval:

1. Never bypass the LLM Gateway.
2. Never bypass the Decision Engine.
3. Never hardcode business rules.
4. Never couple business logic to infrastructure.
5. Never expose secrets.
6. Never invent tool results.
7. Never skip validation.
8. Never skip logging.
9. Never skip tests for business logic.
10. Never sacrifice architecture for convenience.
11. Always prefer extensibility over short-term hacks.
12. Always assume the platform will serve 100,000+ businesses.

## Single Responsibility Principle

Every component has one responsibility:
- Reservation Service → Reservations only
- Memory Service → Memory only
- LLM Gateway → AI Providers only
- Never mix unrelated responsibilities.

## Loose Coupling

Every major component must be replaceable with minimal code changes:
- Database, LLM, Vector Database, Voice Provider, Payment Provider, Email Provider, MCP Server

## Dependency Direction

Business logic must never depend on infrastructure.

```
Application → Interface → Implementation
```

WRONG: `Business Logic → Gemini SDK`

## Never Talk Directly

Business code must never communicate directly with:
- Gemini, OpenAI, Claude, Redis, Postgres, External APIs
- Everything goes through an abstraction layer.

## Generic Development

- Never create restaurant-specific code.
- Everything must support Restaurant A, B, C through configuration.
- The same architecture must support: Hotels, Clinics, Salons, Law Firms, Real Estate, Gyms, Car Workshops.

## Engineering Philosophy

Prefer: Simple, Readable, Maintainable
Over: Clever, Complex, Short

Future developers must understand code quickly.

## Before Writing Code

Always read: Vision → PRD → Relevant Architecture → Current Sprint → Current Feature → Then Code.

## Before Merging

Verify: Architecture respected, No duplicated logic, Tests pass, Logs added, Monitoring added, Documentation updated, Security reviewed, Performance acceptable.

## Related Documents

- [02-Technology Stack](./02-technology-stack.md) — Confirmed tech decisions
- [13-Architecture Decision Records](./13-architecture-decision-records.md) — ADR process for new decisions
- [14-Domain Boundaries](./14-domain-boundaries.md) — Service ownership rules
- [12-Development Workflow](./12-development-workflow.md) — Sprint process and Definition of Done
