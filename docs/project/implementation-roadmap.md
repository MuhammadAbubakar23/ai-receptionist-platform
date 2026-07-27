# Implementation Roadmap

**Purpose:** Define the build order from empty repository to production. This document answers one question: *What do we build first, second, third, until production?*

---

## Phase 0 — Development Environment

**Goal:** Every engineer can clone the repo and run the entire platform locally with one command.

**Why now:** Nothing can be built without a working development environment. This eliminates all setup friction for every subsequent phase.

**Deliverables:**
- Git repository initialized
- Turborepo configured with pnpm workspaces
- `apps/frontend` — Next.js skeleton (compiles, renders hello world)
- `apps/backend` — NestJS skeleton (compiles, starts, returns health check)
- `apps/ai-service` — FastAPI skeleton (compiles, starts, returns health check)
- `packages/shared` — empty TypeScript package, buildable
- `packages/ui` — empty component library, buildable
- `packages/config` — shared ESLint, Prettier, TypeScript configs
- `docker/docker-compose.yml` — all services + PostgreSQL + Redis + Qdrant
- `.env.example` with documented variables
- GitHub Actions CI: lint → type-check → build → test
- Husky pre-commit hooks (lint, format, type-check)
- `README.md` with setup instructions

**Exit Criteria:**
- `git clone` → `pnpm install` → `docker compose up` → all three apps accessible
- CI passes on empty project
- Health endpoints respond on all services

**Dependencies:** None

**Complexity:** Small

---

## Phase 1 — Foundation

**Goal:** A restaurant owner can register, log in, and access a protected dashboard.

**Why now:** Authentication and user management are prerequisites for every feature. Nothing business-facing can exist without identity.

**Deliverables:**

Backend:
- User entity (UUID, email, password hash, timestamps)
- Registration endpoint (email + password)
- Login endpoint (returns JWT access + refresh tokens)
- Refresh token rotation
- Logout (invalidate refresh token)
- Password hashing (Argon2)
- Global exception filter (structured error responses)
- Correlation-ID middleware
- Structured JSON logging service
- Configuration service (env validation, fail on missing)
- RBAC middleware (roles: Platform Admin, Restaurant Owner)
- Prisma schema + initial migration

Frontend:
- Login page
- Registration page
- Auth context / token management
- Protected route wrapper
- Empty dashboard shell (sidebar + layout)

Shared:
- Auth types (LoginRequest, RegisterRequest, TokenResponse)
- API response types (ApiResponse, ApiError)
- Role enums

**Exit Criteria:**
- User registers → receives email verification (or skip for MVP) → logs in → sees dashboard
- Protected routes reject unauthenticated requests with 401
- Refresh token rotation works
- Structured logs appear for every request

**Dependencies:** Phase 0

**Complexity:** Medium

---

## Phase 2 — Restaurant Core

**Goal:** A restaurant owner can fully configure their business profile, menu, and operational settings.

**Why now:** The AI needs restaurant data to answer questions. Without configured restaurants, there is nothing to be intelligent about.

**Deliverables:**

Backend:
- Restaurant entity + CRUD
- Business hours configuration
- Holiday/special hours
- Menu categories CRUD
- Menu items CRUD (name, description, price, availability, image)
- Restaurant settings (timezone, currency, contact info)
- File upload to Cloudflare R2 (menu images, logos)
- Knowledge Base CRUD (FAQ entries, policies, business info as text)
- Multi-tenant middleware (every query scoped to restaurant_id)

Frontend:
- Restaurant profile page (edit name, address, hours, logo)
- Menu management (categories + items, drag-to-reorder)
- Business hours editor
- Knowledge Base editor (add/edit FAQ, policies)
- File upload component

Database:
- restaurants, menu_categories, menu_items, knowledge_entries, business_hours tables
- Indexes on restaurant_id for all tables

**Exit Criteria:**
- Restaurant owner configures complete business: name, hours, menu with prices, FAQ entries
- Uploaded images accessible via R2 URL
- All data properly isolated per restaurant

**Dependencies:** Phase 1

**Complexity:** Medium

---

