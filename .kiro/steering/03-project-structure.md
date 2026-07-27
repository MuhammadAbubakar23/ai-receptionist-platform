# Project Structure

This document defines the mandatory folder structure for the AI Receptionist Platform monorepo. Every file must be placed according to these rules.

## Monorepo Root

```
ai-receptionist-platform/
├── apps/
│   ├── frontend/          # Next.js application
│   ├── backend/           # NestJS business API
│   └── ai-service/        # FastAPI AI service
├── packages/
│   ├── shared/            # Shared TypeScript types, constants, utilities
│   ├── ui/                # Shared React UI components (Shadcn-based)
│   └── config/            # Shared ESLint, TypeScript, Prettier configs
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   ├── frontend.Dockerfile
│   ├── backend.Dockerfile
│   └── ai-service.Dockerfile
├── docs/                  # Architecture docs, ADRs, API guides
├── scripts/               # Build, deploy, seed, migration scripts
├── prompts/               # AI prompt templates (version-controlled)
│   ├── system/
│   ├── roles/
│   ├── workflows/
│   └── templates/
├── .github/
│   └── workflows/         # CI/CD pipelines
├── .kiro/
│   └── steering/          # Kiro steering files
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── .gitignore
├── .env.example
└── README.md
```

## Feature-Based Organization (Backend)

Organize by feature, NOT by file type.

### Correct (NestJS)
```
apps/backend/src/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.module.ts
│   │   ├── auth.guard.ts
│   │   ├── dto/
│   │   ├── interfaces/
│   │   └── __tests__/
│   ├── restaurant/
│   │   ├── restaurant.controller.ts
│   │   ├── restaurant.service.ts
│   │   ├── restaurant.module.ts
│   │   ├── dto/
│   │   ├── interfaces/
│   │   └── __tests__/
│   ├── reservation/
│   ├── order/
│   ├── menu/
│   ├── customer/
│   ├── notification/
│   ├── billing/
│   └── analytics/
├── common/
│   ├── guards/
│   ├── interceptors/
│   ├── filters/
│   ├── decorators/
│   ├── pipes/
│   └── interfaces/
├── config/
├── database/
│   └── prisma/
├── health/
├── app.module.ts
└── main.ts
```

### Correct (FastAPI AI Service)
```
apps/ai-service/
├── app/
│   ├── api/
│   │   ├── v1/
│   │   │   ├── conversation.py
│   │   │   ├── knowledge.py
│   │   │   └── health.py
│   │   └── deps.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── logging.py
│   ├── brain/
│   │   ├── decision_engine.py
│   │   ├── state_machine.py
│   │   ├── intent_detector.py
│   │   └── response_validator.py
│   ├── llm/
│   │   ├── gateway.py
│   │   ├── router.py
│   │   ├── providers/
│   │   │   ├── base.py
│   │   │   ├── gemini.py
│   │   │   ├── claude.py
│   │   │   └── openai.py
│   │   └── cache.py
│   ├── memory/
│   │   ├── conversation.py
│   │   ├── customer.py
│   │   ├── operational.py
│   │   └── retrieval_pipeline.py
│   ├── knowledge/
│   │   ├── ingestion.py
│   │   ├── chunking.py
│   │   ├── embeddings.py
│   │   ├── vector_store.py
│   │   └── retriever.py
│   ├── tools/
│   │   ├── registry.py
│   │   ├── base.py
│   │   ├── reservation.py
│   │   ├── menu.py
│   │   ├── order.py
│   │   └── customer.py
│   ├── prompts/
│   │   └── builder.py
│   ├── models/
│   └── main.py
├── tests/
├── alembic/
├── pyproject.toml
└── requirements.txt
```

### WRONG (never do this)
```
/controllers/
/services/
/models/
/repositories/
```

## Frontend Structure (Next.js App Router)
```
apps/frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/
│   │   │   ├── reservations/
│   │   │   ├── orders/
│   │   │   ├── analytics/
│   │   │   ├── settings/
│   │   │   └── knowledge/
│   │   ├── (admin)/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/           # Shadcn primitives
│   │   ├── forms/
│   │   ├── layout/
│   │   └── features/
│   ├── lib/
│   │   ├── api/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── validations/
│   ├── types/
│   └── styles/
├── public/
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

## Prompt Files Structure
```
prompts/
├── system/
│   ├── core.md            # AI identity, core philosophy
│   └── safety.md          # Safety rules, guardrails
├── roles/
│   ├── receptionist.md    # Receptionist role definition
│   ├── reservation.md     # Reservation clerk role
│   └── ordering.md        # Order assistant role
├── workflows/
│   ├── reservation.md     # Reservation workflow prompts
│   ├── ordering.md        # Ordering workflow prompts
│   ├── complaint.md       # Complaint handling
│   └── faq.md             # FAQ answering
└── templates/
    ├── response.md        # Response templates
    ├── clarification.md   # Clarification templates
    └── escalation.md      # Escalation templates
```

## Rules

- Every new feature gets its own folder inside `modules/` (NestJS) or its own domain folder (FastAPI).
- Tests live alongside the code they test (`__tests__/` folders or `tests/` directories).
- Shared types between frontend and backend go in `packages/shared/`.
- Shared UI components go in `packages/ui/`.
- Prompts are never stored inside application code — always in the `/prompts` directory.
- Database migrations live with their respective service.
- Environment files (`.env`) are never committed. Only `.env.example` is committed.

## Related Documents

- [04-Coding Standards](./04-coding-standards.md) — Naming and code conventions within these folders
- [14-Domain Boundaries](./14-domain-boundaries.md) — Which domain owns which module
- [19-API Contract-First](./19-api-contract-first.md) — Shared types package structure
