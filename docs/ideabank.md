# Idea Bank: setup and operations

`/ideabank` offers three products, taken from the "200 venture ideas, easy to tough" deck:

| Product               | Price | What it is                                        | Where it lives                                                    |
| --------------------- | ----- | ------------------------------------------------- | ----------------------------------------------------------------- |
| The free ten          | Free  | 10 ideas, one per vertical, five from each series | `apps/web/lib/ideabank/content.ts` and a PDF in `apps/web/public` |
| Series A: Start Small | ₹299  | Levels 1 to 10, 100 ideas across ten verticals    | `idea-bank-series-a.pdf` in the private `i2ii-guide` bucket       |
| Series B: Think Big   | ₹299  | Levels 11 to 20, another 100 ideas                | `idea-bank-series-b.pdf` in the private `i2ii-guide` bucket       |

**Never commit the paid PDFs or the ideas in them.** This repository is public.

## Switching on sales

Selling uses the I2II set-up: the same Supabase project, Razorpay keys, webhook and email settings.
Until they exist the page is live, the free ideas work and both series say "On sale soon".

1. Do the [I2II one-time setup](i2ii.md#one-time-setup) if it is not done.
2. Run `supabase/migrations/20261226000000_idea_bank.sql` after the first migration.
3. Supabase → Storage → `i2ii-guide` → upload the two PDFs, named exactly as in the table.
4. Each series goes on sale within five minutes of its upload, separately from the other.

Test with `rzp_test_…` keys first, following the list in [i2ii.md](i2ii.md#testing-before-going-live).

## Changing things

| Task              | How                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Change a price    | `amount` (paise) and `priceLabel` of `IDEA_BANK_A` or `IDEA_BANK_B` in `packages/core/src/i2ii.ts` |
| Replace a PDF     | Upload a new file with the same name; earlier buyers get the new version from their link           |
| Take one off sale | Rename or delete its file in the bucket (this also stops downloads for existing buyers)            |
| See sales         | `/admin/i2ii/purchases`, "Product" column and CSV export                                           |
