# Database Evolution & Migration Rules

This document defines mandatory rules for schema changes, migrations, data evolution, and database lifecycle management across the AI Receptionist Platform.

## Purpose

The database schema will evolve continuously as features are added. Without disciplined migration practices, schema changes become the #1 source of production incidents. These rules ensure every schema change is safe, reversible, tested, and deployed without downtime.

## Philosophy

- The database schema is a versioned artifact — just like application code.
- Every schema change is a migration — never manually alter production.
- Migrations must be backward-compatible by default (zero-downtime deploys).
- Data is more valuable than code — protect it with the same rigor as financial transactions.

## Migration Tools

| Service | Tool | Location |
|---------|------|----------|
| NestJS Backend | Prisma Migrate | `apps/backend/prisma/migrations/` |
| AI Service | Alembic (SQLAlchemy) | `apps/ai-service/alembic/versions/` |

## Migration Rules

### Fundamental Rules

1. **Never manually modify production databases** — all changes go through migrations.
2. **Every migration must be reversible** — include both `up` and `down` operations.
3. **Migrations are immutable** — never edit a migration after it's been applied anywhere.
4. **Migrations run in order** — sequential timestamps or version numbers.
5. **One logical change per migration** — never combine unrelated schema changes.
6. **Test migrations against production-sized data** — a migration that works on 10 rows may timeout on 10 million.

### Naming Convention

```
{timestamp}_{description}.sql
```

Examples:
- `20260810120000_create_reservations_table`
- `20260815143000_add_guest_count_to_reservations`
- `20260820091500_create_index_on_reservation_date`

### Migration File Contents

Every migration must include:
- Clear description comment at the top
- `up` operation (apply the change)
- `down` operation (revert the change)
- Estimated execution time for large tables
- Whether it requires application downtime (should be "no")

## Zero-Downtime Migration Patterns

### Safe Operations (No Downtime)

| Operation | Safe? | Notes |
|-----------|-------|-------|
| Add nullable column | ✅ | Always safe |
| Add column with default | ✅ | PostgreSQL handles efficiently |
| Create new table | ✅ | No impact on existing tables |
| Add index CONCURRENTLY | ✅ | Non-blocking in PostgreSQL |
| Add foreign key (NOT VALID) | ✅ | Validate separately |
| Drop unused column | ⚠️ | Only after app no longer reads it |

### Dangerous Operations (Require Multi-Step)

| Operation | Risk | Solution |
|-----------|------|----------|
| Rename column | 🔴 Breaks queries | Multi-step: add new → copy → remove old |
| Change column type | 🔴 Locks table | Multi-step: add new column → backfill → swap |
| Add NOT NULL to existing column | 🔴 Fails if NULLs exist | Add constraint NOT VALID → backfill → validate |
| Drop column still in use | 🔴 Breaks app | Remove from app first → then drop |
| Large data backfill | 🔴 Locks/timeouts | Batch in small chunks |

### Multi-Step Migration Pattern (Column Rename Example)

```
Step 1 (Migration A): Add new column
  ALTER TABLE reservations ADD COLUMN guest_count INTEGER;

Step 2 (Deploy): App writes to BOTH old and new columns

Step 3 (Migration B): Backfill existing data
  UPDATE reservations SET guest_count = guests WHERE guest_count IS NULL;
  (in batches of 1000)

Step 4 (Deploy): App reads from new column only

Step 5 (Migration C): Drop old column
  ALTER TABLE reservations DROP COLUMN guests;
```

Each step is a separate deployment — never combine them.

## Index Management

### Rules
- Every foreign key must have an index.
- Every column used in WHERE clauses frequently must be indexed.
- Create indexes with `CONCURRENTLY` to avoid table locks.
- Never create indexes on every column — excessive indexes slow writes.
- Monitor slow queries to identify missing indexes.
- Remove unused indexes quarterly (they cost write performance).

### Index Naming Convention

```
idx_{table}_{columns}
```

Examples:
- `idx_reservations_restaurant_id`
- `idx_reservations_date_status`
- `idx_orders_customer_id_created_at`

## Data Backfill Rules

When migrating existing data:

1. **Never run unbounded UPDATE** — always use batches.
2. **Batch size:** 1,000-5,000 rows per iteration.
3. **Add sleep between batches** (10-100ms) to reduce load.
4. **Run during low-traffic periods** for large backfills.
5. **Log progress** — know how far along the backfill is.
6. **Make backfills idempotent** — safe to restart if interrupted.

### Backfill Pattern