## Phase 3 — Knowledge & RAG

**Goal:** Restaurant knowledge is embedded, indexed, and retrievable via semantic search.

**Why now:** The AI cannot answer restaurant-specific questions without retrieval. This is the bridge between static business data and intelligent responses.

**Deliverables:**

AI Service:
- Knowledge ingestion pipeline (text extraction, cleaning, normalization)
- Semantic chunking (400–800 tokens, 75 token overlap)
- Embedding generation (Gemini Embeddings)
- Qdrant collection management (single collection, metadata-filtered)
- Retrieval pipeline (embed query → filter by restaurant_id → vector search → top-K)
- Hybrid search (semantic + keyword)
- Re-ranking (top 10 → best 4)
- Prompt context builder (assembles retrieved chunks into prompt section)

Backend:
- Webhook/event when knowledge is created/updated → triggers ingestion
- Knowledge status tracking (processing, ready, failed)

**Exit Criteria:**
- Restaurant uploads FAQ/menu/policies → automatically chunked and embedded
- Query "Do you have outdoor seating?" → returns relevant chunks from that restaurant only
- Another restaurant's data never appears in results
- Retrieval completes under 200ms

**Dependencies:** Phase 2 (restaurant data must exist to embed)

**Complexity:** Large

---

## Phase 4 — AI Brain

**Goal:** The AI can hold a conversation, understand intent, retrieve knowledge, and answer restaurant questions accurately.

**Why now:** With knowledge retrievable, the AI can now reason over it. This is the core intelligence layer.

**Deliverables:**

AI Service:
- LLM Gateway (unified interface, Gemini provider, model routing)
- Agent State Machine (explicit states as code: IDLE → GREETING → UNDERSTANDING → RETRIEVING → DECISION → RESPONDING → WAITING → COMPLETED)
- Decision Engine (determine next action: answer, clarify, tool, escalate)
- Intent detector
- Memory: Conversation Memory (Redis, session-scoped)
- Prompt Builder (assembles: system + business rules + role + state + context + history + message)
- Response validator (check hallucination risk, policy compliance)
- Conversation API endpoint (POST /api/v1/conversations/{id}/messages)

Prompts:
- Core system prompt
- Safety prompt
- Receptionist role prompt
- FAQ workflow prompt

**Exit Criteria:**
- Customer asks "What time do you close?" → AI retrieves hours from RAG → responds correctly
- Customer asks something not in knowledge → AI admits uncertainty (never fabricates)
- Conversation context maintained across multiple turns
- Prompt injection attempts rejected
- Response time under 3 seconds

**Dependencies:** Phase 3 (RAG must work for AI to answer)

**Complexity:** Large

---

## Phase 5 — Business Tools

**Goal:** The AI can perform business actions (create reservations, look up orders) — not just answer questions.

**Why now:** Answering questions is valuable but limited. Tools make the AI an operational employee.

**Deliverables:**

Backend:
- Reservation system (availability check, create, modify, cancel, confirm)
- Customer management (profile, phone, email, preferences)
- Order system (create, items, status tracking) — basic version
- Internal API endpoints for AI tool access (service-to-service auth)

AI Service:
- Tool Registry (central catalog with schemas, permissions, health)
- Tool wrappers: reservation, menu, customer, escalation
- Tool permission enforcement
- Tool execution logging
- Multi-step workflow support (collect info → call tool → confirm result)

**Exit Criteria:**
- Customer says "Reserve a table for 4 tomorrow at 7pm" → AI collects missing info → calls reservation tool → confirms booking
- Reservation appears in dashboard
- Tool failures handled gracefully (retry → fallback → escalate)
- Tool calls logged with full audit trail

**Dependencies:** Phase 4 (AI Brain must exist to call tools)

**Complexity:** Large

---

## Phase 6 — Frontend Experience

**Goal:** Restaurant owner can operate the entire platform through a polished dashboard.

**Why now:** All backend capabilities exist. The UI makes them accessible to non-technical restaurant owners.

**Deliverables:**

