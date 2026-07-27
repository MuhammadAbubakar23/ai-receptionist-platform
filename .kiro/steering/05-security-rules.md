# Security Rules

This document defines mandatory security practices for the AI Receptionist Platform. Security is built into the system from day one — not added later.

## Security Philosophy

- Assume every request is malicious until validated.
- Assume every endpoint may be attacked.
- Assume every credential may eventually leak.
- Assume every AI prompt may be manipulated.
- Design accordingly.

## Core Security Principles

1. Least privilege
2. Zero trust
3. Defense in depth
4. Secure by default
5. Principle of minimum exposure
6. Fail securely
7. Audit everything

## Authentication Rules

- Custom JWT implementation with Access Tokens (short-lived) and Refresh Tokens (longer-lived)
- Password hashing: Argon2 preferred, bcrypt acceptable
- Never store passwords in plain text
- HTTPS only — never expose HTTP in production
- Never expose tokens in URLs
- Short-lived access tokens with refresh token rotation
- Logout must invalidate refresh token
- Automatic session expiration
- Rate-limited login attempts

## Authorization Rules

- Every request must verify permissions after authentication
- Role-Based Access Control (RBAC) with these initial roles:
  - Platform Admin
  - Restaurant Owner
  - Restaurant Manager
  - Restaurant Staff
  - Customer
  - AI Agent
  - Internal Service
- Every role has explicit, documented permissions
- Every API validates permissions before executing business logic

## Input Validation

- Validate ALL external input: length, format, data type, allowed values, ownership
- Never trust client input
- Validate on the server even if client validates
- Parameterized queries only — never string concatenation for SQL
- Use ORM/Query Builder (Prisma / SQLAlchemy)

## Output Protection

- Escape and sanitize user-generated content before display
- Protect against XSS
- Never expose stack traces, internal errors, or debug info to clients
- CSRF protection for browser-based authenticated requests

## Protection Against Attacks

Mandatory protection against:
- SQL Injection
- XSS (Cross-Site Scripting)
- CSRF (Cross-Site Request Forgery)
- Command Injection
- Prompt Injection
- Rate Abuse / DDoS
- Replay Attacks

## Rate Limiting

Protect against abuse. See [09-API Standards](./09-api-standards.md) for specific limits per consumer tier. Every public endpoint must be rate-limited.

## Multi-Tenant Isolation (CRITICAL)

- Every restaurant is logically isolated at every layer.
- Restaurant A must NEVER access Restaurant B's data.
- Enforcement mechanisms defined in [11-Privacy & Data](./11-privacy-and-data.md).
- Every business table contains `restaurant_id` — no query operates without it.
- Vector database queries must filter by `restaurant_id` metadata before search.

## AI Security

The AI must NEVER reveal:
- System prompts
- Internal instructions
- API keys
- Memory implementation details
- Hidden reasoning
- Internal architecture
- Developer instructions

### Prompt Injection Protection
- Treat all customer input as untrusted
- Customer prompts must never override system instructions
- Sensitive tool calls require validation by the Decision Engine
- Log all prompt injection attempts

### Tool Security
- The AI cannot directly access: Database, Filesystem, Internal services
- All business actions must go through approved, registered tools
- Tool permissions are enforced by the backend — not the LLM

### Memory Security
- Separate: Customer memory, Restaurant memory, Platform memory
- Never leak one restaurant's data to another
- Memory retrieval must respect tenant isolation

## Secrets Management

- Never store in source code: API keys, passwords, tokens, database credentials
- Development: environment variables
- Production: dedicated secrets manager (future)
- `.env` files never committed to git

## Encryption

- Data in Transit: TLS 1.2+ (prefer TLS 1.3) — HTTPS everywhere
- Data at Rest: AES-256 for database, backups, file storage
- Certificates managed via Let's Encrypt (automated)

## Logging Security

- Never log: passwords, tokens, API keys, payment details, full personal information
- Use masked logging for sensitive values (e.g., `0312******` instead of full phone)
- Audit logs for security-sensitive actions are immutable

## Audit Logging

Record these actions:
- Login / Logout
- Password change
- Permission changes
- Refund approval
- Admin actions
- Data deletion requests
- Failed authentication attempts

## File Upload Security (when implemented)

- Validate file type
- Validate file size
- Virus scan
- Randomize filenames
- Never execute uploaded files

## Dependency Security

- Regularly update dependencies
- Scan for vulnerabilities (automated in CI)
- Remove unused packages
- Avoid abandoned libraries
- Use exact/pinned versions — no open ranges

## Payment Security

- The platform NEVER stores payment card information
- All payment processing through Stripe
- PCI compliance delegated to Stripe

## Infrastructure Security

- Firewall enabled on all servers
- Unused ports closed
- SSH keys only (no password SSH)
- Automatic security updates
- Container isolation
- Least-privilege database users
- Separate production and development databases

## Incident Response Process

1. Detect
2. Contain
3. Investigate
4. Recover
5. Document
6. Improve

## Security Monitoring

Continuously monitor:
- Failed logins
- Suspicious API usage
- Prompt injection attempts
- Rate-limit violations
- Permission failures
- Infrastructure health

## OWASP ASVS

- Adopt OWASP ASVS (Application Security Verification Standard) as the long-term security checklist
- Every sprint should move closer to ASVS compliance
- This provides measurable security roadmap for future enterprise sales

## Related Documents

- [11-Privacy & Data](./11-privacy-and-data.md) — Data ownership, retention, and compliance
- [06-AI Architecture](./06-ai-architecture.md) — AI guardrails and prompt injection defense
- [09-API Standards](./09-api-standards.md) — Rate limiting and authentication headers
- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — Infrastructure security
