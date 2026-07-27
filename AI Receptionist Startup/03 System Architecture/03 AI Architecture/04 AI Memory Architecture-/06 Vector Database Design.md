This is one of the most technical documents in the entire architecture. If designed correctly, we can scale from 1 restaurant to 100,000 restaurants without redesigning the system.
Many startups treat vector databases as "just store embeddings." We won't. We'll design it like we'd design PostgreSQL or any other production database.

06 Vector Database Design
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
The Vector Database stores semantic representations (embeddings) of restaurant knowledge, enabling the AI to retrieve the most relevant information in milliseconds.
It is the foundation of the Retrieval-Augmented Generation (RAG) system.

Goal
The vector database should provide:
Fast retrieval
High accuracy
Low latency
Strong isolation between restaurants
Horizontal scalability
Easy updates
Low operational cost

Core Philosophy
The Vector Database is not a document storage system.
It stores:
Embeddings
Metadata
References
Original documents remain stored elsewhere (Object Storage / Database).

What Is Stored
Each record contains:
Embedding Vector

Metadata

Reference ID
Not:
PDFs
Images
Entire documents

High-Level Architecture
Restaurant Upload

↓

Document Processing

↓

Chunking

↓

Embedding Generation

↓

Vector Database

↓

Retriever

↓

LLM

Recommended Database
Development
FAISS
Reason:
Free
Local
Fast
Perfect for development

Production
Recommended priority


Qdrant
Reasons
Open source
Excellent filtering
High performance
Easy self-hosting
REST API
gRPC
Horizontal scaling
Production ready

Alternative
Pinecone
Advantages
Fully managed
Disadvantages
Cost grows quickly

Alternative
Weaviate
Very powerful
More complex

Decision
Our production architecture will use
Qdrant

Collections
Instead of one giant collection, we organize intelligently.
Preferred design
restaurant_knowledge
Single collection
Restaurant separation achieved using metadata filters.

Why not one collection per restaurant?
Because:
100 restaurants
↓
100 collections
10,000 restaurants
↓
10,000 collections
Administration becomes difficult.
One scalable collection is better.

Vector Structure
Each vector represents one chunk.
Example
Chunk

↓

Embedding

↓

1536 dimensions
Metadata
↓
Reference

Metadata Schema
Every vector stores metadata.
Example
restaurant_id

branch_id

document_type

category

language

document_id

chunk_number

version

updated_at

tags

Example Record
{
  "id": "vec_23891",
  "vector": [...1536 numbers...],
  "payload": {
    "restaurant_id": "R102",
    "branch_id": "B03",
    "category": "menu",
    "language": "en",
    "document_type": "menu_pdf",
    "chunk_number": 14,
    "version": 5,
    "updated_at": "2026-07-24"
  }
}

Indexing Strategy
Use HNSW
(Hierarchical Navigable Small World)
Reason
Excellent balance between
Speed
Memory
Accuracy
Industry standard.

Distance Metric
Use
Cosine Similarity
Reason
Modern embedding models are optimized for cosine similarity.

Chunk IDs
Every chunk receives a unique ID.
Example
restaurant_id

+

document_id

+

chunk_number
Result
R102_MENU12_004
Makes updates easy.

Document Updates
Restaurant uploads a new menu.
System
↓
Delete previous vectors
↓
Generate new embeddings
↓
Insert new vectors
↓
Done
Never leave old chunks.

Versioning
Every document has
Version 1

Version 2

Version 3
Only latest version is searchable.
Older versions may be archived if needed.

Metadata Filtering
Before vector search
Always filter
Restaurant

↓

Branch

↓

Language

↓

Document Type
Only then perform semantic search.
This prevents cross-restaurant retrieval.

Search Pipeline
Customer Question
↓
Embedding
↓
Metadata Filter
↓
ANN Search
↓
Top K Results
↓
Re-ranking
↓
Prompt
↓
Gemini

Top K
Recommended
Top 5
Maximum
Top 8
Avoid retrieving 20+ chunks.
More context
≠
Better context.

Hybrid Retrieval
Use both
Semantic Search


Keyword Search
Reasons
Customer asks
BBQ Burger
Keyword works well.
Customer asks
spicy grilled meat sandwich
Semantic works well.
Combine both.

Re-ranking
After retrieval
Top 10
↓
AI Re-ranker
↓
Best 4
↓
Prompt
Improves answer quality significantly.

Duplicate Detection
If multiple chunks are nearly identical
Keep only one.
Reduces
token usage
prompt size
cost

Embedding Model
Default
Gemini Embeddings
Future
Support
OpenAI
Voyage
Cohere
Embedding provider should be configurable.

Multi-Language Design
Different languages generate different embeddings.
English Menu
↓
English vectors
Arabic Menu
↓
Arabic vectors
Retrieval automatically uses customer language.

Object Storage
Original files
Never stored inside vector DB.
Instead
Cloud Storage

↓

Document ID

↓

Vector references
Benefits
Smaller vector database.

Scalability
Designed target
100,000 Restaurants

↓

Millions of Documents

↓

Hundreds of Millions of Chunks
Architecture remains unchanged.

Backup Strategy
Daily snapshot
↓
Cloud Backup
↓
Automatic Recovery
Never rely solely on vector DB persistence.

Monitoring
Monitor
Search latency
Embedding latency
Collection size
Memory usage
Duplicate ratio
Average retrieval score
Failed searches

Security
Restaurant A
Cannot search
Restaurant B vectors.
Enforced using metadata filters.
Never optional.

Cost Optimization
Only regenerate embeddings when
Content changes.
Never regenerate every day.

Performance Targets
Vector Search
< 40 ms
Metadata Filtering
< 10 ms
Re-ranking
< 40 ms
Total Retrieval
< 100 ms

Future Enhancements
Semantic caching
Dynamic chunk sizing
Automatic chunk quality analysis
Knowledge graph integration
Cross-document reasoning
AI-generated metadata
Embedding compression
Multi-modal vectors
Image embeddings
Video embeddings

Design Principles
One scalable collection.
Metadata-first architecture.
Original documents stored separately.
Cosine similarity.
HNSW indexing.
Hybrid retrieval.
Intelligent re-ranking.
Strong tenant isolation.
Easy document replacement.
Built for hundreds of millions of vectors.

Final Principle
The Vector Database should behave like an intelligent librarian, not a file cabinet.
It doesn't store books—it remembers where the most relevant knowledge is and retrieves it instantly, securely, and efficiently.

