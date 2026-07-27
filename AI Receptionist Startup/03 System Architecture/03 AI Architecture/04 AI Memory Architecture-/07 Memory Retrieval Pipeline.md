This document describes what happens every single time a customer sends a message. It's effectively the AI's "thinking pipeline." If someone asked me for the heart of the platform, I'd point to this document.

07 Memory Retrieval Pipeline
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
The Memory Retrieval Pipeline determines what information the AI should retrieve before generating every response.
Instead of sending everything to the LLM, the platform intelligently gathers only the information needed for the current request.
This reduces cost, improves speed, and significantly increases answer quality.

Goal
For every customer message, the AI should retrieve:
the right conversation context
the right customer memory
the right restaurant knowledge
the right live operational data
…and nothing else.

Core Philosophy
The LLM should never search for information.
The platform retrieves information first.
The LLM reasons afterward.

High-Level Flow
Customer Message

↓

Intent Detection

↓

Determine Required Memories

↓

Retrieve Data

↓

Build Context

↓

Generate Response

↓

Save Conversation


Step 1 — Receive Customer Message
Example
Customer
I'd like to reserve a table for tomorrow.
The platform immediately starts the retrieval pipeline.

Step 2 — Conversation Analysis
The AI first determines:
Intent

Entities

Urgency

Conversation State

Example
Intent
Book Reservation

Entities
Tomorrow


Step 3 — Decide Which Memories Are Needed
Not every memory is required.
Decision Matrix
Customer Request
Required Memory
Reservation
Conversation + Customer + Operational
Menu Question
Conversation + RAG
Opening Hours
RAG
Previous Order
Customer Memory
Delivery Status
Operational
FAQ
RAG
Complaint
Conversation + Customer

Only necessary memories are loaded.

Memory Sources
The AI may retrieve from four different systems.
Conversation Memory

+

Long-Term Customer Memory

+

Restaurant Knowledge (RAG)

+

Business Operational Memory


Conversation Memory Retrieval
Retrieve
Current conversation
Active variables
Workflow state
Recent messages
Example
Reservation

Tomorrow

2 Guests

Need Time


Customer Memory Retrieval
Retrieve
Name
Preferences
Favorites
Allergies
Recent visits
Only if needed.

Restaurant Knowledge Retrieval
Perform semantic retrieval.
Retrieve
Top 3–5 chunks
Examples
Menu
Policies
Business Hours
FAQs
Promotions

Operational Memory Retrieval
Retrieve live information.
Examples
Available Tables

Kitchen Queue

Inventory

Restaurant Status

Always real-time.

Metadata Filtering
Before RAG search
Filter
Restaurant

↓

Branch

↓

Language

↓

Document Type

Only then perform vector search.

Hybrid Search
Knowledge retrieval uses
Semantic Search


Keyword Search
↓
Merged Results
↓
Re-ranking
↓
Top Results

Re-ranking
Initial retrieval
Top 10
↓
Re-ranking Model
↓
Top 4
↓
Prompt
This improves relevance.

Context Builder
After all retrievals
The platform builds one optimized prompt.
Structure
System Instructions

↓

Conversation Memory

↓

Customer Memory

↓

Restaurant Knowledge

↓

Operational Data

↓

Customer Message

Everything is assembled before calling Gemini.

Context Priorities
Priority Order


System Rules


Conversation Memory


Operational Data


Customer Memory


Restaurant Knowledge


Customer Message
Reason
Current conversation should always outweigh historical information.

Context Size Management
Never exceed model limits.
If context grows
Older conversation
↓
Summarize
↓
Keep latest messages
↓
Continue
The AI always works within a controlled context budget.

Conflict Resolution
Example
Customer Memory
Favorite Table

Window

Operational Memory
Window Tables Full

Operational data wins.
The AI replies
Your preferred window table is currently unavailable.

Missing Information
If required memory cannot be found
The AI should ask.
Example
Customer
Reserve my usual table.
Customer Memory
↓
No favorite table exists.
AI
Which table would you prefer?
Never invent.

Failed Retrieval
Example
Inventory API unavailable.
AI
I'm unable to verify today's inventory at the moment.
Graceful degradation is mandatory.

Retrieval Caching
Repeated retrievals during one conversation should be cached.
Example
Restaurant Hours
Already retrieved
↓
Reuse
Avoid repeated vector searches.

Multi-Turn Retrieval
Every new customer message restarts retrieval.
Conversation
Book Table

↓

Tomorrow

↓

Actually Friday

↓

Make it six people

↓

Window seat

Each message updates memory before retrieval begins again.

Latency Targets
Intent Detection
< 20 ms
Conversation Memory
< 10 ms
Customer Memory
< 20 ms
Operational Retrieval
< 100 ms
Vector Search
< 100 ms
Prompt Builder
< 20 ms
Total Retrieval
Target
< 200 ms

Security
The AI retrieves only information authorized for the current restaurant.
Cross-restaurant retrieval is impossible.
Customer data follows permission rules.
Operational data follows role permissions.

Monitoring
Track
Retrieval latency
Context size
Average retrieved chunks
Cache hit rate
RAG accuracy
Failed retrievals
Hallucination rate
Memory source usage

Future Enhancements
Intelligent memory prioritization
Adaptive retrieval budgets
Predictive pre-fetching
Personalized retrieval ranking
AI-generated conversation summaries
Memory confidence scoring
Cross-modal retrieval (images + text)
Retrieval analytics dashboard

Design Principles
Retrieve before reasoning.
Load only what is necessary.
Keep prompts small.
Prioritize current conversation.
Operational data always overrides historical assumptions.
Never guess when retrieval fails.
Cache aggressively within a session.
Optimize every millisecond.

Final Principle
The Memory Retrieval Pipeline is the AI's attention system.
It decides what the AI should "remember" for this response and what it should ignore. By carefully selecting only the most relevant information from conversation memory, customer memory, restaurant knowledge, and live operational data, the platform produces responses that are faster, cheaper, more accurate, and far less prone to hallucinations.