```sql
-- Batch backfill pattern
DO $$
DECLARE
  batch_size INTEGER := 1000;
  rows_updated INTEGER;
BEGIN
  LOOP
    UPDATE reservations
    SET guest_count = guests
    WHERE guest_count IS NULL
    AND id IN (
      SELECT id FROM reservations
      WHERE guest_count IS NULL
      LIMIT batch_size
    );
    
    GET DIAGNOSTICS rows_updated = ROW_COUNT;
    EXIT WHEN rows_updated = 0;
    
    PERFORM pg_sleep(0.05); -- 50ms pause
    RAISE NOTICE 'Updated % rows', rows_updated;
  END LOOP;
END $$;
```

## Seed Data

### Development Seeds
- Every developer gets consistent seed data via `scripts/seed.ts`
- Seeds create: test restaurants, users, menu items, reservations
- Seeds are idempotent — safe to run repeatedly
- Seeds never run in production

### Test Seeds
- Integration tests have their own seed data
- Test data is isolated per test (transactions rolled back)
- Test data must be realistic (valid UUIDs, proper relationships)

## Schema Design Evolution Rules

### Adding New Features

1. Design the schema change
2. Write migration (with up + down)
3. Update Prisma schema / SQLAlchemy models
4. Update shared types if API shape changes
5. Run migration in development
6. Verify with existing tests + new tests
7. Apply to staging
8. Apply to production via CI/CD

### Deprecating Tables/Columns

```
Phase 1: Mark as deprecated in code comments and docs
Phase 2: Stop writing to the column/table (new code ignores it)
Phase 3: Verify no reads depend on it (monitoring + code search)
Phase 4: Create migration to drop (after 30-day waiting period)
Phase 5: Apply migration
```

Never drop a column that application code still references.

## Multi-Tenant Schema Rules

- Every new business table MUST include `restaurant_id` column.
- Every query MUST filter by `restaurant_id` (enforced in code review).
- `restaurant_id` is always indexed (composite index with other frequent filters).
- Row-Level Security (RLS) may be added in future as defense-in-depth.
- Test migrations with multi-tenant data — ensure isolation is preserved.

## Database Branching (Development)

- Each developer runs their own PostgreSQL via Docker.
- Migrations are applied fresh on `docker compose up`.
- `prisma migrate dev` for development iteration.
- `prisma migrate deploy` for staging/production (no interactive prompts).

## Production Migration Deployment

```
CI/CD Pipeline
    │
    ▼
Run pending migrations (prisma migrate deploy / alembic upgrade head)
    │
    ▼
Health check (verify app still works)
    │
    ▼
Deploy new application code
    │
    ▼
Verify (monitoring, error rates)
    │
    ▼
Success (or rollback migration + app)
```

### Rollback Plan

Every production migration must have a tested rollback:
- `down` migration script ready
- Rollback verified in staging before production deploy
- If migration + deploy fails → revert migration → redeploy previous app version
- Data loss during rollback must be documented and acceptable

## Monitoring Database Health

Track continuously:
- Active connections (alert if approaching pool limit)
- Slow queries (> 100ms)
- Lock contention
- Table bloat
- Index usage stats
- Migration execution time
- Replication lag (if replicas exist)

## Future Scaling Considerations

Design schemas today knowing that future may require:
- Read replicas (queries must tolerate slight lag)
- Table partitioning (by `restaurant_id` or `created_at`)
- Connection pooling (PgBouncer or Supabase pooler)
- Horizontal sharding (far future — design for it, don't implement yet)

## Rules Summary

- All schema changes are migrations — no exceptions.
- Migrations are immutable after being applied.
- Every migration has a working `down` operation.
- One logical change per migration file.
- Zero-downtime by default — dangerous operations use multi-step patterns.
- Never run unbounded UPDATEs — always batch.
- Every new table has: `id` (UUID), `created_at`, `updated_at`, and `restaurant_id` (if business data).
- Indexes created with CONCURRENTLY.
- Seed data is idempotent and never runs in production.
- Test migrations against realistic data volumes before production.
- Monitor migration execution time — alert if unexpectedly long.
- Document estimated execution time for migrations touching large tables.

## Related Documents

- [04-Coding Standards](./04-coding-standards.md) — Database coding rules (UUIDs, soft deletes, tenancy)
- [08-Infrastructure & Deployment](./08-infrastructure-and-deployment.md) — CI/CD pipeline runs migrations
- [14-Domain Boundaries](./14-domain-boundaries.md) — Schema ownership per bounded context
- [11-Privacy & Data](./11-privacy-and-data.md) — Data retention enforced via migrations
