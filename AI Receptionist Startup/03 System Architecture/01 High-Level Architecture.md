 High-Level System Architecture
Purpose
This document describes the high-level architecture of the AI Receptionist platform.
It defines the major components of the system, how they communicate, and the technologies that will be used.
The goal is to build a secure, scalable, maintainable, and production-ready SaaS platform.

High-Level Architecture
                  Customer

          Website Widget / Voice
                     │
                     ▼
             API Gateway (HTTPS)
                     │
      ┌──────────────┼──────────────┐
      ▼              ▼              ▼
 Authentication   AI Service    Backend API
                      │              │
                      ▼              ▼
                 LLM Provider    PostgreSQL
                      │              │
                      ▼              ▼
              Knowledge Base      Redis
                      │
                      ▼
                Vector Database


Major Components
1. Frontend
Purpose:
Provides the interface for restaurant owners and customers.
Includes:
Restaurant Dashboard
Website Chat Widget
Admin Portal
Technology
Next.js
React
TypeScript
TailwindCSS
Shadcn UI

2. Backend API
Purpose
Contains all business logic.
Responsibilities
Authentication
Reservations
Orders
Menu
Customers
Billing
Dashboard
Notifications
Technology
FastAPI (Python)

3. AI Service
Purpose
Acts as the intelligence layer.
Responsibilities
Customer conversations
Reservation workflow
Ordering workflow
FAQ answering
Human handoff
Context management
Technology
LangGraph
Gemini
MCP
Custom prompts

4. Knowledge Base
Stores restaurant-specific information.
Examples
Menu
Opening hours
Parking
FAQs
Delivery policies
Specials
Restaurant owners update this without programming.

5. Vector Database
Purpose
Stores embeddings for Retrieval-Augmented Generation (RAG).
Used only for restaurant-specific knowledge.
Technology
FAISS initially.
Future
Pinecone
or
Qdrant

6. PostgreSQL
Stores structured business data.
Examples
Restaurants
Reservations
Orders
Customers
Employees
Billing
Settings
PostgreSQL is the primary database.

7. Redis
Purpose
High-speed cache.
Used for
Sessions
Rate limiting
Frequently accessed data
Temporary conversation state

8. Authentication
Technology
Clerk
Responsibilities
Login
Registration
Password reset
Social login
Session management
No authentication logic should be written manually.

9. Payment
Technology
Stripe
Responsibilities
Subscription
Billing
Invoices
Payment methods
Webhooks

10. Email
Technology
Resend
Responsibilities
Welcome emails
Reservation confirmations
Password reset
Receipts

11. Notifications
Technology
Initially
Resend
Future
WhatsApp
SMS
Push notifications

12. AI Provider
Initial Provider
Gemini
Future providers
OpenAI
Claude
Local models
The architecture must support switching providers with minimal code changes.

13. Monitoring
Production monitoring
Sentry
Better Stack
OpenTelemetry
Monitor
Errors
API latency
AI failures
Database performance

14. Deployment
Frontend
Vercel
Backend
Railway
or
Render
Database
Supabase PostgreSQL
Storage
Cloudflare R2
Future
AWS

Security Architecture
Authentication
↓
Authorization
↓
Input Validation
↓
Business Logic
↓
Database
Every request passes through all layers.

Data Flow
Customer
↓
Widget
↓
API
↓
AI
↓
Knowledge Base
↓
Gemini
↓
Response
↓
Customer

Reservation
↓
Backend
↓
Database
↓
Dashboard
↓
Restaurant Owner

Scalability Strategy
Every service should be independently deployable.
Future services
Voice Service
WhatsApp Service
Analytics Service
Billing Service
Notification Service
Adding new services should not require rewriting existing ones.

Design Principles
The architecture follows:
Clean Architecture
Modular Design
SOLID Principles
API-first Development
Event-ready Design
Horizontal Scalability

Guiding Rule
The system should be capable of serving one restaurant today and one hundred thousand restaurants in the future without requiring a complete redesign.

