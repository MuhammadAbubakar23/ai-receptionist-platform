 Functional Requirements (PRD)
Purpose
This document defines the functional requirements of the AI Receptionist platform.
Each feature described here must have a clear business purpose and measurable value.
This document intentionally focuses on what the system must do rather than how it will be implemented.

Module 1 — Authentication
FR-001
The system shall allow restaurant owners to register using:
Email
Google Sign-In

FR-002
The system shall verify email addresses before allowing dashboard access.

FR-003
Restaurant owners shall be able to securely log in and log out.

FR-004
The system shall support password reset.

FR-005
Restaurant owners shall manage multiple restaurants under one account in future versions.
(MVP supports one restaurant.)

Module 2 — Business Profile
FR-006
Restaurant owners shall configure:
Restaurant Name
Logo
Address
Contact Number
Website
Business Hours
Time Zone

FR-007
Restaurant owners shall configure special opening hours and holidays.

Module 3 — Menu Management
FR-008
Owners shall create menu categories.
Example:
Pizza
Burgers
Drinks
Desserts

FR-009
Each menu item shall support:
Name
Description
Price
Category
Image
Availability
Preparation Time

FR-010
Owners shall temporarily hide unavailable items.

Module 4 — Reservations
FR-011
Customers shall reserve tables through AI.

FR-012
Reservation details shall include:
Customer Name
Phone Number
Email (optional)
Guests
Date
Time
Notes

FR-013
AI shall check availability before confirming.

FR-014
Confirmed reservations shall appear immediately in dashboard.

Module 5 — Food Ordering
FR-015
Customers shall place delivery or pickup orders.

FR-016
AI shall recommend menu items when appropriate.

FR-017
Order details shall include:
Items
Quantity
Total Price
Customer Details
Delivery Address
Pickup/Delivery Selection

FR-018
Orders shall appear in the restaurant dashboard instantly.

Module 6 — AI Conversations
FR-019
AI shall answer restaurant-related questions.
Examples:
Opening hours
Delivery
Menu
Prices
Specials
Parking
Payment Methods

FR-020
AI shall respond using restaurant knowledge.

FR-021
AI shall avoid generating false information.

FR-022
Low-confidence conversations shall be escalated to staff.

Module 7 — Human Handoff
FR-023
Restaurant staff shall join conversations manually.

FR-024
AI shall transfer conversations while preserving full history.

Module 8 — Dashboard
The dashboard shall provide:
Today's Orders
Reservations
AI Conversations
Analytics
Customer List
Notifications

Module 9 — Analytics
Restaurant owners shall view:
Calls Answered
Missed Calls Prevented
Reservations Made
Orders Placed
Revenue Generated
Average Conversation Duration
AI Success Rate

Module 10 — Notifications
The system shall notify restaurant staff about:
New Reservation
New Order
Escalated Conversation
Failed Payment
System Alerts

Module 11 — Knowledge Base
Restaurant owners shall edit business knowledge without programming.
Examples:
Menu
FAQs
Policies
Specials
Delivery Rules
Changes should affect AI responses immediately after processing.

Module 12 — Widget
Restaurants shall receive a website widget.
The widget shall support:
Chat
Voice (future)
Mobile
Desktop
Branding

Module 13 — Admin Panel
Platform administrators shall manage:
Restaurants
Users
Subscriptions
AI Usage
Billing
Support Requests
System Health

Module 14 — Billing
Restaurant owners shall:
Subscribe
Upgrade
Downgrade
Cancel
View invoices
Manage payment methods

MVP Scope
The initial release (MVP) includes:
Restaurant onboarding
Authentication
Business profile
Menu management
AI chat widget
Reservations
Food ordering
Dashboard
Analytics
Billing
Human handoff
Knowledge base
Features intentionally excluded from MVP:
Voice calling
WhatsApp integration
CRM integration
POS integration
Inventory management
Loyalty program
Multi-location support
Multiple languages
Mobile applications
These will be introduced in future releases.

Acceptance Criteria
Every feature is considered complete only when:
Functional requirements are implemented.
Unit tests pass.
Integration tests pass.
Security review passes.
Performance requirements are met.
Documentation is updated.
Product Owner approves the feature.

