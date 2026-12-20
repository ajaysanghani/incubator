# 0001: Supabase for I2II submissions and payments

Date: 2026-12-21 · Status: accepted (Ajay asked for Supabase in the I2II brief)

## Context

The repo rule is "Notion is the only data store" until a feature genuinely needs a database. I2II
(`/i2ii`) is that feature. It writes data from the public and takes payments:

- idea submissions with personal data and file attachments, written by anonymous visitors;
- ₹99 purchases that must be recorded exactly once even when Razorpay's callback and webhooks
  arrive several times, in any order, at the same moment;
- a dashboard with search, filters and status changes for the team.

Notion cannot do these safely: writes are rate limited to about 3 per second, there are no
transactions or unique constraints (so no exactly-once payment handling), and giving the public
site a Notion token with write access would expose the whole CRM.

## Decision

Use one Supabase project (Postgres, Auth, private Storage) for I2II only.

- Tables and functions live in `supabase/migrations`. All access goes through `i2ii_*` SQL
  functions; Row Level Security is on with no policies, so the browser keys can read nothing.
- The site uses the secret key, on the server only. Nothing Supabase-related reaches the browser.
- Admins sign in with Supabase Auth; the `i2ii_admins` table decides who gets in and with which
  role.
- Tests and demo mode run the same migrations in an in-memory Postgres (PGlite), so the SQL that
  runs in production is the SQL that is tested.

## Consequences

- The directory, organizations and CRM stay in Notion. Nothing here reads or writes Notion.
- A second system to operate: backups, keys and the Supabase bill. The free tier pauses projects
  after a week of inactivity, which would stop sales; use a paid plan in production.
- When accounts or team formation arrive, they should build on this project rather than adding
  another store.
