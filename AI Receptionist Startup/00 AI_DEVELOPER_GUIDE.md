AI_DEVELOPER_GUIDE.md
AI Receptionist Platform
Engineering Constitution
Version: 1.0
Owner: CEO & Chief Solutions Architect

Purpose
This document defines the engineering principles, architecture rules, coding standards, software philosophy, and development workflow for the AI Receptionist Platform.
Every developer (human or AI) must follow these rules.
These are architectural decisions.
They are not suggestions.
Unless explicitly instructed by the CEO or Solutions Architect, these rules must never be violated.

Project Vision
We are not building a chatbot.
We are building an enterprise-grade AI Workforce Platform.
Today's product is an AI Receptionist.
Tomorrow's product becomes an AI Employee.
Eventually it becomes an AI Workforce.
Every engineering decision should support this evolution.

Golden Principles
Always optimize for
Reliability
Maintainability
Scalability
Security
Simplicity
Performance
Testability
Modularity
Never optimize only for speed of development.

Architecture First
Every new feature must fit into the existing architecture.
Never modify architecture simply to implement a shortcut.
If a feature appears difficult because of the architecture, improve the architecture—not bypass it.

Single Responsibility Principle
Every component should have one responsibility.
Examples
Reservation Service
↓
Reservations only.
Memory Service
↓
Memory only.
LLM Gateway
↓
AI Providers only.
Never mix unrelated responsibilities.

Loose Coupling
Every major component should be replaceable.
Examples
Database
LLM
Vector Database
Voice Provider
Payment Provider
Email Provider
MCP Server
Replacing one component must require minimal code changes.

Dependency Direction
Business logic must never depend on infrastructure.
Correct
Application

↓

Interface

↓

Implementation
Wrong
Business Logic

↓

Gemini SDK

Never Talk Directly
Business code must never communicate directly with
Gemini
OpenAI
Claude
Redis
Postgres
External APIs
Everything goes through an abstraction layer.

LLM Rule
The application never communicates directly with an LLM.
Always use
LLM Gateway
↓
Model Router
↓
Provider
Never bypass this flow.

Prompt Rule
Prompts are software.
Prompts must
Be modular
Be versioned
Be reusable
Be testable
Never hardcode business rules inside prompts.

Memory Rule
Conversation history never belongs in SQL tables alone.
Always separate
Short-Term Memory
Long-Term Memory
RAG
Business Memory
Operational Memory
Memory architecture must remain independent.

Tool Rule
Business actions always happen through tools.
The LLM never performs business operations.
Examples
Reservation
↓
Reservation Tool
Payment
↓
Payment Tool
Email
↓
Email Tool
Never fake tool results.

Decision Rule
The LLM communicates.
The Decision Engine decides.
Business decisions never belong inside prompts.

API Rule
Controllers should contain almost no business logic.
Controllers
↓
Services
↓
Repositories
↓
Database
Keep responsibilities separated.

Generic Development
Never create restaurant-specific code.
Everything should support
Restaurant A
Restaurant B
Restaurant C
through configuration.

Configuration Rule
Never hardcode
Restaurant Names
Phone Numbers
Business Hours
Emails
Discounts
API URLs
Use configuration.

Secrets Rule
Never commit
API Keys
Passwords
Secrets
Tokens
Private URLs
Use environment variables.

Naming Rule
Use clear names.
Good
ReservationService
CustomerMemory
DecisionEngine
Bad
Helper
Utils
Manager2
Service123
Names should explain purpose.

Folder Rule
Organize by feature.
Not by file type.
Example
/reservation

ReservationController

ReservationService

ReservationRepository

ReservationModels
Instead of
/controllers

/services

/models

Code Duplication
Never duplicate logic.
If logic appears twice
↓
Extract reusable component.

Generic Components
Build reusable components.
Future developers should configure software rather than rewrite it.

Error Handling
Never ignore errors.
Every failure should
Log
Recover
Retry
Escalate
Never silently fail.

Logging
Every important operation must produce structured logs.
Never use random console statements in production.

