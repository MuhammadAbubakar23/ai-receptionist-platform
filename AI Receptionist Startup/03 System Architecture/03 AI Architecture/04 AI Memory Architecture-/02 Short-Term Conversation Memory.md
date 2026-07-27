   02 Short-Term Conversation Memory
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
Short-Term Conversation Memory enables the AI to understand the current conversation naturally without asking the customer to repeat information.
This memory exists only while a conversation is active.
It allows the AI to remember context, references, corrections, and decisions made during the current interaction.

Goal
The AI should behave like a skilled receptionist who remembers everything discussed during the current call or chat, but does not permanently store temporary details unless appropriate.
Example:
Customer:
I'd like to reserve a table.
AI:
Certainly. For which day?
Customer:
Tomorrow.
AI remembers:
Reservation is being created.
Date = Tomorrow.
Customer:
Actually make it Friday.
The AI understands that "it" refers to the reservation.

Memory Lifetime
Conversation Memory begins when:
Customer starts a website chat
Customer starts a voice call
Customer resumes an active session
Conversation Memory ends when:
Customer leaves the chat
Voice call ends
Session expires due to inactivity
Conversation is archived
Typical lifetime:
15–30 minutes after inactivity (configurable)

What Is Stored
Conversation Memory contains only information relevant to the active interaction.
Examples:
Conversation Context
Current intent
Current topic
Active task
Current workflow step
Example:
Intent:
Book Reservation

Temporary Variables
Examples:
Reservation Date

Reservation Time

Number of Guests

Delivery Address

Selected Menu Items

Coupon Code

Language

Current Restaurant Branch

AI Decisions
The AI also remembers decisions it has already made.
Example:
Suggested BBQ Pizza

Customer accepted suggestion

Need to ask drink preference next

Clarifications
Example:
Customer:
The second one.
The AI knows:
"The second one" refers to the second menu item previously presented.

Tool Results
The AI should not repeatedly call external systems for identical information during one conversation.
Example:
Already retrieved:
Available Tables:
7 PM
8 PM
9 PM
No need to call Reservation Service again unless required.

What Should NOT Be Stored
Conversation Memory should never contain:
Passwords
Credit card numbers
Authentication tokens
Internal prompts
Developer notes
Private business secrets
Permanent customer profile information
These belong elsewhere or should never be retained.

Memory Structure
Conceptually:
Conversation Session

│

├── Customer

├── Current Intent

├── Conversation History

├── Temporary Variables

├── Tool Results

├── AI Decisions

├── Current Workflow Step

└── Metadata

Conversation History
We do not continuously send the entire conversation to the LLM.
Instead, the system stores every message separately.
Example:
User Message 1

Assistant Message 1

User Message 2

Assistant Message 2
When generating a response, the system builds only the necessary context.
Benefits:
Lower token usage
Faster responses
Better scalability
Lower cost

Context Window Management
LLMs have context limits.
Instead of sending hundreds of previous messages, the platform uses a rolling context strategy.
Recent messages remain immediately available.
Older messages are summarized when needed.
Example:
Instead of sending:
100 previous messages
The AI receives:
Summary:

Customer has been discussing a birthday reservation for Friday evening.

Recent Messages:

Last 8 exchanges
This greatly reduces cost while preserving continuity.

Memory Updates
Conversation Memory is updated after every user message.
Workflow:
User Message

↓

Update Conversation State

↓

Update Temporary Variables

↓

Update Active Intent

↓

Call Tools (if needed)

↓

Generate Response

↓

Save Assistant Response

Current Intent Tracking
At any moment the AI maintains one primary intent.
Examples:
Book Reservation

Modify Reservation

Cancel Reservation

Order Food

Ask About Menu

Complaint

General Inquiry
This guides tool selection and follow-up questions.

Temporary Variables
Examples:
reservation_date

reservation_time

guest_count

table_type

delivery_address

coupon_code

selected_items

phone_number
Variables can be:
created
updated
removed
during the conversation.

Workflow State
The AI also remembers where it is in a business process.
Example:
Reservation Workflow

✔ Date

✔ Time

✔ Guests

⬜ Phone Number

⬜ Confirmation
This prevents asking duplicate questions.

Tool Cache
Tool responses may be cached during the conversation.
Example:
Reservation API:
Available:

6 PM

7 PM

8 PM
Subsequent questions reuse the cached result unless it becomes stale.
Benefits:
Fewer API calls
Faster responses
Lower infrastructure cost

Conversation Isolation
Every active conversation has its own isolated memory.
Example:
Customer A:
Friday Reservation
Customer B:
Delivery Order
Neither conversation can access the other's memory.
This isolation is mandatory for correctness and privacy.

Failure Recovery
If an AI response fails:
Conversation state remains stored.
After retry:
The AI continues from the same point.
The customer never needs to repeat information.

Performance Goals
Target:
Memory lookup: under 10 ms
Conversation state update: under 20 ms
Cached tool lookup: under 5 ms
Conversation memory should never become a bottleneck.

Future Improvements
Planned enhancements:
Voice interruption handling
Multi-language context switching
Emotion tracking (optional)
Multi-agent shared conversation state
Cross-device session continuity
Smart conversation summarization

Design Principles
Keep only active conversation data
Never duplicate permanent customer records
Minimize LLM context size
Cache expensive tool results
Track workflow progress explicitly
Recover gracefully from failures
Isolate conversations completely
Optimize for low latency

Final Principle
Conversation Memory exists to help the AI understand the present—not to remember forever.
It provides continuity during an interaction while remaining lightweight, fast, secure, and disposable once the session ends.

