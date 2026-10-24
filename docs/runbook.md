# Runbook

## Architecture

```
Notion (Incubator teamspace)  ──sync (15 min incremental, nightly full)──▶  Supabase Postgres
  Organizations, People,                                                    organizations (public projection)
  Prospects, Interactions, …                                                taxonomy_nodes
  Ecosystem Taxonomy                                                        sync_runs / sync_errors / sync_state
                                                                                   │ anon key + RLS
                                                                                   ▼
                                                                         Next.js (Vercel) public site
```

- The sync reads **only** allowlisted Organization fields and writes a row **only** when
  `Listing Status = Published` **and** `Public Listing Consent` is ticked. Unpublishing, losing
  consent or trashing a page removes the row on the next run (incremental for edits, nightly full
  reconcile for deletions).
- Writes are idempotent: upsert on `notion_page_id`, skipped when the content hash is unchanged.
- The Notion client serialises requests (~3 req/s), retries 429/5xx with backoff and honours
  `Retry-After`, paginates queries, and fetches relations with more than 25 items in full.

## One-time setup

1. **Notion integration:** create an internal integration (read content only) and share **only** the
   _Incubator.in — Startup Ecosystem Workspace_ page with it. Put the token in `NOTION_TOKEN`.
2. **Supabase:** create a project (separate from SevaPremi). Apply migrations:
   `supabase link --project-ref <ref> && supabase db push`.
3. **Vercel:** import the repo with root `apps/web`. Set env vars from `.env.example`
   (production + preview). Never set `DEMO_DATA` in production.
4. **GitHub:** repo variable `SITE_URL` and secret `CRON_SECRET` (same value as in Vercel) for
   `.github/workflows/sync.yml`.
5. **Teamspace access:** set the Incubator teamspace to _Closed_ or _Private_ in Notion settings.

## Operating the sync

| Task                   | How                                                                             |
| ---------------------- | ------------------------------------------------------------------------------- |
| Run now                | GitHub → Actions → _Notion sync_ → Run workflow (mode `full` to reconcile)      |
| Run locally            | `pnpm sync` (incremental) or `pnpm sync -- --full` with env vars set            |
| Check health           | `select * from sync_runs order by started_at desc limit 20;`                    |
| See failing records    | `select * from sync_errors where resolved_at is null order by created_at desc;` |
| Rebuild the projection | `truncate organizations; delete from sync_state;` then run a full sync          |

A record that fails mapping is logged in `sync_errors` and skipped; the rest of the run continues.
Fix the record in Notion, then set `resolved_at` once the next run succeeds.

## Known limits

- Notion-hosted logo files are skipped (their URLs expire). Use an external logo URL until the
  storage copy step exists.
- Renaming or deactivating a taxonomy node reaches organization rows on the nightly full sync.
- View filters can't target formula/rollup values via the API; "Stale Relationships" needs its
  30-day filter added in the Notion UI.

## Privacy

- Public tables contain only published, consented, allowlisted fields. Visitors use the anon key;
  RLS denies writes and all access to sync tables (tested in `packages/db`).
- Correction or removal request: edit/unpublish in Notion; the row disappears on the next run.
  For erasure, also delete the Notion page and run a full sync.
