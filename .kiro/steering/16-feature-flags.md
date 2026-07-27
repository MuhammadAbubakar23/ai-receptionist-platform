# Feature Flags & Progressive Delivery

This document defines the feature flag strategy, rollout patterns, and progressive delivery rules for the AI Receptionist Platform.

## Purpose

Feature flags decouple deployment from release. Code can be merged and deployed without being visible to users until explicitly enabled. This enables safe rollouts, A/B testing, per-restaurant customization, and instant rollback without redeployment.

## Philosophy

- Deploy continuously, release strategically.
- Every non-trivial feature should be behind a flag during development.
- Flags enable per-restaurant feature activation (critical for SaaS).
- Flags are temporary (most) or permanent (configuration-driven behavior).

## Flag Categories

### Release Flags (Temporary)
Control whether a feature is visible to users.
- Created during development
- Removed after feature is stable and fully rolled out
- Maximum lifespan: 90 days after full rollout

Examples:
- `feature.voice-calling.enabled`
- `feature.online-ordering.enabled`
- `feature.whatsapp-integration.enabled`

### Ops Flags (Temporary)
Control operational behavior during incidents or migrations.

Examples:
- `ops.gemini-fallback-to-claude`
- `ops.disable-rag-retrieval`
- `ops.maintenance-mode`

### Experiment Flags (Temporary)
A/B testing and experimentation.

Examples:
- `experiment.new-reservation-flow`
- `experiment.prompt-v8-vs-v7`

### Permission Flags (Permanent)
Plan-based feature access tied to subscription tiers.

Examples:
- `plan.voice-enabled` (Pro plan only)
- `plan.multi-branch` (Enterprise only)
- `plan.custom-branding` (Pro+ plans)
- `plan.api-access` (Enterprise only)

## Flag Naming Convention

```
{category}.{domain}.{feature-name}
```

- Dot-separated, lowercase, kebab-case segments
- Category prefix: `feature.`, `ops.`, `experiment.`, `plan.`

Examples:
- `feature.reservation.waitlist`
- `feature.ai.voice-calling`
- `ops.llm.disable-cache`
- `plan.analytics.advanced-reports`

## Flag Scoping

Flags can be evaluated at different scopes:

| Scope | Meaning | Example |
|-------|---------|---------|
| Global | All restaurants | `ops.maintenance-mode` |
| Plan | Based on subscription tier | `plan.voice-enabled` |
| Restaurant | Specific restaurant enabled | `feature.beta-ordering.enabled` |
| User | Specific user/role | `feature.admin-dashboard-v2` |
| Percentage | Random % of traffic | `experiment.new-prompt` |

## Flag Storage

### Phase 1 (Current)
- Store flags in PostgreSQL (`feature_flags` table)
- Cache in Redis for fast evaluation
- Admin API for management

### Phase 2 (Scale)
- Dedicated feature flag service or adopt provider (LaunchDarkly, Unleash, Flagsmith)

## Flag Evaluation Rules

- Flag evaluation must be fast (< 5ms) — always read from Redis cache
- Default value when flag not found: feature disabled (fail closed)
- Flag changes take effect within seconds (Redis pub/sub invalidation)
- Never make LLM calls or database queries to evaluate a flag

## Implementation Pattern

### NestJS (Backend)
```typescript
// Guard-based approach
@UseGuards(FeatureFlagGuard('feature.ordering.enabled'))
@Post('/orders')
async createOrder() { ... }

// Service-based approach
if (await this.featureFlags.isEnabled('feature.voice.enabled', restaurantId)) {
  // voice logic
}
```

### FastAPI (AI Service)
```python
@feature_flag_required("feature.ai.advanced-memory")
async def retrieve_customer_memory(restaurant_id: str):
    ...
```

### Frontend (Next.js)
```typescript
const { isEnabled } = useFeatureFlag('feature.new-dashboard');
if (isEnabled) {
  return <NewDashboard />;
}
return <CurrentDashboard />;
```

## Flag Lifecycle

```
Created → Development → Testing → Gradual Rollout → Fully Enabled → Cleanup (remove flag)
```

1. **Created:** Developer adds flag, defaults to disabled
2. **Development:** Flag enabled only in dev/staging
3. **Testing:** Flag enabled for internal testing restaurants
4. **Gradual Rollout:** Enable for 10% → 25% → 50% → 100% of restaurants
5. **Fully Enabled:** Feature stable, flag always returns true
6. **Cleanup:** Remove flag from code and database (within 90 days)

## Rollout Strategy

For non-trivial features:

| Stage | Audience | Duration |
|-------|----------|----------|
| Internal | Team restaurants only | 1-2 days |
| Beta | Selected partner restaurants | 3-5 days |
| 10% | Random 10% of restaurants | 2-3 days |
| 50% | Half of all restaurants | 2-3 days |
| 100% | Everyone | Permanent |

Monitor error rates, performance, and customer feedback at each stage before proceeding.

## Emergency Kill Switch

Every feature flag can be instantly disabled:
- Via admin dashboard
- Via API call
- Effect within seconds (Redis invalidation)
- No redeployment required

Use for:
- Feature causing errors
- AI behavior unexpected
- Performance degradation
- Security concern

## Rules

- Every new user-facing feature must be behind a feature flag during development.
- Flags must have an owner and a planned cleanup date.
- Temporary flags that exceed 90 days after full rollout trigger a tech debt alert.
- Flag evaluation must never block critical path (< 5ms).
- Flags default to disabled (fail closed) — never fail open for new features.
- Plan-based flags must be enforced at the API level, not just UI.
- Never use flags to hide broken code permanently — fix the code.
- Document flag purpose and cleanup plan in the PR that introduces it.
- Flag state changes must be audit-logged (who enabled what, when).

## Related Documents

- [12-Development Workflow](./12-development-workflow.md) — Feature delivery process
- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — Deployment without release
- [18-MCP & Plugin Architecture](./18-mcp-and-plugin-architecture.md) — Plan-based plugin access
