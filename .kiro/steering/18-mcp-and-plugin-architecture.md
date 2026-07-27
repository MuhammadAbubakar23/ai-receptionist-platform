# MCP Versioning & Plugin Architecture

This document defines the Model Context Protocol (MCP) integration strategy, tool versioning standards, and the plugin architecture that enables future third-party extensibility.

## Purpose

The platform is designed to evolve from a closed system into an extensible platform where restaurants, partners, and third-party developers can add capabilities through standardized interfaces. MCP provides the protocol layer; the plugin architecture provides the business framework.

## MCP Philosophy

- Every external business system should eventually become an MCP-compatible tool.
- MCP tools are the bridge between AI reasoning and real-world actions.
- The AI never accesses external systems directly — always through MCP tool interfaces.
- Tools are discoverable, versioned, permissioned, and observable.

## MCP Tool Categories

### Internal Tools (Platform-Owned)
Built and maintained by the platform team.

| Tool | Purpose | Owner |
|------|---------|-------|
| `reservation.check_availability` | Check table availability | Reservation Domain |
| `reservation.create` | Create a booking | Reservation Domain |
| `reservation.cancel` | Cancel a booking | Reservation Domain |
| `order.create` | Place a food order | Ordering Domain |
| `order.status` | Check order status | Ordering Domain |
| `menu.search` | Search menu items | Menu Domain |
| `menu.get_item` | Get item details | Menu Domain |
| `customer.lookup` | Find customer profile | CRM Domain |
| `customer.update_preferences` | Update preferences | CRM Domain |
| `notification.send_email` | Send email | Notification Domain |
| `notification.send_sms` | Send SMS | Notification Domain |
| `knowledge.search` | RAG retrieval | Knowledge Domain |
| `escalation.handoff` | Transfer to human | AI Brain |

### External Tools (Third-Party — Future)
Provided by restaurant integrations or marketplace plugins.

Examples:
- `pos.sync_menu` — POS system menu sync
- `delivery.estimate_time` — Delivery platform ETA
- `calendar.sync_reservations` — Google Calendar sync
- `accounting.create_invoice` — Accounting integration
- `loyalty.check_points` — Loyalty program lookup

## MCP Tool Schema Standard

Every MCP tool must follow this interface:

```json
{
  "name": "reservation.check_availability",
  "version": "1.2.0",
  "description": "Check table availability for a given date, time, and party size",
  "category": "reservation",
  "permissions": ["ai-agent", "restaurant-staff"],
  "input": {
    "type": "object",
    "required": ["restaurantId", "date", "time", "guestCount"],
    "properties": {
      "restaurantId": { "type": "string", "description": "Restaurant UUID" },
      "date": { "type": "string", "format": "date", "description": "ISO date" },
      "time": { "type": "string", "format": "time", "description": "HH:MM" },
      "guestCount": { "type": "integer", "minimum": 1, "maximum": 50 }
    }
  },
  "output": {
    "type": "object",
    "properties": {
      "available": { "type": "boolean" },
      "tables": { "type": "array" },
      "nextAvailable": { "type": "string", "format": "time" }
    }
  },
  "timeout": 5000,
  "retryable": true,
  "sideEffects": false
}
```

## MCP Tool Versioning

### Semantic Versioning for Tools

Every tool follows semver: `MAJOR.MINOR.PATCH`

| Change | Version Bump | Example |
|--------|-------------|---------|
| New optional input field | MINOR | 1.1.0 → 1.2.0 |
| New optional output field | MINOR | 1.2.0 → 1.3.0 |
| Remove/rename input field | MAJOR | 1.3.0 → 2.0.0 |
| Change field type | MAJOR | 1.0.0 → 2.0.0 |
| Bug fix (same interface) | PATCH | 1.2.0 → 1.2.1 |

### Version Coexistence

- Multiple tool versions may run simultaneously during migration.
- Old versions deprecated with 90-day notice before removal.
- Tool registry tracks active versions and deprecation dates.
- AI agents specify which tool version they support.

### Version Discovery

The AI receives available tool versions from the registry:
```json
{
  "name": "reservation.create",
  "versions": ["1.0.0", "1.1.0", "2.0.0"],
  "recommended": "2.0.0",
  "deprecated": ["1.0.0"]
}
```

## Tool Registry

Centralized registry of all available tools:

```
Tool Registry
├── Internal Tools (platform-owned)
├── Restaurant Tools (per-restaurant configs)
├── Marketplace Tools (third-party plugins)
└── Custom Tools (enterprise restaurant-specific)
```

### Registry Entry Metadata

| Field | Purpose |
|-------|---------|
| name | Unique tool identifier |
| version | Current version (semver) |
| description | Human-readable purpose |
| category | Grouping (reservation, ordering, etc.) |
| permissions | Which roles can invoke |
| input schema | JSON Schema for parameters |
| output schema | JSON Schema for response |
| timeout | Maximum execution time |
| retryable | Whether safe to retry |
| sideEffects | Whether tool modifies state |
| healthStatus | Current availability |
| owner | Responsible team/service |
| deprecatedAt | When deprecated (if applicable) |

## Plugin Architecture

### Plugin Types

| Type | Description | Example |
|------|-------------|---------|
| Integration Plugin | Connects to external service | POS sync, Google Calendar |
| Channel Plugin | Adds communication channel | WhatsApp, Instagram DM |
| AI Capability Plugin | Extends AI functionality | Wine recommendation, allergy checker |
| Analytics Plugin | Custom reporting | Revenue forecasting |
| Workflow Plugin | Custom business process | Catering workflow, event booking |

