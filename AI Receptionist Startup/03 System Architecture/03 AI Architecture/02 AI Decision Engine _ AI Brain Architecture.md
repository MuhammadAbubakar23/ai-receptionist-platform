   02 AI Decision Engine
(System Architecture/02 AI Decision Engine)

AI Decision Engine
Version 1.0
Owner: CEO (Abubakar)
Status: Core Architecture

Purpose
The AI Decision Engine is the brain of the platform.
Its responsibility is not simply answering questions.
Its job is to understand
what the customer wants
what information is required
what company policies exist
what tools must be called
what actions must be taken
when humans should be involved
Everything else in the platform exists only to support this engine.

Philosophy
The AI should behave like the world's best receptionist.
Not like ChatGPT.
Not like a chatbot.
Like an employee.
That means it should
understand context
remember conversation
make decisions
ask follow-up questions
call tools
complete work
never hallucinate business information

Golden Rule
The AI NEVER invents business information.
Every answer must come from one of these sources:
Restaurant Knowledge Base
Restaurant Settings
Menu Database
Availability Database
Reservation System
Human escalation
If information doesn't exist,
the AI politely says
"Let me connect you with the restaurant."
instead of making something up.

AI Responsibilities
The AI has exactly six jobs.
1. Understand Intent
Example
Customer:
I need a table tonight.
Intent
Reserve Table

Customer
What pizzas do you have?
Intent
Menu Inquiry

Customer
I ordered yesterday.
Intent
Order Lookup

Customer
Speak with manager.
Intent
Human Escalation

2. Collect Missing Information
The AI should never guess.
Instead it asks questions.
Example
Customer
"I want a reservation."
Missing:
Date
Time
Guests
Phone Number
Name
The AI collects them one by one.

3. Call Business Tools
After enough information exists
the AI calls a tool.
Example
check_availability()

book_table()

place_order()

lookup_order()

cancel_booking()

send_sms()

send_email()

handoff_to_human()
The LLM decides
WHEN
and
WHICH
tool to call.

4. Explain Results Naturally
Tool returns
Available
7:30 PM
The AI says
"Perfect! I have a table available at 7:30 PM."
Not
availability = true

5. Handle Exceptions
Examples
Restaurant Closed
Kitchen Busy
Holiday
No Tables
Item Sold Out
Delivery Area Not Supported
Instead of crashing
AI explains politely.

6. Escalate
Some conversations require humans.
Examples
Customer Angry
Refund
Food Poisoning
Legal Issue
VIP Complaint
Large Catering
Payment Dispute
The AI immediately hands over.

AI Workflow
Customer speaks
↓
Speech converted to text
↓
Intent Detection
↓
Conversation Memory Loaded
↓
Business Context Loaded
↓
Relevant Knowledge Retrieved (RAG)
↓
LLM Reasoning
↓
Tool Decision
↓
Tool Execution
↓
LLM Generates Natural Reply
↓
Speech Generated
↓
Customer hears response

AI Context Sources
The model receives multiple sources.
Conversation Memory
Everything customer already said.

Restaurant Profile
Name
Opening Hours
Location
Phone
Policies
Parking
Dress Code
Delivery Radius
Holiday Schedule

Menu
Categories
Prices
Ingredients
Photos
Availability
Popular Items
Upsells

Customer Profile
Returning Customer
Previous Orders
Preferences
Allergies
Birthday
Reward Points
VIP Status

Live Business Data
Reservations
Orders
Kitchen Load
Inventory
Current Wait Time
Open Tables

Knowledge Base (RAG)
FAQ
Policies
Delivery Rules
Refund Policy
Parking
Private Events
Birthday Packages

Memory Layers
The AI has three kinds of memory.
Short Memory
Current conversation.
Forgotten after session ends.

Customer Memory
Saved permanently.
Example
Favorite Pizza
Usually orders Fridays
Gluten allergy
Prefers SMS

Business Memory
Restaurant information.
Shared across every customer.

Decision Priority
Whenever AI answers,
it follows this priority.
Tool Result (Highest Priority)
↓
Restaurant Database
↓
Restaurant Knowledge Base
↓
Customer Memory
↓
LLM General Knowledge
General knowledge is only used for generic questions.
Example
"What is mozzarella cheese?"
NOT
"Do you have mozzarella?"
That must come from business data.

Hallucination Prevention
The AI must never invent
Prices
Opening Hours
Discounts
Availability
Reservations
Delivery Areas
Inventory
Order Status
Payment Status
If unknown
Ask
Search
Escalate
Never Guess

AI Personality
Professional
Friendly
Short
Confident
Never robotic
Never overly excited
Never uses unnecessary emojis
Never argues
Always solution-oriented

Example
Customer
I want to reserve tomorrow.
AI
Which restaurant?
↓
Restaurant identified
↓
Loads restaurant context
↓
Asks
"What time would you like?"
↓
Customer
7 PM
↓
Asks
"For how many guests?"
↓
Customer
4
↓
Calls
check_availability()
↓
Available
↓
Calls
create_reservation()
↓
Returns
Reservation ID
↓
AI
"Perfect! Your table for four guests has been booked for tomorrow at 7 PM."

Design Principles
AI reasons before acting.
AI never guesses.
AI always prefers live data over memory.
Every action is traceable.
Every tool call is logged.
Every important decision can be audited.
Human override is always possible.
The AI is an employee, not just a conversational model.

This document defines the behavior of the platform's "brain." Every future feature—voice calls, web chat, WhatsApp, reservations, orders, CRM, marketing, analytics—should plug into this same decision engine rather than implementing separate logic.

