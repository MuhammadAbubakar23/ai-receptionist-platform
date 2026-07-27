   Now we move to something that most AI startups don't think deeply about but that becomes critical as they scale.
This document answers:
How does the AI know the current state of the business?
The menu (RAG) tells the AI what exists. Operational Memory tells it what is happening right now.

05 Business Operational Memory
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
Business Operational Memory contains the restaurant's live operational state.
Unlike Restaurant Knowledge (RAG), which changes infrequently, Operational Memory changes continuously throughout the day.
This memory allows the AI to answer questions using real-time business information.

Goal
The AI should always make decisions using the latest operational data.
Examples
Customer:
Can I reserve a table at 7 PM?
The AI checks live availability.
Not yesterday's availability.

Customer:
Is Mushroom Pizza available?
The AI checks inventory.
Not the printed menu.

Customer:
How long will delivery take?
The AI checks the live kitchen queue.

Core Philosophy
Operational Memory is not knowledge.
Operational Memory is state.
State changes continuously.
Knowledge changes occasionally.

Difference Between RAG and Operational Memory
Restaurant Knowledge (RAG)
Business Operational Memory
Menu
Current Inventory
Business Policies
Available Tables
Opening Hours
Kitchen Queue
FAQs
Driver Availability
Promotions
Restaurant Load
Parking Information
Current Wait Time


Operational Data Sources
Operational Memory is populated from business systems.
Examples
Reservation System

↓

POS System

↓

Kitchen Display System

↓

Inventory System

↓

Payment System

↓

CRM

↓

Delivery Platform

↓

Calendar
The AI never edits these systems directly.
It reads their state.

What We Store
Reservation State
Examples
Available Tables

Occupied Tables

Reserved Tables

Walk-in Queue

Upcoming Reservations

Table Capacity

Kitchen State
Examples
Current Orders

Average Preparation Time

Kitchen Load

Delayed Orders

Busy Status

Inventory
Examples
Available Ingredients

Out of Stock Items

Limited Quantity Items

Daily Specials

Temporarily Disabled Menu Items

Delivery
Examples
Delivery Radius

Available Drivers

Estimated Delivery Time

Current Delivery Load

Staff Availability
Examples
Open Cashiers

Available Managers

Private Dining Staff

Event Staff

Business Status
Examples
Restaurant Open

Restaurant Closed

Holiday Mode

Maintenance Mode

Emergency Closure

Data Freshness
Operational Memory should always reflect current reality.
Target refresh rates:
Data
Refresh
Table Availability
Instant
Orders
Instant
Kitchen Queue
Every few seconds
Inventory
Real-time
Promotions
Immediate
Opening Status
Immediate


Source of Truth
Operational Memory never becomes the authoritative source.
Example
Reservation Database
↓
AI reads
↓
AI responds
↓
Reservation Database remains the owner.

Retrieval Pipeline
Customer Question
↓
Intent Detection
↓
Determine Required Operational Data
↓
Call Appropriate Service
↓
Retrieve Live State
↓
Inject Into Prompt
↓
Gemini Generates Response

Examples
Reservation
Customer
Do you have a table for six at 8 PM?
AI retrieves
Current Table Availability

↓

Table 14

Seats 6

Available
Response
Yes, we have a table available at 8 PM for six guests.

Inventory
Customer
Can I order Beef Steak?
Inventory Service
↓
Beef Steak

Out of Stock
Response
I'm sorry, Beef Steak is currently unavailable.

Delivery
Customer
How long will delivery take?
Delivery Service
↓
Estimated Delivery

34 Minutes
Response
Current estimated delivery time is approximately 35 minutes.

Caching Strategy
Some operational data changes rapidly.
Some changes slowly.
Recommended caching:
Data
Cache
Opening Hours
30 minutes
Promotions
5 minutes
Inventory
30 seconds
Table Availability
No cache
Kitchen Queue
10 seconds

This reduces unnecessary API traffic while keeping responses accurate.

AI Rules
The AI must never assume operational information.
Wrong
We probably have tables.
Correct
↓
Query Reservation Service.
Wrong
Kitchen is probably busy.
Correct
↓
Query Kitchen Queue.

Failure Handling
If an operational service is unavailable:
Example
Inventory API offline.
The AI responds:
I'm unable to verify inventory at the moment. Let me connect you with the restaurant.
Never invent.

Security
The AI receives only information necessary for answering the current question.
Example
Customer asks:
Do you have burgers?
The AI receives
Burger Inventory
It does not receive
Payroll
Employee salaries
Customer analytics
Internal reports

Performance Goals
Reservation lookup
Under 50 ms
Inventory lookup
Under 50 ms
Kitchen lookup
Under 100 ms
Delivery lookup
Under 100 ms
Entire operational retrieval
Under 150 ms

Future Enhancements
Operational Memory may later include:
Weather awareness
Traffic conditions
Event calendars
Dynamic pricing
Kitchen AI forecasting
Staff recommendation engine
Predictive inventory alerts
Restaurant occupancy prediction

Design Principles
Live state always comes from business systems.
Never duplicate operational data.
Query only what is required.
Never guess current status.
Keep latency extremely low.
Cache only when safe.
Preserve single source of truth.
Degrade gracefully when systems fail.

Final Principle
Restaurant Knowledge tells the AI what the restaurant is. Business Operational Memory tells the AI what the restaurant is doing right now.