### Plugin Manifest

Every plugin declares its capabilities:

```json
{
  "pluginId": "google-calendar-sync",
  "name": "Google Calendar Reservation Sync",
  "version": "1.0.0",
  "author": "AI Receptionist Platform",
  "description": "Syncs reservations to restaurant's Google Calendar",
  "category": "integration",
  "permissions": {
    "required": ["reservation.read", "calendar.write"],
    "optional": ["customer.read"]
  },
  "tools": [
    {
      "name": "calendar.sync_reservation",
      "version": "1.0.0",
      "description": "Push reservation to Google Calendar"
    }
  ],
  "events": {
    "subscribes": ["ReservationCreated", "ReservationCancelled"],
    "publishes": ["CalendarSynced", "CalendarSyncFailed"]
  },
  "configuration": {
    "required": ["googleCalendarId", "oauthToken"],
    "optional": ["syncInterval"]
  },
  "pricing": "included",
  "status": "stable"
}
```

### Plugin Lifecycle (Phase 2+)

> Full plugin lifecycle applies when marketplace is implemented.

```
Develop → Submit → Review → Approve → Install → Configure → Active → (Update | Disable | Remove)
```

1. **Develop:** Build plugin following the SDK and manifest standard
2. **Submit:** Upload to marketplace (future)
3. **Review:** Security and quality review
4. **Approve:** Listed in marketplace
5. **Install:** Restaurant enables the plugin
6. **Configure:** Restaurant provides required configuration
7. **Active:** Plugin tools available to AI, events flowing
8. **Update/Disable/Remove:** Managed through admin dashboard

### Plugin Isolation

- Each plugin runs in its own execution context
- Plugin failure must NEVER crash the platform
- Plugins cannot access other plugins' data
- Plugins cannot bypass platform permission system
- Plugin API calls are rate-limited separately
- Plugin errors are logged and monitored independently

### Plugin Permissions Model

Plugins request permissions; restaurants grant them:

```
Plugin requests: reservation.read, customer.read, notification.send
Restaurant grants: reservation.read, notification.send
Restaurant denies: customer.read

→ Plugin operates with reduced capability
```

- Least privilege: plugins receive only approved permissions
- Permissions revocable at any time by restaurant admin
- Permission changes take effect immediately

## MCP Server Architecture

### Internal MCP Servers (Phase 1)

Each domain exposes an MCP server interface:

```
AI Brain
    │
    ▼
MCP Client (in AI Service)
    │
    ├──▶ Reservation MCP Server
    ├──▶ Menu MCP Server
    ├──▶ Customer MCP Server
    ├──▶ Notification MCP Server
    └──▶ Knowledge MCP Server
```

### External MCP Servers (Future)

Third-party systems expose MCP-compatible interfaces:

```
AI Brain
    │
    ▼
MCP Client
    │
    ├──▶ POS MCP Server (restaurant's POS)
    ├──▶ Calendar MCP Server (Google Calendar)
    ├──▶ Delivery MCP Server (delivery platform)
    └──▶ Accounting MCP Server (QuickBooks)
```

### MCP Server Registration

External MCP servers are registered per-restaurant:

```json
{
  "restaurantId": "R102",
  "mcpServers": [
    {
      "name": "pos-integration",
      "url": "https://pos-provider.example/mcp",
      "auth": "oauth2",
      "tools": ["pos.sync_menu", "pos.get_inventory"],
      "version": "1.0.0",
      "healthCheck": "/health",
      "timeout": 10000
    }
  ]
}
```

## Future Marketplace (Phase 3+)

> The following describes long-term platform evolution. Not required for MVP.

Restaurants will browse and install plugins:

```
Marketplace
├── Integrations (POS, Calendar, Delivery)
├── Channels (WhatsApp, Instagram, SMS)
├── AI Capabilities (Wine, Dietary, Events)
├── Analytics (Forecasting, Trends)
└── Workflows (Catering, Events, Loyalty)
```

Each plugin:
- Has ratings and reviews
- Shows active installations
- Declares pricing (free, paid, per-use)
- Provides documentation and setup guide

## Rules

- Every external system integration must be wrapped as an MCP-compatible tool.
- Tools must be versioned from their first release — no unversioned tools.
- Breaking changes require a MAJOR version bump and 90-day coexistence period.
- The AI never calls external systems without going through the Tool Registry.
- Plugins must pass security review before marketplace listing.
- Plugin failures are isolated — they never crash platform functionality.
- Tool schemas must be complete (input, output, description, permissions).
- Every tool must declare whether it has side effects (read-only vs write).
- Restaurant-specific tool configurations are never shared across tenants.
- MCP server health is monitored; unhealthy servers trigger fallback behavior.
- Plugin permissions follow least-privilege — only what's explicitly granted.
- The plugin architecture must support the future multi-agent system without redesign.

## Related Documents

- [06-AI Architecture](./06-ai-architecture.md) — Tool Calling Architecture and Decision Engine
- [14-Domain Boundaries](./14-domain-boundaries.md) — AI Tools domain
- [15-Event-Driven Architecture](./15-event-driven-architecture.md) — Plugins subscribe to domain events
- [05-Security Rules](./05-security-rules.md) — Plugin permission model and isolation
