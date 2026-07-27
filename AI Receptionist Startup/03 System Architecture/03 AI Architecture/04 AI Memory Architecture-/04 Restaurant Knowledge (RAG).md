    04 Restaurant Knowledge (RAG)
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
Restaurant Knowledge (RAG) allows every restaurant to provide its own business knowledge to the AI without retraining the model.
Instead of relying on Gemini's general knowledge, the AI retrieves relevant restaurant information and uses it as context before generating an answer.
This ensures that responses are accurate, current, and business-specific.

Goal
The AI should answer questions exactly as if an experienced restaurant employee were answering them.
Examples:
Customer:
Do you have outdoor seating?
AI retrieves:
Outdoor Seating Policy
↓
Replies accurately.

Customer:
Is your BBQ Burger halal?
AI retrieves:
Menu Item
↓
Ingredients
↓
Halal Certification
↓
Responds confidently.

Core Philosophy
The LLM is not the source of truth.
The restaurant's knowledge base is the source of truth.
The LLM's responsibility is only to:
understand the question
retrieve relevant information
generate a natural answer
Never invent restaurant information.

What Goes Into RAG
Every restaurant owns its own knowledge base.
Examples include:
Menu
Menu Items

Descriptions

Ingredients

Prices

Categories

Photos

Calories

Spice Level

Available Sizes

Business Information
Opening Hours

Holiday Hours

Branches

Parking

Delivery Areas

Wi-Fi

Accessibility

Dress Code

Policies
Reservation Policy

Cancellation Policy

Refund Policy

Late Arrival Policy

Pet Policy

Birthday Policy

Promotions
Current Discounts

Combo Deals

Seasonal Menus

Happy Hour

Coupons

Loyalty Rewards

Frequently Asked Questions
Do you have vegan food?

Do you accept cash?

Do you deliver?

Can I bring children?

Can I book private events?

Restaurant Documents
Examples
PDF Menus

Training Documents

Wine Lists

Food Safety Documents

Internal Business Rules

Event Brochures

What Does NOT Belong in RAG
Customer Profiles
Orders
Reservations
Inventory
Live Kitchen Status
Payment Information
Authentication Data
Analytics
These belong to operational databases.

Knowledge Sources
The platform should support multiple input methods.
Examples
Dashboard Forms

CSV Upload

PDF Upload

Word Documents

Website Import

Google Drive

Dropbox

API Import

POS Integration
Future:
Restaurant website auto-sync.

Knowledge Ingestion Pipeline
Every uploaded document passes through the same pipeline.
Upload

↓

Extract Text

↓

Clean Data

↓

Split into Chunks

↓

Generate Embeddings

↓

Store in Vector Database

↓

Ready for Retrieval
No document is directly sent to the LLM.

Chunking Strategy
Large documents are divided into smaller semantic chunks.
Example
Restaurant Menu PDF
↓
Instead of one huge document:
Chunk 1

Starters

--------

Chunk 2

Burgers

--------

Chunk 3

Pizza

--------

Chunk 4

Desserts
Smaller chunks improve retrieval accuracy.

Chunk Size
Target:
400–800 tokens
Overlap:
50–100 tokens
Benefits
better semantic search
fewer hallucinations
lower prompt cost
more relevant context

Embeddings
Every chunk is converted into an embedding vector.
Example
Chunk

↓

Embedding Model

↓

1536-dimensional Vector

↓

Stored in Vector Database
The LLM never searches raw text.
It searches vectors.

Metadata
Every chunk stores metadata.
Example
Restaurant ID

Branch ID

Category

Source Document

Language

Last Updated

Version

Visibility

Tags
Metadata improves retrieval quality.

Vector Database
Recommended options
Production
Qdrant

or

Pinecone

or

Weaviate
Development
FAISS
Vector DB stores only embeddings and metadata.
Original documents remain in object storage.

Retrieval Pipeline
When a customer asks a question
Customer Question

↓

Embedding Model

↓

Query Vector

↓

Vector Search

↓

Top Relevant Chunks

↓

Prompt Construction

↓

Gemini

↓

Final Response

Hybrid Search
Vector search alone is not enough.
The platform should support Hybrid Search.
Semantic Search

+

Keyword Search

+

Metadata Filtering

↓

Combined Ranking
This improves accuracy.
Example
Customer asks
BBQ Burger
Keyword search helps.
Customer asks
spicy burger
Semantic search helps.
Use both.

Metadata Filtering
Before vector search, filter by:
Restaurant
↓
Branch
↓
Language
↓
Document Type
↓
Category
Only then search vectors.
This avoids retrieving unrelated information.

Retrieval Limits
Never send dozens of chunks.
Target:
Top 3–5 chunks
Maximum context:
Approximately 2,000–3,000 tokens
This keeps responses fast and inexpensive.

Prompt Construction
Example
System Prompt

+

Restaurant Rules

+

Retrieved Chunks

+

Customer Question
The retrieved knowledge is injected immediately before the customer question.

Hallucination Prevention
If retrieval confidence is low
↓
AI should answer
I couldn't find information about that in the restaurant's knowledge base.
Never guess.
Never fabricate.

Knowledge Updates
Whenever the restaurant updates information
Document Updated

↓

Old Embeddings Removed

↓

New Embeddings Generated

↓

Vector Database Updated
No model retraining required.

Multi-Language Support
Knowledge may exist in multiple languages.
Example
English Menu
Arabic Menu
French Menu
Embeddings generated separately.
Retrieval uses customer language preference.

Performance Goals
Knowledge Retrieval
Under 100 ms
Embedding Query
Under 30 ms
Vector Search
Under 50 ms
Prompt Construction
Under 20 ms
Total RAG latency
Under 200 ms

Security
Every vector belongs to one restaurant.
Restaurant A
↓
Cannot retrieve Restaurant B vectors.
This isolation is enforced by metadata filtering before retrieval.

Future Enhancements
Automatic website crawling
Scheduled document synchronization
POS synchronization
Image understanding for menus
Video transcription
Voice training documents
AI-generated FAQ suggestions
Knowledge quality scoring
Duplicate chunk detection
Automatic outdated content detection

Design Principles
Restaurant knowledge is the source of truth.
Never answer without retrieval when business-specific knowledge is required.
Retrieve only relevant chunks.
Keep chunks small and meaningful.
Combine semantic and keyword search.
Filter before searching.
Never expose another restaurant's data.
Support instant updates without retraining.
Optimize for low latency and low token usage.

Final Principle
The AI should never "know" the restaurant. It should retrieve the restaurant's knowledge at the moment it needs it.
This architecture allows every restaurant to maintain accurate, up-to-date information while keeping the system scalable, secure, and cost-efficient—even when serving thousands of restaurants simultaneously.

