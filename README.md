# Incubator.in

Community-driven startup ecosystem platform for India: a public directory, a relationship CRM, and
(later) consent-based team formation.

| Where                        | What                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| Notion (Incubator teamspace) | System of record for directory + CRM data, curated by the team                     |
| `supabase/`                  | Postgres read model: public projection of published + consented records, sync logs |
| `packages/core`              | Domain schemas (Zod), publish rules, directory query validation                    |
| `packages/notion`            | Rate-limited Notion client, allowlisted mappers, schema map                        |
| `packages/sync`              | Notion → Postgres sync (incremental + nightly full reconcile), idempotent          |
| `packages/db`                | Migration + RLS tests on real Postgres (PGlite)                                    |
| `apps/web`                   | Next.js public site: `/organizations` directory and profiles                       |

## Quick start

```bash
pnpm install
DEMO_DATA=1 pnpm dev          # fictional sample data, no services needed
pnpm verify                   # format, typecheck, unit + integration tests
pnpm build && pnpm test:e2e   # e2e + axe accessibility (needs DEMO_DATA=1 build)
```

Docs: [phase-0 audit](docs/phase-0-audit.md) · [CRM review](docs/phase-1-crm-review.md) ·
[runbook](docs/runbook.md)
