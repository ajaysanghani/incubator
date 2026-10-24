# Incubator.in — repo rules

Read [docs/runbook.md](docs/runbook.md) before touching sync, env or deploy.

## Non-negotiables

1. **Notion is the system of record** for directory and CRM data. Postgres holds a rebuildable
   projection only. Never write directory data to Postgres outside the sync.
2. **Allowlist, don't blocklist.** The sync reads only the properties in
   `packages/notion/src/schema-map.ts`. CRM fields (internal notes, owner, tags, contacts,
   prospects, interactions) must never be added there.
3. **Public = Published + consent.** `isPubliclyListable()` in `packages/core` is the single rule.
   Profile consent never implies consent to publish contact details.
4. **Every new table ships with RLS and a negative test** in `packages/db/src/rls.test.ts`.
5. **Validate untrusted input with Zod** (`packages/core`). Query params included.
6. **No secrets or service-role keys in client code.** Only `NEXT_PUBLIC_*` reaches the browser.
7. **Demo data is fictional** and never used in production (`getRepo()` enforces it).
8. Accessibility: WCAG 2.1 AA; axe runs in e2e and must stay green. Mobile-first, no horizontal scroll.

## Toolchain

pnpm only · Node 22 · `pnpm verify` before every PR · e2e: `DEMO_DATA=1 pnpm build && pnpm test:e2e`.
