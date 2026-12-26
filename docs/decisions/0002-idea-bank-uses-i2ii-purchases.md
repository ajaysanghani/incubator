# 0002: The Idea Bank sells through the I2II purchase tables

Date: 2026-12-26 · Status: accepted (Ajay asked for paid Idea Bank products with a payment gateway)

## Context

The Idea Bank (`/ideabank`) sells two ₹299 PDFs. The repo rule allows Supabase for I2II only. Selling
needs what [0001](0001-supabase-for-i2ii.md) describes: exactly-once payment handling, revocable
download links and link recovery.

## Decision

Reuse the I2II purchase flow as it stands. `i2ii_purchases.product_code` says what was bought, the
catalogue and prices live in `packages/core/src/i2ii.ts` (`PRODUCTS`), and every paid PDF sits in the
private `i2ii-guide` storage bucket. No new tables, keys or webhooks.

## Consequences

- One checkout, one webhook, one recovery page and one admin list for all paid PDFs.
- The `i2ii_` names and the bucket name are historical; renaming them is not worth a data migration.
- "Guide bought" in the admin list counts the guide only (migration `20261226000000_idea_bank.sql`).
