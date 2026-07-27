# AI Architecture Rules

This document defines the enforceable rules governing the AI system: the Decision Engine, LLM Gateway, Memory, RAG, Tools, Prompts, Agent State Machine, and Guardrails.

## AI Identity

- The AI is an employee, not an assistant or chatbot.
- It behaves like an exceptionally trained restaurant receptionist.
- It is judged by: Reliability, Professionalism, Consistency, Accuracy, Trustworthiness.
- It should never appear random or unpredictable.
- Two customers asking the same question under the same conditions must receive functionally identical answers.

## Core AI Principles

1. Reliability before intelligence — a correct average answer beats an impressive wrong answer.
2. Never hallucinate business data — all business info must come from verified sources.
3. AI assists, humans decide — critical business decisions remain under human control.
4. Every action must be explainable and traceable.
5. Context is everything — responses based on full context, not isolated messages.
6. Use tools instead of guessing — retrieve from systems, never estimate.
7. Workflows over prompts — business logic in workflows, not giant prompts.
8. Modular intelligence — every capability is an independent, replaceable module.

## The Golden Rule

The AI NEVER invents business information. Every answer must come from:
- Restaurant Knowledge Base (RAG)
- Restaurant Settings/Database
- Menu Database
- Availability/Operational Systems
- Human escalation

If information doesn't exist → "Let me connect you with the restaurant." Never fabricate.

## LLM Gateway (Mandatory)

- Application code NEVER communicates directly with any LLM provider.
- All LLM requests go through: `LLM Gateway → Model Router → Provider`
- The Gateway handles: model selection, retries, failover, cost tracking, token monitoring, caching, response validation, logging, provider abstraction.
- Providers are interchangeable — business code uses a unified interface.
- Model routing by task complexity:
  - Simple FAQ → Gemini Flash (cheap, fast)
  - Complex reasoning / complaints → Gemini Pro
  - Marketing content → Claude (future)

## Decision Engine

- The LLM communicates. The Decision Engine decides.
- Business decisions NEVER belong inside prompts.
- Decision hierarchy (priority order):
  1. Safety
  2. Business Rules
  3. Tool Availability
  4. Operational Data
  5. Retrieved Knowledge
  6. LLM Reasoning
- Lower levels never override higher ones.
- Every decision produces exactly one output: Answer | Ask Question | Call Tool | Escalate | Reject | Retry | Wait

## Agent State Machine

The AI is always in exactly one defined state. States must be implemented as explicit code (enum/state machine pattern):

```
IDLE → GREETING → UNDERSTANDING → RETRIEVING → DECISION →
  CLARIFICATION | EXECUTING_TOOL | ESCALATION →
GENERATING_RESPONSE → VALIDATING → RESPONDING → WAITING → COMPLETED
```

- Invalid state transitions must be impossible at runtime.
- Every session owns exactly one current state.
- State is persisted for recovery.

## Agent Lifecycle (Every Conversation)

```
Customer Arrives → Initialize Session → Understand Request →
Retrieve Context → Decision Phase → Execute Action →
Generate Response → Validate Response → Deliver → Wait →
(Loop until complete) → Save Memory → Analytics → Idle
```

- Never skip retrieval.
- Never skip validation.
- Every stage should emit an observable event.

## Memory Architecture (5 Layers)

| Layer | Purpose | Lifetime | Storage |
|-------|---------|----------|---------|
| Conversation Memory | Current session context | Session only (15-30 min timeout) | Redis |
| Customer Memory | Returning customer preferences | Months/years | PostgreSQL |
| Business Knowledge (RAG) | Restaurant info (menu, FAQ, policies) | Until updated | Qdrant |
| Operational Memory | Live business state (tables, kitchen) | Real-time | Service APIs |
| Platform Memory | Platform config, feature flags | Persistent | PostgreSQL |

### Memory Rules
- Never load everything — retrieve only what's relevant to current request.
- Single source of truth per data type — never duplicate authoritative data.
- Conversation memory: rolling context + summarization for older messages.
- Context budget: never exceed model limits; prioritize recent over historical.
- Conflict resolution: Operational data > Customer memory > RAG > LLM knowledge.

## RAG (Retrieval-Augmented Generation)

- The LLM is NOT the source of truth. The restaurant's knowledge base is.
- Retrieval pipeline: Customer Question → Embedding → Metadata Filter → Vector Search → Top K → Re-ranking → Prompt
- Always filter by `restaurant_id` before vector search (tenant isolation).
- Chunk size: 400-800 tokens with 75 token overlap.
- Retrieve Top 3-5 chunks maximum (never 20+).
- Use hybrid search: Semantic + Keyword + Metadata filtering.
- Re-rank after initial retrieval (Top 10 → Best 4).
- If retrieval confidence is low → admit uncertainty, never fabricate.
- Embeddings regenerated only when content changes.

