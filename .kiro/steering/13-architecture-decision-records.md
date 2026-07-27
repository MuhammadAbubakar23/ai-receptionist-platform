# Architecture Decision Records (ADRs)

This document defines the mandatory process for recording architectural decisions in the AI Receptionist Platform. Every significant technical choice must be documented as an ADR.

## Purpose

ADRs capture the context, rationale, and consequences of architectural decisions. They prevent knowledge loss, enable future engineers to understand why decisions were made, and provide a clear history of the platform's evolution.

## When to Write an ADR

An ADR is required when:
- Choosing between multiple viable technical approaches
- Introducing a new technology, library, or service
- Changing an existing architectural pattern
- Establishing a new convention or standard
- Making a decision that is difficult or expensive to reverse
- Deprecating an existing approach

An ADR is NOT required for:
- Bug fixes
- Minor refactoring within established patterns
- Adding features that follow existing architecture
- Updating dependency versions (unless breaking changes)

## ADR Location

```
docs/adr/
├── 0001-use-hybrid-backend-architecture.md
├── 0002-custom-jwt-over-managed-auth.md
├── 0003-qdrant-as-vector-database.md
├── 0004-turborepo-monorepo-structure.md
├── template.md
└── README.md
```

## ADR Template

Every ADR follows this structure:

```markdown
# ADR-NNNN: Title

## Status
Proposed | Accepted | Deprecated | Superseded by ADR-XXXX

## Date
YYYY-MM-DD

## Context
What is the issue or problem we are facing?
What forces are at play (technical, business, team, cost)?

## Decision
What is the decision that was made?

## Alternatives Considered
| Option | Pros | Cons |
|--------|------|------|
| Option A | ... | ... |
| Option B | ... | ... |
| Option C | ... | ... |

## Consequences

### Positive
- What becomes easier or better?

### Negative
- What becomes harder or more complex?

### Risks
- What could go wrong?

## References
- Related documents, links, discussions
```

## ADR Lifecycle

```
Proposed → Reviewed → Accepted → (Active | Deprecated | Superseded)
```

- **Proposed:** Draft ADR submitted as a PR for discussion
- **Reviewed:** Team discusses trade-offs
- **Accepted:** Decision approved by CTO/Architect
- **Deprecated:** Decision no longer applies (document why)
- **Superseded:** Replaced by a newer ADR (link to successor)

## Rules

- ADRs are numbered sequentially (0001, 0002, etc.)
- ADRs are immutable once accepted — never edit an accepted ADR's decision
- To reverse a decision, create a new ADR that supersedes the old one
- Every ADR must list alternatives that were considered and why they were rejected
- ADRs are reviewed during PRs that introduce the relevant change
- Existing decisions that predate ADRs should be backfilled as time permits

## Initial ADRs to Backfill

These decisions already exist in the architecture documents and should become formal ADRs:
- ADR-0001: Hybrid Backend (NestJS + FastAPI)
- ADR-0002: Custom JWT Authentication
- ADR-0003: Qdrant as Vector Database (all environments)
- ADR-0004: Turborepo + pnpm Monorepo
- ADR-0005: Supabase PostgreSQL (production)
- ADR-0006: Cloudflare R2 for Object Storage
- ADR-0007: LLM Gateway Abstraction Pattern
- ADR-0008: Feature-Based Folder Organization
- ADR-0009: Five-Layer Memory Architecture
- ADR-0010: Prompt-as-Software Architecture

## Relationship to Steering

- Steering files define enforceable rules (what to do)
- ADRs document the reasoning (why we do it)
- If a steering rule seems arbitrary, the corresponding ADR provides justification

## Related Documents

- [01-Engineering Constitution](./01-engineering-constitution.md) — Principles that ADRs must respect
- [02-Technology Stack](./02-technology-stack.md) — Decisions that should be ADRs
- [12-Development Workflow](./12-development-workflow.md) — When ADRs are created in the PR flow
