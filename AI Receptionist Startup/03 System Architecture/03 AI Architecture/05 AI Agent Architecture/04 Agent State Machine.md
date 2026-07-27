   This document is one of the most important in the entire architecture.
People often confuse the Lifecycle and the State Machine.
They are different.
Lifecycle = the overall journey of an interaction.
State Machine = the AI's current state at any given moment.
Think of the lifecycle as the entire movie, while the state machine is the current frame.

04 Agent State Machine
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
This document defines every possible state the AI Employee can occupy during an interaction.
The state machine guarantees that the AI behaves consistently, avoids invalid actions, and always knows what it should do next.

Goal
At every moment, the AI must answer one question:
"What state am I in right now?"
Every decision depends on the current state.

Core Philosophy
The AI is never "thinking randomly."
It is always inside one clearly defined state.
Each state has:
a purpose
allowed actions
forbidden actions
exit conditions
next possible states

Why State Machines?
Without a state machine:
Customer
↓
AI
↓
Random decisions
↓
Inconsistent behavior
With a state machine:
Customer
↓
Known State
↓
Allowed Actions
↓
Predictable Result

High-Level State Diagram
Idle

↓

Greeting

↓

Understanding

↓

Retrieving

↓

Decision

↓

Executing

↓

Responding

↓

Waiting

↓

Completed

↓

Idle

State 1 — Idle
Purpose
Waiting for customers.
Allowed
Accept new session
Health checks
Background monitoring
Forbidden
Calling tools
Generating responses
Retrieving customer memory
Exit
Customer connects.

State 2 — Greeting
Purpose
Welcome the customer.
Examples
Hello! Welcome to Bella Italia.
Allowed
Greeting
Language detection
Conversation initialization
Forbidden
Making business decisions
Calling reservation tools
Exit
Customer sends request.

State 3 — Understanding
Purpose
Understand what the customer wants.
Tasks
Intent detection
Entity extraction
Urgency analysis
Conversation classification
Examples
Reservation

Order

Complaint

FAQ

Promotion
Forbidden
Generating final answer
Exit
Intent identified.

State 4 — Retrieving
Purpose
Collect information.
Possible retrieval
Conversation Memory
Customer Memory
Restaurant Knowledge
Operational Data
Allowed
Vector search
Database lookup
Operational API calls
Forbidden
Talking to customer
Exit
Context available.

State 5 — Decision
Purpose
Choose the next action.
Possible decisions
Need clarification
Call tool
Answer directly
Escalate
Forbidden
Guessing
Skipping retrieval
Exit
Decision selected.

State 6A — Clarification
Purpose
Collect missing information.
Example
Customer
Reserve a table.
AI
↓
Needs
Date
Time
Guests
↓
Ask customer
Exit
Customer replies.

State 6B — Tool Execution
Purpose
Execute business action.
Examples
Reservation
Order
Menu lookup
Availability check
Only backend tools execute here.
Forbidden
Calling unknown tools
Skipping validation
Exit
Tool completes.

State 6C — Escalation
Purpose
Transfer responsibility.
Triggers
Complaint
Refund
Manager request
System failure
Identity failure
Exit
Human accepts conversation.

State 7 — Response Generation
Purpose
Generate customer response.
Input
Business rules
Retrieved context
Tool output
Conversation
Output
Customer message
Forbidden
Calling additional tools
Changing business rules
Exit
Response generated.

State 8 — Validation
Purpose
Verify response.
Checks
Business rules
Hallucination
Policy compliance
Prompt leakage
Sensitive information
If validation fails
↓
Regenerate
or
Escalate
Exit
Validated.

State 9 — Responding
Purpose
Deliver response.
Examples
Website
Voice
Phone
Future messaging platforms
Exit
Customer replies
or
Conversation ends.

State 10 — Waiting
Purpose
Pause.
Waiting for customer.
Allowed
Session timeout
Receive next message
Forbidden
Random reasoning
Background tool execution
Exit
Customer replies.

State 11 — Completed
Purpose
Conversation finished.
Tasks
Summarize
Save memory
Generate analytics
Release resources
Exit
Return to Idle.

State Transition Rules
Not every transition is valid.
Examples
Allowed
Understanding

↓

Retrieving
Allowed
Decision

↓

Tool Execution
Not Allowed
Idle

↓

Tool Execution
Not Allowed
Greeting

↓

Reservation Created
Invalid transitions should never occur.

State Ownership
Every session owns exactly one current state.
Example
Conversation A
↓
Waiting
Conversation B
↓
Retrieving
Conversation C
↓
Executing Tool
Each customer progresses independently.

State Persistence
Current state is stored in session memory.
Example
Session ID

Current State

Last Tool

Current Intent

Pending Question
If the server restarts,
the session resumes from its stored state.

State Timeout Rules
Greeting
30 seconds
Clarification
15 minutes
Tool execution
30 seconds
Waiting
15 minutes
Completed
Immediately archived
Configurable by business.

Failure States
If unexpected errors occur
Transition to
Recovery State
Attempt
Retry
↓
Fallback
↓
Escalate
↓
Terminate
Never crash silently.

Parallel State Operations
Some internal work may occur concurrently.
Examples
Retrieve RAG
Retrieve Customer Memory
Retrieve Operational Data
These execute in parallel while remaining inside the Retrieving state.
The customer still sees a single logical state.

Monitoring
Track
Current state
State duration
Transition count
Invalid transitions
Timeout frequency
Recovery frequency
Average tool execution time
Average waiting time
These metrics reveal operational bottlenecks.

Future States
Possible additions
Voice Listening
Speech Recognition
Planning
Multi-Agent Coordination
Supervisor Review
Scheduled Workflow
Background Learning
These can be introduced without changing existing states.

State Machine Diagram
Idle
 │
 ▼
Greeting
 │
 ▼
Understanding
 │
 ▼
Retrieving
 │
 ▼
Decision
 ├──────────────┐
 ▼              ▼
Clarify      Execute Tool
 │              │
 └──────┬───────┘
        ▼
Generate Response
        │
        ▼
Validate
        │
        ▼
Respond
        │
        ▼
Waiting
        │
 ┌──────┴───────┐
 │              │
 ▼              ▼
Customer     Completed
Replies
 │
 ▼
Understanding

Design Principles
One active state per session.
States are explicit—not implied.
Invalid transitions are impossible.
Every state has one clear purpose.
Business logic depends on state.
Persist state between requests.
Recovery is built into the state machine.
Monitoring exists for every transition.

Final Principle
The Agent State Machine is the AI Employee's operating system. It ensures that every interaction progresses through well-defined states with controlled transitions, making the AI predictable, resilient, scalable, and easy to debug. Rather than behaving like a free-form chatbot, the AI behaves like a disciplined employee who always knows its current responsibility and the next valid action.

Architect's Recommendation
This state machine should not exist only as documentation.
During implementation, define it as code using an explicit state machine framework or pattern. For example:
AgentState
├── IDLE
├── GREETING
├── UNDERSTANDING
├── RETRIEVING
├── DECISION
├── CLARIFICATION
├── EXECUTING_TOOL
├── GENERATING_RESPONSE
├── VALIDATING
├── RESPONDING
├── WAITING
├── COMPLETED
├── RECOVERY
This prevents invalid transitions at compile time or runtime and makes the system significantly easier to maintain as the platform grows.

