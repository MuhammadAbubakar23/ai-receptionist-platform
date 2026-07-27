 03 Long-Term Customer Memory
Version: 1.0
Owner: Chief Solutions Architect
Status: Core Architecture

Purpose
Long-Term Customer Memory stores customer information across multiple conversations and visits.
Unlike Conversation Memory, which disappears when a session ends, Long-Term Customer Memory persists for months or years.
Its purpose is to make the AI feel like a receptionist who remembers returning customers naturally.

Goal
When a returning customer contacts the restaurant, the AI should recognize them and provide a personalized experience without requiring them to repeat information.
Example:
Customer:
I'd like to reserve a table.
AI:
Welcome back, Mr. Ahmed. Would you like your usual Friday evening reservation?

Design Philosophy
The AI should remember stable customer information, not every sentence the customer has ever spoken.
Good memory improves customer experience.
Too much memory creates privacy concerns and unnecessary cost.

Memory Lifetime
Long-Term Customer Memory persists until:
Customer requests deletion.
Restaurant deletes the customer.
Legal retention period expires.
Customer account is permanently removed.
Unlike Conversation Memory, this data is persistent.

Customer Identity
The AI must reliably identify the customer before loading memory.
Possible identifiers:
Phone number (highest priority)
Customer account ID
Email address
Loyalty card
Mobile application account
Website login
If identity cannot be confirmed:
The AI starts as a new customer.

What We Store
Basic Profile
Examples
Customer ID

Name

Phone Number

Email

Preferred Language

Account Creation Date

Reservation History
Examples
Last Reservation

Average Party Size

Favorite Reservation Time

Preferred Table Type

Reservation Frequency

Cancellation History

Ordering History
Examples
Favorite Meals

Frequently Ordered Items

Average Order Value

Delivery vs Pickup Preference

Last Order

Typical Ordering Time

Preferences
Examples
Window Seat

Outdoor Seating

Quiet Area

Extra Spicy Food

No Mushrooms

Vegetarian

Vegan

Gluten-Free

Allergies
Examples
Peanuts

Seafood

Lactose

Eggs
This information is treated as high priority.
The AI should proactively warn customers when appropriate.

Communication Preferences
Examples
SMS

Email

WhatsApp

Phone Calls

Preferred Language

Marketing Opt-in

Loyalty Information
Examples
Reward Points

Membership Tier

Coupons

Birthday Rewards

Special Promotions

What We Never Store
The AI must never permanently store:
Passwords
Payment card numbers
Authentication tokens
Private conversations unrelated to restaurant operations
Internal prompts
Developer information
Medical information unrelated to food safety
Government identification
Sensitive personal information without explicit business need

Storage Architecture
Long-Term Customer Memory is stored inside the operational database.
Example
PostgreSQL

↓

Customers Table

↓

Reservations

↓

Orders

↓

Preferences

↓

Communication Settings
Not inside the LLM.
Not inside the vector database.
The AI retrieves this information only when needed.

Retrieval Strategy
The AI does not automatically load the entire customer history.
Instead:
Customer identified
↓
Retrieve profile
↓
Retrieve relevant preferences
↓
Retrieve recent activity
↓
Inject into prompt
↓
Generate response
Only relevant information enters the prompt.

Personalization Examples
Reservation
Customer:
Book me a table.
AI:
Welcome back.
I noticed you usually reserve a table for two on Friday evenings.
Would you like the same arrangement?

Food Ordering
Customer:
I'd like dinner.
AI:
Your most frequently ordered meal is the BBQ Chicken Pizza with Garlic Bread.
Would you like to order that again?

Allergy Awareness
Customer:
What desserts do you recommend?
AI:
Since your profile indicates a peanut allergy, I'll recommend desserts that are completely peanut-free.

Language
Returning customer previously selected Arabic.
The AI immediately responds in Arabic without asking again.

Memory Updates
Customer Memory updates after completed business events.
Examples:
Reservation completed
↓
Reservation history updated

Order completed
↓
Favorite meals recalculated

Customer changes language
↓
Preference updated

Customer changes phone number
↓
Profile updated

Memory Confidence
Every remembered preference has a confidence score.
Example
Favorite Food

BBQ Pizza

Confidence: 95%
If confidence becomes low:
The AI asks instead of assuming.
Example
You usually order the BBQ Pizza.
Would you still like that today?

Learning Behavior
The AI continuously learns from customer behavior.
Example
Customer orders:
BBQ Pizza

BBQ Pizza

BBQ Pizza

BBQ Pizza
The system gradually marks BBQ Pizza as a favorite.
No manual configuration required.

Cross-Restaurant Isolation
Restaurant A
↓
Only Restaurant A can access its customer data.
Restaurant B
↓
Cannot access Restaurant A's customer memory.
Every business has complete data isolation.
This is mandatory.

Privacy Controls
Customers may request:
View stored information
Correct stored information
Delete stored information
Disable personalization
Disable marketing
The platform must support all of these operations.

Performance Goals
Target retrieval time:
Customer Profile
Under 20 ms
Preferences
Under 10 ms
Recent Orders
Under 20 ms
Entire customer context
Under 50 ms
Customer lookup should never slow the AI response noticeably.

Future Enhancements
Future versions may include:
Birthday recognition
Family member recognition
Favorite server
Dietary habit prediction
Seasonal preferences
Spending pattern analysis
Visit frequency prediction
Customer lifetime value estimation
Churn prediction
Personalized promotions
These features should be modular and optional.

Design Principles
Remember useful information only.
Never store unnecessary personal data.
Personalize without being intrusive.
Retrieve only what is needed.
Keep customer data isolated per restaurant.
Respect privacy regulations.
Continuously improve personalization.
Allow customers to control their own data.

Final Principle
Long-Term Customer Memory exists to make every returning customer feel recognized—not tracked.
The AI should behave like an experienced receptionist who remembers names, preferences, and habits naturally while maintaining complete privacy, security, and trust.

