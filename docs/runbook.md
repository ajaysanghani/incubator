# Runbook

## Architecture

```
Notion (Incubator teamspace, closed)
  Organizations, Ecosystem Taxonomy  ──read-only API, server side──▶  Next.js on Vercel
  People, Prospects, Interactions (never read by the site)            cached snapshot (5 min)
```

The directory has no database (I2II at `/i2ii` uses Supabase; see [i2ii.md](i2ii.md)). On a cache
miss the server reads Notion (published + consented
Organizations, active taxonomy), checks every row against `isPubliclyListable()`, keeps only the
allowlisted public fields, and caches the result in Next.js's data cache for 5 minutes (tag
`directory`). Visitors are always served from the cache, so Notion's rate limit (~3 req/s) is
never hit by traffic. Edits appear within 5 minutes, or immediately via `POST /api/revalidate`.

The Notion client serialises requests, retries 429/5xx honouring `Retry-After`, paginates, and
fetches relations with more than 25 items in full. Rows that fail validation are skipped and logged
(`[directory] skipped record` in Vercel logs).

### Why no database (decision, 2026-10-24)

Notion is already the system of record and the directory is small (hundreds to low thousands of
records), so an in-memory snapshot gives fast search and filtering without a second store to sync.
Revisit when any of these arrive: user accounts and roles, team-formation matching, messaging, or
more than ~2,000 listings (the cached snapshot nears the 2 MB data-cache item limit).

## One-time setup

1. **Notion integration:** notion.so/profile/integrations → New internal integration →
   capabilities: _Read content_ only. Copy the token. Then on the _Incubator.in — Startup Ecosystem
   Workspace_ page: ••• → Connections → add the integration (child databases inherit access).
2. **Vercel:** Add New → Project → import `ajaysanghani/incubator` → Root Directory `apps/web`.
   Env vars: `NOTION_TOKEN`, `NOTION_DS_ORGANIZATIONS`, `NOTION_DS_TAXONOMY`,
   `NEXT_PUBLIC_SITE_URL`, `REVALIDATE_SECRET`. Never set `DEMO_DATA` in production.
3. **Domain:** add `incubator.in` in Vercel → Domains, then update `NEXT_PUBLIC_SITE_URL`.

## Operations

| Task                       | How                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| Publish a listing          | In Notion: Listing Status = Published **and** tick Public Listing Consent                  |
| Unpublish / remove         | Change Listing Status or untick consent; gone within 5 min (or revalidate)                 |
| Push edits live now        | `curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" https://<site>/api/revalidate` |
| Apply env/setting changes  | Vercel only reads them at build: Deployments → ⋯ → Redeploy, or push to `main`             |
| See skipped/broken records | Vercel → Logs, search `[directory] skipped record`                                         |

## Known limits

- Notion-hosted logo files are skipped (their URLs expire). Use an external logo URL for now.
- View filters can't target formula/rollup values via the API; "Stale Relationships" needs its
  30-day filter added in the Notion UI.

## Privacy

- The site reads only allowlisted Organization fields and the taxonomy. CRM databases (People,
  Prospects, Interactions) are never queried.
- Erasure: delete or unpublish the Notion page, then revalidate.
