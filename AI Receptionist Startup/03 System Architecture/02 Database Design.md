 Database Design
Purpose
This document defines the database architecture for the AI Receptionist platform.
The database must support:
Multi-tenant SaaS
High performance
Fast searches
Millions of customers
Hundreds of thousands of restaurants
Future AI features
Analytics
Billing
Primary database:
PostgreSQL

Database Design Principles
UUID Primary Keys
Foreign Key Constraints
Proper Indexing
Soft Deletes
Audit Timestamps
Multi-Tenant Architecture
ACID Transactions
Row-level Ownership
Every table contains:
id
created_at
updated_at
Some tables also include:
deleted_at

Core Tables
Users
Stores restaurant owner accounts.
Columns
id (UUID)
clerk_user_id
full_name
email
phone
created_at
updated_at
Indexes
email
clerk_user_id

Restaurants
Each customer owns one or more restaurants.
Columns
id
owner_id
name
slug
phone
email
website
timezone
currency
address
logo
active
subscription_plan
created_at
updated_at
Indexes
owner_id
slug
active

Employees
Future feature.
Columns
id
restaurant_id
name
email
role
permissions
active
Indexes
restaurant_id

Customers
Stores end customers.
Columns
id
restaurant_id
name
phone
email
notes
total_orders
lifetime_value
last_visit
Indexes
restaurant_id
phone
email

Menu Categories
Examples
Pizza
Drinks
Burgers
Desserts
Columns
id
restaurant_id
name
display_order
Indexes
restaurant_id

Menu Items
Columns
id
restaurant_id
category_id
name
description
price
available
image
preparation_time
display_order
Indexes
restaurant_id
category_id
available

Orders
Columns
id
restaurant_id
customer_id
order_number
status
subtotal
tax
total
payment_status
order_type
created_at
Indexes
restaurant_id
customer_id
status
created_at

Order Items
Columns
id
order_id
menu_item_id
quantity
price
notes
Indexes
order_id

Reservations
Columns
id
restaurant_id
customer_id
reservation_date
guest_count
status
notes
Indexes
restaurant_id
reservation_date
status

Conversations
Stores every AI conversation.
Columns
id
restaurant_id
customer_id
channel
started_at
ended_at
outcome
Indexes
restaurant_id
customer_id

Messages
Stores every message.
Columns
id
conversation_id
sender
message
tokens
created_at
Indexes
conversation_id
created_at

Knowledge Base
Restaurant-specific AI knowledge.
Columns
id
restaurant_id
title
content
source
active
Indexes
restaurant_id
active

Embedding Metadata
Stores references to vector documents.
Columns
id
restaurant_id
knowledge_id
vector_id
Indexes
restaurant_id
knowledge_id
The vectors themselves live in the vector database (FAISS initially).

Billing
Columns
id
restaurant_id
stripe_customer_id
stripe_subscription_id
plan
status
renewal_date
Indexes
restaurant_id

API Keys
Future integrations.
Columns
id
restaurant_id
provider
encrypted_key
active
Indexes
restaurant_id

Audit Logs
Tracks sensitive actions.
Columns
id
restaurant_id
user_id
action
entity
entity_id
created_at
Indexes
restaurant_id
created_at

Relationships
Users
↓
Restaurants
↓
Customers
↓
Orders
↓
Order Items
Restaurants
↓
Menu Categories
↓
Menu Items
Restaurants
↓
Reservations
Restaurants
↓
Knowledge Base
↓
Vector Metadata
Restaurants
↓
Conversations
↓
Messages

Multi-Tenant Strategy
Every business table contains:
restaurant_id
No query should ever access restaurant data without filtering by restaurant_id.
This is the primary tenant isolation mechanism.

Index Strategy
Every foreign key should be indexed.
Frequently searched columns should be indexed.
Examples
restaurant_id
customer_id
reservation_date
status
created_at
email
phone
slug
Avoid indexing every column because excessive indexes slow writes.

UUID Strategy
Primary keys use UUIDs instead of auto-increment integers.
Benefits
Better security
Easier distributed systems
Safer public APIs
Easier data migration

Soft Deletes
Important business tables support soft deletes.
Instead of removing records:
deleted_at
is populated.
Benefits
Data recovery
Auditing
Analytics
Compliance

Transactions
The following operations must always execute inside database transactions:
Order creation
Reservation booking
Subscription updates
Payment updates
This prevents partial writes and inconsistent data.

Future Tables
Reserved for future expansion:
Coupons
Loyalty Points
Inventory
Suppliers
Kitchen Display System
Waitlist
Reviews
Delivery Drivers
Voice Call Logs
AI Prompt Versions
AI Analytics
Webhooks
Integrations
Feature Flags

Database Goals
The database should:
Support 100,000+ restaurants
Support millions of customers
Support millions of orders
Maintain ACID guarantees
Be horizontally scalable at the application layer
Require minimal schema changes as new features are introduced
The database is designed to remain maintainable, performant, and extensible for years of product growth.

