# Incubator.in

Community-driven startup ecosystem platform for India: a public directory, a relationship CRM, and
(later) consent-based team formation.

| Where                        | What                                                                       |
| ---------------------------- | -------------------------------------------------------------------------- |
| Notion (Incubator teamspace) | The only data store: directory + CRM, curated by the team                  |
| `packages/core`              | Domain schemas (Zod), publish rule, directory query validation             |
| `packages/notion`            | Rate-limited Notion client, allowlisted mappers, directory snapshot loader |
| `apps/web`                   | Next.js public site: `/organizations` directory and profiles, `/i2ii`      |
| `supabase/migrations`        | I2II tables and functions (idea submissions, guide purchases)              |

## Quick start

```bash
pnpm install
DEMO_DATA=1 pnpm dev          # fictional sample data, no services needed
pnpm verify                   # format, typecheck, unit tests
DEMO_DATA=1 pnpm build && pnpm test:e2e   # e2e + axe accessibility
```

Docs: [phase-0 audit](docs/phase-0-audit.md) · [CRM review](docs/phase-1-crm-review.md) ·
[runbook](docs/runbook.md) · [I2II setup](docs/i2ii.md)
