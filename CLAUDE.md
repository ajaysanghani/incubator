# Incubator.in — repo rules

Read [docs/runbook.md](docs/runbook.md) before touching data loading, env or deploy, and
[docs/i2ii.md](docs/i2ii.md) before touching `/i2ii`, payments or `supabase/`, and
[docs/ideabank.md](docs/ideabank.md) before touching `/ideabank`.

## Non-negotiables

1. **Notion is the store for the directory and CRM.** The site reads Notion server-side through a
   cached snapshot (`apps/web/lib/repo.ts`). The one exception is I2II (`/i2ii`), which uses
   Supabase per [decision 0001](docs/decisions/0001-supabase-for-i2ii.md) and also records Idea Bank sales
   ([0002](docs/decisions/0002-idea-bank-uses-i2ii-purchases.md)). Any other new store needs
   a written decision first.
2. **Allowlist, don't blocklist.** The site reads only the properties in
   `packages/notion/src/schema-map.ts`. CRM fields (internal notes, owner, tags, contacts,
   prospects, interactions) must never be added there.
3. **Public = Published + consent.** `isPubliclyListable()` in `packages/core` is the single rule.
   Profile consent never implies consent to publish contact details.
4. **Notion token is server-only.** Never import `@incubator/notion` into a client component.
5. **Validate untrusted input with Zod** (`packages/core`). Query params included.
6. **No secrets or service-role keys in client code.** Only `NEXT_PUBLIC_*` reaches the browser.
7. **Demo data is fictional** and never used in production (`getRepo()` and I2II's `readConfig()`
   enforce it).
8. **I2II data is reached only through the `i2ii_*` SQL functions** in `supabase/migrations`, with
   the secret key on the server. Payment state comes from Razorpay's API, never from the browser.
   Paid PDFs (the guide, Idea Bank Series A and B) and their contents are never committed (the repo
   is public).
9. Accessibility: WCAG 2.1 AA; axe runs in e2e and must stay green. Mobile-first, no horizontal scroll.

## Toolchain

pnpm only · Node 22 · `pnpm verify` before every PR · e2e: `DEMO_DATA=1 pnpm build && pnpm test:e2e`.
