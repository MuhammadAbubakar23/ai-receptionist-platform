# Error Recovery & Observability

This document defines mandatory error handling, recovery, and observability patterns for the AI Receptionist Platform. Failures are expected operational events — not surprises.

## Error Handling Philosophy

- Failures are inevitable. Downtime is optional.
- The customer should almost never notice internal failures.
- Instead of crashing, the platform recovers automatically whenever possible.
- Graceful degradation is always preferred over complete failure.

## Error Categories

| Category | Examples | Recovery |
|----------|----------|----------|
| User Errors | Invalid email, wrong date | Explain clearly, request correction |
| Validation Errors | Negative guest count, past date | Reject, ask for correction |
| Business Rule Errors | Restaurant closed, capacity exceeded | Offer alternatives |
| Tool Errors | Reservation service offline, CRM timeout | Retry → Fallback → Escalate |
| External Service Errors | Email provider, payment, maps | Retry → Queue → Notify |
| AI Errors | Hallucination, malformed output, unsafe response | Regenerate → Validate → Fallback |
| Infrastructure Errors | Server crash, DB unavailable, disk full | Infrastructure failover |

## Error Severity Levels

| Level | Impact | Action |
|-------|--------|--------|
| 1 - Minor | Customer unaffected | Auto-recover, log |
| 2 - Moderate | Temporary degradation | Auto-recover, notify monitoring |
| 3 - Major | Customer affected | Escalate to team |
| 4 - Critical | System integrity at risk | Immediate incident response |

## Retry Strategy

- Retryable errors: Network timeouts, temporary database issues, provider rate limits
- Non-retryable errors: Authentication failure, permission denied, invalid parameters, business rule violation
- Maximum retries: 3
- Backoff: Exponential (1s → 2s → 4s)
- Never retry indefinitely — avoid retry storms

## Circuit Breaker Pattern

When a service repeatedly fails:
```
Service → Too Many Failures → Open Circuit → Stop Requests → Wait → Health Check → Recover
```

Protects the system from cascading failures.

## Fallback Strategy

| Failure | Fallback |
|---------|----------|
| Menu Service unavailable | Cached menu |
| CRM offline | AI continues without CRM data |
| Email provider down | Queue for later delivery |
| Inventory API offline | Inform customer, offer escalation |
| LLM provider down | Switch to fallback provider (Claude) |

One component failing must never crash the entire application.

## Conversation Preservation

Errors must NEVER lose customer conversations:
- Conversation state persisted in Redis
- Pending workflow, tool results, memory remain intact
- After recovery, conversation resumes from same point
- Customer never needs to repeat information

## Idempotency

- Every critical operation uses an idempotency key
- Repeated requests produce same result (no duplicates)
- Critical for: reservations, orders, payments

## Customer-Facing Error Messages

- Never expose technical errors to customers
- ❌ "SQL connection failed" / "TypeError: undefined is not a function"
- ✅ "We're having trouble completing your request. Please give us a moment."
- ✅ "I'm unable to verify that information right now. Let me connect you with the restaurant."

## Dead Letter Queue

If repeated processing fails:
- Move request to Dead Letter Queue
- Nothing is lost
- Operations team investigates later
- Original request recoverable

## Recovery Priority Order

1. Protect customer data
2. Protect business operations
3. Recover automatically
4. Notify humans (last resort)

---

## Observability Rules

### Three Pillars

Every system component produces:
1. **Structured Logs** — what happened
2. **Metrics** — how healthy is the system
3. **Distributed Traces** — where did the time go

### Structured Logging

Every log entry must include:
```json
{
  "timestamp": "2026-08-10T19:00:00.123Z",
  "level": "INFO",
  "correlationId": "CONV-928413",
  "restaurantId": "R102",
  "component": "ReservationService",
  "event": "reservation_created",
  "duration": 45,
  "metadata": {}
}
```

- Use JSON format only — never unstructured text
- Log levels: DEBUG, INFO, WARNING, ERROR, CRITICAL
- Never log: passwords, tokens, API keys, payment card numbers
- Mask sensitive values: `0312******`

### Correlation IDs

- Every conversation/request receives a unique Correlation-ID
- The ID follows the request through: API → Backend → AI Service → Tools → Database
- One search reveals the entire journey

### Key Metrics to Track

**Platform Health:**
- CPU, Memory, Disk, Network
- API response times (p50, p95, p99)
- Error rate
- Queue size
- Worker health

**AI Performance:**
- LLM latency (per provider, per model)
- Token usage (input, output, total)
- Hallucination rate
- Escalation frequency
- Tool success/failure rate
- Prompt cache hit rate
- Context size (average)

**Business Metrics:**
- Reservations created/cancelled
- Orders completed
- Revenue generated
- Missed calls prevented
- AI success rate
- Customer satisfaction

**Cost Metrics:**
- LLM cost per request
- Cost per restaurant
- Cost per conversation
- Infrastructure cost (daily/monthly)

### Dashboards

- Platform Dashboard: CPU, memory, availability, workers
- AI Dashboard: LLM latency, token cost, provider health, model usage
- Business Dashboard: reservations, orders, revenue, growth
- Restaurant Dashboard: per-restaurant conversation metrics

### Alerting Rules

Alerts must be actionable — not noise.

| Condition | Severity |
|-----------|----------|
| API error rate > 5% | Warning |
| Reservation tool failure > 5% | Alert |
| CPU > 95% sustained | Alert |
| LLM cost exceeds daily budget | Alert |
| Redis unreachable | Critical |
| Database unreachable | Critical |
| Zero health check response | Critical |

### Health Check Endpoints

Every service exposes:
- `GET /health` — liveness (process running)
- `GET /health/ready` — readiness (dependencies connected)
- `GET /health/detailed` — full status (internal only)

### Performance Investigation

When a customer reports an issue:
1. Search by Correlation-ID or Conversation-ID
2. View complete request trace
3. Identify exact failure point
4. Determine root cause from logs + metrics
5. No guessing — every step is observable

### Event-Driven Telemetry

Every significant lifecycle event emits an observable event:
- `SessionStarted`
- `IntentDetected`
- `MemoryRetrieved`
- `ToolExecuted`
- `ResponseGenerated`
- `ResponseSent`
- `ConversationCompleted`
- `EscalationTriggered`
- `ErrorOccurred`

These enable: real-time dashboards, analytics, debugging, auditing, and future automation.

## Related Documents

- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — Monitoring tools (Sentry, Better Stack, OTel)
- [06-AI Architecture](./06-ai-architecture.md) — AI-specific error recovery and escalation
- [15-Event-Driven Architecture](./15-event-driven-architecture.md) — System events for failures
- [04-Coding Standards](./04-coding-standards.md) — Error handling code patterns