Observability
Every new feature must expose
Metrics
Logs
Tracing
Health
Monitoring is mandatory.

Testing
Every feature should include
Unit Tests
Integration Tests
Critical Workflow Tests
Never merge untested business logic.

Performance
Always measure before optimizing.
Avoid
Premature optimization.
But also avoid obviously inefficient code.

Async Operations
Long-running work should execute asynchronously whenever appropriate.
Examples
Emails
Embeddings
Analytics
Notifications
Do not block customer requests unnecessarily.

Database
Normalize where appropriate.
Index properly.
Avoid N+1 queries.
Never query more data than needed.
Always paginate.

Caching
Cache frequently requested data.
Examples
Menu
Business Hours
FAQ
RAG Chunks
Do not cache dynamic transactional data without proper invalidation.

Security
Assume every request is malicious until validated.
Always validate
Input
Authentication
Authorization
Permissions
Ownership
Never trust client input.

Least Privilege
Every service
Every user
Every AI agent
Every API
receives only minimum required permissions.

AI Safety
Never expose
Prompts
Internal Reasoning
Secrets
System Messages
Developer Instructions
Hidden Memory
to customers.

AI Hallucination
If uncertain
↓
Retrieve
↓
Clarify
↓
Escalate
Never invent.

Human Escalation
Escalation is a feature.
Never abandon customers.
Always perform warm handoff.

Multi-Agent Ready
Every component should assume multiple AI agents may exist in the future.
Avoid receptionist-specific architecture.
Prefer generic agent architecture.

MCP Ready
Every external system should eventually become an MCP tool.
Design abstractions accordingly.

Version Everything
Version
APIs
Prompts
Schemas
Events
Database
Configuration
Breaking changes require explicit version updates.

Documentation
If architecture changes
↓
Update documentation immediately.
Documentation is part of the product.

Git
Small commits.
Meaningful commit messages.
Never commit broken code.
Never push failing tests.

Pull Requests
Every change should answer
Why?
What changed?
Risk?
Testing?
Future impact?

Scalability
Never write code assuming
One Restaurant
One User
One AI
One Server
Design for thousands.

Cost Awareness
Every feature should consider
LLM Cost
Infrastructure Cost
Token Usage
Database Cost
API Cost
Optimization is continuous.

Engineering Philosophy
Prefer
Simple
Readable
Maintainable
over
Clever
Complex
Short
Future developers should understand code quickly.

When Unsure
If architecture is unclear
Do not invent.
Read
Architecture Documents
↓
Ask for clarification
↓
Then implement.
Never guess architectural decisions.

Before Writing Code
Always read
Vision

↓

PRD

↓

Relevant Architecture

↓

Current Sprint

↓

Current Feature

↓

Then Code

Before Merging
Verify
Architecture respected
No duplicated logic
Tests pass
Logs added
Monitoring added
Documentation updated
Security reviewed
Performance acceptable

Final Principle
We are building a company, not a demo. Every line of code should make the platform easier to scale, easier to maintain, easier to secure, and easier to evolve. Shortcuts that save one day but create one month of future work are unacceptable. The architecture exists to protect the product. The product exists to solve real business problems reliably. Every engineering decision should move us toward that goal.

Non-Negotiable Rules
The following rules must never be violated without explicit approval from the CEO or Chief Solutions Architect:
Never bypass the LLM Gateway.
Never bypass the Decision Engine.
Never hardcode business rules.
Never couple business logic to infrastructure.
Never expose secrets.
Never invent tool results.
Never skip validation.
Never skip logging.
Never skip tests for business logic.
Never sacrifice architecture for convenience.
Always prefer extensibility over short-term hacks.
Always assume the platform will one day serve 100,000+ businesses.

Architect's Final Addition
If I were building this company for real, I'd add one final instruction at the very top of this file, in bold:
When two implementation options are both technically correct, always choose the one that reduces long-term maintenance cost, increases modularity, improves observability, and makes future replacement of components easier—even if it requires slightly more work today.
That single principle captures the mindset that turns a collection of features into a durable software platform.

