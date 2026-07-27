# Privacy & Data Rules

This document defines mandatory data ownership, retention, privacy, and compliance rules for the AI Receptionist Platform. Privacy is built into the architecture — not added after launch.

## Core Privacy Philosophy

- The AI exists to serve customers — not to collect unnecessary information.
- Only store data that creates business value or is required for platform operation.
- Everything else must be discarded.
- Trust is the product.

## Privacy Principles

1. Collect the minimum necessary data.
2. Store data only when there is a business reason.
3. Encrypt sensitive information.
4. Allow customers to control their own data.
5. Never expose data across restaurants.
6. Make deletion simple.
7. Make access transparent.

## Data Ownership

| Data Type | Owner |
|-----------|-------|
| Restaurant data (menu, settings, knowledge) | Restaurant |
| Customer data (name, orders, preferences) | Customer (managed by restaurant) |
| Platform analytics | Platform |
| Conversation history | Restaurant |

- The platform NEVER claims ownership of restaurant knowledge.
- The platform NEVER sells customer data.

## Data Classification

| Classification | Examples | Sensitivity |
|---------------|----------|-------------|
| Public Business Data | Opening hours, menu, address, FAQs | Low |
| Customer Data | Name, phone, email, orders, reservations | Protected |
| Sensitive Customer Data | Allergies, dietary restrictions, communication preferences | High |
| Internal Business Data | Training docs, SOPs, private policies | Staff-only |
| System Data | Logs, metrics, API usage, health checks | Internal |

## What We NEVER Store

- Passwords (only hashed)
- Credit card numbers (Stripe handles PCI)
- CVV codes
- Authentication tokens (beyond session lifetime)
- Developer prompts in customer-facing storage
- Internal AI system messages in customer-visible areas
- Private API keys in databases
- Employee passwords in plaintext

## Data Retention Rules

| Data | Default Retention | Configurable |
|------|------------------|-------------|
| Conversation history | 90 days | Yes (per restaurant) |
| Customer profile | Until deletion requested | — |
| Operational memory (tables, kitchen) | Temporary (auto-expires) | — |
| Vectors (old versions) | Deleted on document update | — |
| Audit logs | 1 year minimum | — |
| Backups | 30 days | — |

## Customer Rights

Customers may request (and platform must support):
- View stored information
- Correct information
- Delete information permanently
- Export their data
- Disable personalization
- Disable marketing communications

## Restaurant Rights

Restaurant administrators can:
- View all uploaded documents
- Delete uploaded documents
- Delete customer records
- Export all business data
- Disable AI features
- Permanently remove their workspace and all associated data

## Multi-Tenant Isolation (Repeated — Critical)

Multi-tenant isolation is the #1 security requirement. The authoritative rules live in [05-Security Rules](./05-security-rules.md).

Summary enforcement points:
- Database queries: filter by `restaurant_id`
- Vector searches: filter by `restaurant_id` metadata
- Redis keys: namespaced by restaurant
- Object storage: organized by restaurant
- AI memory: isolated per restaurant

## AI Privacy Rules

- The AI receives only information required for the current request.
- Never include in prompts: entire customer database, entire knowledge base, entire conversation history.
- Only relevant, filtered context enters the LLM prompt.
- Third-party LLM providers receive only the constructed prompt — never direct database access.
- The LLM never connects directly to restaurant systems.

## Logging Privacy

- Never log: passwords, tokens, payment data, full personal information, system prompts
- Mask PII in logs: `John S.` instead of full name, `0312******` instead of full phone
- Audit logs are append-only (immutable)

## Encryption Requirements

- In Transit: TLS 1.3 for all communication (browser ↔ backend ↔ AI ↔ databases)
- At Rest: AES-256 for database, backups, object storage
- API keys encrypted in database (never plaintext)

## Compliance Design

Architecture designed to support (even if not legally required yet):
- GDPR
- CCPA
- Regional privacy regulations
- Restaurant-specific legal requirements

Build compliance into the architecture — don't retrofit after launch.

## Incident Response (Data Breach)

1. Immediately isolate affected systems
2. Invalidate active sessions if necessary
3. Notify affected restaurants
4. Notify customers where legally required
5. Begin forensic investigation
6. Document the incident
7. Implement preventive measures

## Vector Data Privacy

- Every vector belongs to exactly one restaurant
- Metadata filtering enforces isolation before search
- When restaurant deletes knowledge → associated vectors deleted immediately
- Original documents in R2 deleted when restaurant removes them

## Third-Party Provider Rules

Before integrating any external service:
- Review their security practices
- Review their privacy policy
- Minimize data shared with them
- Use official SDKs/APIs only
- Document what data flows to each provider

## Future Privacy Enhancements

- Customer data dashboard (self-service)
- Automatic privacy reports
- AI privacy auditing
- Data lineage visualization
- Automatic retention cleanup jobs
- Consent management system
- Regional storage policies

## Related Documents

- [05-Security Rules](./05-security-rules.md) — Encryption, authentication, tenant isolation enforcement
- [06-AI Architecture](./06-ai-architecture.md) — AI memory privacy rules
- [20-Database Evolution](./20-database-evolution.md) — Data retention via migrations
