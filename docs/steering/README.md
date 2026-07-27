# Steering Documentation Index

Entry point for all engineering steering documents. These files define enforceable rules that every developer (human or AI) must follow when working on the AI Receptionist Platform.

## How to Use This Index

- **New team members:** Read 01, 02, 03, 04, 12 first.
- **Before writing any feature:** Read 01, the relevant domain in 14, and 12.
- **AI coding agents:** Read 01 + the document most relevant to the current task.
- **Architecture decisions:** Read 13 before proposing changes.

---

## Architecture

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 01 | [Engineering Constitution](../../.kiro/steering/01-engineering-constitution.md) | Non-negotiable principles, golden rules, dependency direction | Always — before any work |
| 02 | [Technology Stack](../../.kiro/steering/02-technology-stack.md) | Confirmed tech choices (NestJS, FastAPI, Qdrant, etc.) | Choosing a library, tool, or service |
| 03 | [Project Structure](../../.kiro/steering/03-project-structure.md) | Monorepo layout, folder organization per service | Creating files or modules |
| 13 | [Architecture Decision Records](../../.kiro/steering/13-architecture-decision-records.md) | ADR process, template, existing decisions | Proposing an architectural change |
| 14 | [Domain Boundaries](../../.kiro/steering/14-domain-boundaries.md) | Bounded contexts, service ownership, communication rules | Adding cross-module features |

---

## Backend & API

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 04 | [Coding Standards](../../.kiro/steering/04-coding-standards.md) | Naming, TypeScript/Python conventions, quality rules | Writing any code |
| 09 | [API Standards](../../.kiro/steering/09-api-standards.md) | URL design, response format, pagination, versioning | Creating or modifying endpoints |
| 19 | [API Contract-First](../../.kiro/steering/19-api-contract-first.md) | Contract workflow, shared types, mock generation | Designing a new API or changing an existing one |
| 20 | [Database Evolution](../../.kiro/steering/20-database-evolution.md) | Migration rules, zero-downtime patterns, backfills | Changing database schema |

---

## AI System

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 06 | [AI Architecture](../../.kiro/steering/06-ai-architecture.md) | Decision Engine, LLM Gateway, Memory, RAG, Tools, State Machine | Working on AI features |
| 17 | [AI Evaluation & Datasets](../../.kiro/steering/17-ai-evaluation-and-datasets.md) | Golden datasets, evaluation pipeline, regression testing | Changing prompts, models, or retrieval |
| 18 | [MCP & Plugin Architecture](../../.kiro/steering/18-mcp-and-plugin-architecture.md) | Tool versioning, MCP schema, plugin lifecycle | Adding tools or external integrations |

---

## Security & Privacy

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 05 | [Security Rules](../../.kiro/steering/05-security-rules.md) | Auth, RBAC, input validation, encryption, attack protection | Every feature — security is mandatory |
| 11 | [Privacy & Data](../../.kiro/steering/11-privacy-and-data.md) | Data ownership, retention, tenant isolation, compliance | Handling customer or restaurant data |

---

## Infrastructure & Operations

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 08 | [Infrastructure & Deployment](../../.kiro/steering/08-infrastructure-and-deployment.md) | Docker, CI/CD, environments, deployment targets | DevOps work, deployment changes |
| 10 | [Error Recovery & Observability](../../.kiro/steering/10-error-recovery-and-observability.md) | Retry patterns, circuit breakers, logging, metrics, tracing | Implementing error handling or monitoring |
| 15 | [Event-Driven Architecture](../../.kiro/steering/15-event-driven-architecture.md) | Domain events, event schema, async processing | Publishing or consuming events |
| 16 | [Feature Flags](../../.kiro/steering/16-feature-flags.md) | Flag categories, naming, rollout strategy, kill switches | Releasing features progressively |

---

## Development Workflow

| # | Document | Purpose | Read When |
|---|----------|---------|-----------|
| 07 | [Testing & Quality](../../.kiro/steering/07-testing-and-quality.md) | Test types, frameworks, coverage, CI gates | Writing tests or reviewing test quality |
| 12 | [Development Workflow](../../.kiro/steering/12-development-workflow.md) | Sprint process, Definition of Done, PR standards, commits | Starting any task or submitting a PR |

---

## Terminology (Consistent Across All Documents)

| Term | Meaning | Never Use Instead |
|------|---------|-------------------|
| Restaurant | The customer business using the platform | Business, Tenant, Merchant, Client |
| Backend | NestJS business API service | Business Service, Main API |
| AI Service | FastAPI AI/ML service | Python Service, AI Backend |
| Frontend | Next.js application | Web App, Client App |
| Decision Engine | AI component that chooses actions | AI Brain (informal only in docs) |
| LLM Gateway | Provider abstraction layer | AI Gateway, Model Service |
| Tool Registry | Central catalog of MCP tools | Tool Store, Tool Manager |
| Knowledge Base | RAG content (menu, FAQ, policies) | RAG Store, Vector Store (that's the DB) |

---

## Document Ownership

All steering documents are owned by the CTO/Chief Solutions Architect. Changes require PR review and approval. Architectural decisions referenced in steering should have a corresponding ADR in `docs/adr/`.
