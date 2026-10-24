# Incubator.in — repo rules

Read [docs/runbook.md](docs/runbook.md) before touching data loading, env or deploy.

## Non-negotiables

1. **Notion is the only data store.** The site reads Notion server-side through a cached snapshot
   (`apps/web/lib/repo.ts`). No database until a feature genuinely needs one (accounts, team
   formation) — that requires a written decision first.
2. **Allowlist, don't blocklist.** The site reads only the properties in
   `packages/notion/src/schema-map.ts`. CRM fields (internal notes, owner, tags, contacts,
   prospects, interactions) must never be added there.
3. **Public = Published + consent.** `isPubliclyListable()` in `packages/core` is the single rule.
   Profile consent never implies consent to publish contact details.
4. **Notion token is server-only.** Never import `@incubator/notion` into a client component.
5. **Validate untrusted input with Zod** (`packages/core`). Query params included.
6. **No secrets or service-role keys in client code.** Only `NEXT_PUBLIC_*` reaches the browser.
7. **Demo data is fictional** and never used in production (`getRepo()` enforces it).
8. Accessibility: WCAG 2.1 AA; axe runs in e2e and must stay green. Mobile-first, no horizontal scroll.

## Toolchain

pnpm only · Node 22 · `pnpm verify` before every PR · e2e: `DEMO_DATA=1 pnpm build && pnpm test:e2e`.
