   08 Privacy & Data Retention
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
This document defines how customer, restaurant, and AI-generated data is collected, stored, protected, retained, and deleted.
The platform is designed with Privacy by Design, meaning privacy is built into the architecture from the beginning rather than added later.

Goal
Every customer and restaurant should trust that:
their data is secure,
their conversations remain private,
their business information cannot leak,
they control their own data.

Core Philosophy
The AI exists to serve customers—not to collect unnecessary information.
We only store data that creates business value or is required for platform operation.
Everything else should be discarded.

Privacy Principles
The platform follows these principles:
Collect the minimum necessary data.
Store data only when there is a business reason.
Encrypt sensitive information.
Allow customers to control their own data.
Never expose data across restaurants.
Make deletion simple.
Make access transparent.

Data Classification
Every stored item belongs to one category.
Public Business Data
Examples
Opening Hours

Menu

Promotions

Business Address

FAQs
Lowest sensitivity.

Customer Data
Examples
Name

Phone Number

Email

Reservations

Order History

Preferences
Protected.

Sensitive Customer Data
Examples
Food Allergies

Dietary Restrictions

Communication Preferences
Extra protection required.

Internal Business Data
Examples
Internal Policies

Training Documents

Private SOPs

Business Rules
Visible only to restaurant staff and AI.

System Data
Examples
Logs

Metrics

API Usage

Error Reports

Health Checks
Never exposed to customers.

What We Never Store
The platform should never permanently store:
Passwords
Credit Card Numbers
CVV Codes
Authentication Tokens
Developer Prompts
Internal AI System Messages
Hidden Prompt Instructions
Private API Keys
Employee Passwords
Session Cookies

Data Ownership
Restaurant Data
↓
Owned by Restaurant
Customer Data
↓
Owned by Customer
Platform Analytics
↓
Owned by Platform
The platform never claims ownership of restaurant knowledge.

Customer Rights
Customers may request:
View stored information
Correct information
Delete information
Export information
Disable personalization
Disable marketing communications
These requests should be processed automatically where possible.

Restaurant Rights
Restaurant administrators can:
View uploaded documents
Delete uploaded documents
Delete customer records
Export business data
Disable AI features
Permanently remove their workspace

Data Encryption
All sensitive information is encrypted.
In Transit
Use
TLS 1.3
All communication between:
Browser
↓
Backend
↓
AI Services
↓
Databases
must be encrypted.

At Rest
Use
AES-256
for:
Customer Database
Vector Database
Object Storage
Backups

Authentication
All platform users authenticate using:
Recommended
Auth0

or

Clerk

or

AWS Cognito
Never build custom authentication.

Authorization
Role-Based Access Control (RBAC)
Roles
Platform Admin

Restaurant Owner

Restaurant Manager

Staff

Customer
Every API validates permissions.

Multi-Tenant Isolation
Every restaurant operates in its own isolated tenant.
Restaurant A
↓
Cannot access
Restaurant B
Customer records
Restaurant B
Vectors
Restaurant B
Reservations
Restaurant B
Analytics
Isolation is mandatory at every layer.

Conversation Retention
Default
Conversation History
↓
90 days
Restaurant configurable.
Old conversations may be archived or permanently deleted.

Customer Memory Retention
Customer profile remains until:
Customer requests deletion
Restaurant deletes customer
Legal retention period expires
Account permanently removed

Operational Memory Retention
Operational state
Examples
Table availability
Kitchen queue
Driver locations
These are temporary.
They disappear automatically once no longer needed.

Vector Retention
When restaurant uploads a new document
Old vectors
↓
Deleted
↓
New vectors indexed
No stale knowledge should remain searchable.

Backup Policy
Daily encrypted backups
↓
Cloud Storage
↓
Automatic restore testing
Backups must also follow deletion policies.

Logging Policy
Logs should never contain:
Passwords
Tokens
Customer payment data
Private prompts
Full personal information
Use masked logging whenever possible.
Example
Instead of
John Smith

03123456789
Store
Customer #1839

0312******

AI Prompt Privacy
The AI receives only information required for the current request.
Never include:
Entire customer database
Entire restaurant documentation
Entire conversation history
Only relevant context.

Third-Party AI Providers
When using:
Gemini
OpenAI
Claude
Only the constructed prompt is sent.
No direct database access is ever granted.
The LLM never connects directly to restaurant systems.

Compliance Goals
Architecture should be designed to support:
GDPR
CCPA
Regional privacy regulations
Restaurant-specific legal requirements
Even if not legally required initially, the architecture should already support compliance.

Incident Response
If a data breach occurs:
Immediately isolate affected systems.
Invalidate active sessions if necessary.
Notify affected restaurants.
Notify customers where legally required.
Begin forensic investigation.
Document the incident.

Monitoring
Track
Unauthorized access attempts
Failed logins
Permission violations
Suspicious API usage
Data deletion requests
Export requests
Encryption status
Tenant isolation checks

Future Enhancements
Customer data dashboard
Automatic privacy reports
AI privacy auditing
Data lineage visualization
Automatic retention cleanup
Consent management
Regional storage policies
Zero-knowledge encryption for selected data

Design Principles
Privacy first.
Collect the minimum.
Encrypt everything sensitive.
Separate every tenant.
Give users control over their data.
Delete data when no longer needed.
Never expose unnecessary context to the AI.
Build compliance into the architecture—not after launch.

Final Principle
Trust is the product.
Customers are not buying an AI receptionist—they are trusting us with their conversations, their business operations, and their customers. Every architectural decision should preserve that trust through security, transparency, and respect for data ownership.