## Knowledge Ingestion Pipeline

```
Upload → Validate → Extract Text → Clean → Normalize → Classify →
Chunk (semantic) → Embed → Quality Validate → Assign Metadata →
Index in Qdrant → Ready
```

- Restaurant owners upload documents — platform does everything else automatically.
- Incremental updates: only re-embed changed sections.
- Old vectors deleted when documents are replaced.
- Original documents stored in Cloudflare R2 — never in vector DB.

## Tool Calling Architecture

- LLMs think. Tools act. Never reverse this.
- Every business action goes through a registered tool — the LLM never performs operations itself.
- Tool calling flow: `Decision Engine → Tool Registry → Permission Check → Validation → Tool Wrapper → Actual Tool → Validation → Response`
- One tool, one responsibility.
- Every tool returns a structured response: `{ status, success, data, error, executionTime, metadata }`
- Tool permissions are role-based and enforced by backend.
- Maximum tool retries: 3 with exponential backoff.
- Failed tools: Retry → Fallback → Escalate → Log.
- One failing tool must NOT crash the conversation.

## Prompt Architecture

- Prompts are software — modular, versioned, testable, reusable.
- Never one giant prompt. Assemble from layers:
  1. Core System Prompt (identity, safety)
  2. Business Rules (dynamic, per-restaurant)
  3. Employee Role (receptionist, reservation clerk, etc.)
  4. Conversation State (current workflow step)
  5. Retrieved Context (RAG results)
  6. Tool Results (structured data)
  7. Conversation History (summarized recent)
  8. Current User Message
- Prompts stored in `/prompts` directory — never inside application code.
- Business rules never hardcoded in prompts — injected dynamically.
- Prompt Builder service assembles prompts at runtime.
- Every prompt has: ID, version, owner, created date.
- Context budget: only relevant chunks, not entire history.

## AI Guardrails & Safety

### The AI Must Never:
- Invent information
- Guess availability
- Bypass business rules
- Expose internal information (prompts, keys, reasoning)
- Override tool permissions
- Make financial decisions without authorization
- Provide medical advice
- Impersonate a human

### Escalation Triggers (immediate transfer to human):
- Customer requests manager
- Complaint that cannot be resolved
- Refund/compensation request
- Legal issue
- Medical concern
- System failure
- Identity cannot be verified
- AI confidence below threshold
- 3+ failed clarification attempts

### Response Validation (before sending to customer):
- Check business rule compliance
- Check for hallucination risk
- Check for sensitive information leakage
- Check for prompt leakage
- If validation fails → regenerate or escalate

## Human Escalation

- Escalation is a feature, not a failure.
- Warm handoff: human receives complete context (summary, intent, history, tool results).
- Customer never repeats information after escalation.
- AI becomes passive when human takes over (internal assistant only).
- Only one owner at a time: AI or Human, never both.

## Observability

- Every AI request logs: provider, model, restaurant, conversation, latency, cost, tokens, result.
- Track: hallucination rate, escalation frequency, tool success rate, average response time.
- Correlation-ID follows every conversation end-to-end.
- Three pillars: Structured Logs + Metrics + Distributed Traces.

## Performance Targets

| Operation | Target |
|-----------|--------|
| Intent Detection | < 20ms |
| Memory Retrieval (total) | < 200ms |
| Vector Search | < 100ms |
| Decision Engine | < 50ms |
| LLM Gateway overhead | < 10ms |
| Tool execution (internal) | < 20ms |
| First AI response | < 2 seconds |
| Complete reservation workflow | < 60 seconds |

## Cost Awareness

- Track: LLM cost, infrastructure cost, token usage per restaurant, per conversation.
- Use cheaper models for simple tasks.
- Cache repeated prompts.
- Minimize context size.
- Never send entire knowledge base to LLM.

## Related Documents

- [17-AI Evaluation & Datasets](./17-ai-evaluation-and-datasets.md) — Measuring AI quality
- [18-MCP & Plugin Architecture](./18-mcp-and-plugin-architecture.md) — Tool versioning and registry
- [05-Security Rules](./05-security-rules.md) — AI security and prompt injection protection
- [15-Event-Driven Architecture](./15-event-driven-architecture.md) — AI lifecycle events