Frontend:
- Dashboard home (today's reservations, orders, recent conversations)
- Reservation management (list, calendar view, status updates)
- Order management (list, status tracking)
- Conversation history (view AI conversations, search, filter)
- Analytics page (reservations, orders, AI success rate, response time)
- Knowledge base management (upload documents, edit FAQ, view status)
- Widget configuration (branding, behavior settings)
- Settings (profile, team members, billing placeholder)
- Notification center (new reservation, escalation alerts)

**Exit Criteria:**
- Restaurant owner can manage all business operations without touching an API
- Dashboard loads under 2 seconds
- Mobile-responsive
- Accessible (keyboard navigation, proper contrast)

**Dependencies:** Phases 1–5 (all backend APIs must exist)

**Complexity:** Large

---

## Phase 7 — Channels

**Goal:** Customers can communicate with the AI through multiple channels, starting with a website chat widget.

**Why now:** The AI works. The dashboard works. Now we connect it to customers.

**Deliverables:**

MVP Channel (Website Widget):
- Embeddable chat widget (React component, loads via script tag)
- Real-time messaging (WebSocket or SSE)
- Widget branding configuration (colors, logo, greeting)
- Widget installation code generator
- Mobile-optimized widget

Future Channels (Phase 7b):
- Voice integration (Twilio, speech-to-text, text-to-speech)
- WhatsApp Business API
- Email channel
- Channel abstraction layer (unified message format across channels)

**Exit Criteria (MVP):**
- Restaurant installs widget on website → customer opens chat → AI responds using restaurant knowledge → can make reservations
- Widget works on desktop and mobile
- Conversation appears in restaurant dashboard in real-time

**Dependencies:** Phase 4 (AI Brain) + Phase 5 (Tools)

**Complexity:** Medium (widget), Large (voice/WhatsApp)

---

## Phase 8 — Production Readiness

**Goal:** Platform is reliable, secure, monitored, and ready for real restaurant traffic.

**Why now:** Features are complete. Before inviting real customers, we harden everything.

**Deliverables:**

Observability:
- Sentry integration (error tracking with alerts)
- Better Stack integration (centralized structured logs)
- OpenTelemetry tracing (end-to-end request traces)
- Dashboards (platform health, AI performance, business metrics)
- Alerting rules configured

Security:
- Full security review (OWASP top 10 checklist)
- Penetration testing (prompt injection, auth bypass, tenant isolation)
- Dependency vulnerability scan
- Rate limiting verified under load
- Secrets audit (no leaks in code, logs, or responses)

Performance:
- Load testing (simulate 100 concurrent conversations)
- Database query optimization (slow query log review)
- Redis cache hit rate verification
- CDN configuration for static assets

Operations:
- Production deployment pipeline (automated, zero-downtime)
- Database backup automation (daily, encrypted)
- Disaster recovery documentation + drill
- Runbook for common incidents
- On-call rotation plan

Infrastructure:
- Production VPS provisioned (Hetzner/DigitalOcean)
- Traefik configured with TLS
- Supabase PostgreSQL production instance
- Qdrant production instance
- Cloudflare DNS + CDN configured
- Vercel production deployment

**Exit Criteria:**
- Platform survives load test without degradation
- Mean recovery time from simulated failure < 5 minutes
- All critical alerts fire correctly
- Security review passes with no critical findings
- First restaurant can onboard successfully

**Dependencies:** Phases 0–7

**Complexity:** Large

---

## Phase 9 — Future Expansion

> These items are planned but not committed to timelines.

- **Multi-language AI** — Arabic, French, Spanish support
- **Advanced Analytics** — revenue forecasting, peak hour prediction
- **Online Ordering** — full order flow with payment (Stripe)
- **Delivery Integration** — third-party delivery platform APIs
- **CRM** — customer lifecycle, segmentation, loyalty
- **Promotions** — coupons, discounts, seasonal offers
- **POS Integration** — menu/inventory sync
- **Calendar Integration** — Google Calendar reservation sync
- **Multi-Agent System** — specialized AI employees (marketing, inventory)
- **Plugin Marketplace** — third-party tool ecosystem
- **White Label** — agency reselling
- **Enterprise** — multi-location, advanced permissions, SSO
- **Mobile App** — native iOS/Android for restaurant management

---

## Critical Path

```
Phase 0 (Environment)
    │
    ▼
Phase 1 (Foundation — Auth, Users)
    │
    ▼
Phase 2 (Restaurant Core — Menu, Settings, Knowledge entries)
    │
    ▼
Phase 3 (Knowledge & RAG — Embeddings, Retrieval)
    │
    ▼
Phase 4 (AI Brain — LLM Gateway, State Machine, Conversation)
    │
    ▼
Phase 5 (Business Tools — Reservations, Tool Registry)
    │
    ▼
Phase 7 (Channels — Widget) ←── Phase 6 (Frontend) can run in parallel
    │
    ▼
Phase 8 (Production Readiness)
```

**Why this order minimizes risk:**

1. **Phase 0 first** — eliminates "it works on my machine" problems. Every subsequent phase starts cleanly.
2. **Phase 1 before everything** — identity is a prerequisite for all protected resources.
3. **Phase 2 before Phase 3** — you cannot embed knowledge that doesn't exist yet.
4. **Phase 3 before Phase 4** — the AI cannot answer accurately without retrieval.
5. **Phase 4 before Phase 5** — tools are useless without an AI that can decide when to call them.
6. **Phase 6 is NOT on the critical path** — frontend can be developed in parallel using mocked APIs once contracts are defined (Phase 1 onward).
7. **Phase 8 last** — hardening a system that doesn't work yet is waste.

The critical path is: **Environment → Auth → Data → Knowledge → Intelligence → Actions → Channels → Production.**

---

## Parallel Work Opportunities

Multiple engineers can work simultaneously by respecting domain boundaries:

| Phase | Backend Engineer | AI Engineer | Frontend Engineer |
|-------|-----------------|-------------|-------------------|
| 0 | Turborepo + NestJS setup | FastAPI + Docker setup | Next.js + packages setup |
| 1 | Auth implementation | LLM Gateway skeleton (mocked) | Login/Register pages |
| 2 | Restaurant/Menu CRUD | Chunking + embedding pipeline (using test data) | Dashboard pages (mocked APIs) |
| 3 | Knowledge event triggers | Full RAG pipeline | Knowledge management UI |
| 4 | Internal tool APIs | AI Brain, State Machine, Decision Engine | Conversation viewer |
| 5 | Reservation system | Tool wrappers + registry | Reservation management UI |
| 6 | API polish + billing | Prompt optimization + evaluation | Full dashboard completion |
| 7 | WebSocket infra | Channel abstraction | Widget component |
| 8 | Security review + ops | AI load testing + prompt hardening | Performance optimization |

**Key enablers for parallelism:**

1. **Contract-first API design** — Frontend can develop against shared types and mocks from Phase 1 onward.
2. **AI Service independence** — The AI engineer can build and test the decision engine, state machine, and prompt builder using mock tools and test restaurant data without waiting for real backend APIs.
3. **Knowledge pipeline isolation** — Embedding and retrieval can be developed/tested with synthetic restaurant data while the real CRUD APIs are being built.
4. **Widget isolation** — The chat widget is a self-contained component. Once the conversation API contract exists (Phase 4), widget work begins independently.

**Synchronization points (where teams must align):**

- End of Phase 2: Backend provides real data → AI team switches from test data to real ingestion
- End of Phase 4: AI conversation API live → Frontend connects real chat, Widget begins
- End of Phase 5: Tools working → Full end-to-end integration testing

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| LLM provider instability | LLM Gateway with fallback (Gemini → Claude) built in Phase 4 |
| RAG quality insufficient | Evaluation dataset built alongside Phase 3; iterate before Phase 4 |
| Multi-tenant data leak | Tenant isolation tested from Phase 2 onward in every integration test |
| Scope creep | Each phase has clear exit criteria — nothing moves forward without passing |
| Single point of failure | Phase 8 hardens before production; no real traffic until hardened |
| AI hallucination in production | Response validator + evaluation pipeline catch regressions before deploy |
