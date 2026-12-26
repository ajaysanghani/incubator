# I2II (Idea to Income & Impact): setup and operations

`/i2ii` is a landing page, a three-step idea form, a ₹99 PDF guide sold through Razorpay, and a
dashboard at `/admin/i2ii`. Why it uses Supabase: [decision 0001](decisions/0001-supabase-for-i2ii.md).

Everything is optional at deploy time. With no keys the page is live and says that submissions and
the guide "open soon". Each part switches on when its keys are present (env changes need a
redeploy, see the [runbook](runbook.md)).

| Part          | Needs                                                           |
| ------------- | --------------------------------------------------------------- |
| Idea form     | Supabase + `I2II_SECRET`                                        |
| Dashboard     | the above + `SUPABASE_PUBLISHABLE_KEY` + a row in `i2ii_admins` |
| Selling guide | the above + Razorpay + Resend + the PDF uploaded to storage     |

## Environment variables (Vercel → Settings → Environment Variables, Production)

| Name                       | Secret | Where to get it                                                                                                                                                                                        |
| -------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SUPABASE_URL`             | no     | Supabase → Project Settings → Data API → Project URL                                                                                                                                                   |
| `SUPABASE_SECRET_KEY`      | yes    | Supabase → Project Settings → API Keys → Secret key (`sb_secret_…`). Legacy `service_role` also works as `SUPABASE_SERVICE_ROLE_KEY`                                                                   |
| `SUPABASE_PUBLISHABLE_KEY` | no     | Same page, Publishable key (`sb_publishable_…`). Used server-side for admin sign-in only. Legacy: `SUPABASE_ANON_KEY`                                                                                  |
| `I2II_SECRET`              | yes    | Any random string of 32+ characters: `openssl rand -base64 48`. Signs download links and admin sessions; changing it signs everyone out and breaks links already emailed (buyers can request new ones) |
| `RAZORPAY_KEY_ID`          | no     | Razorpay Dashboard → Account & Settings → API Keys (`rzp_live_…`; `rzp_test_…` for testing)                                                                                                            |
| `RAZORPAY_KEY_SECRET`      | yes    | Shown once when the key is generated                                                                                                                                                                   |
| `RAZORPAY_WEBHOOK_SECRET`  | yes    | The secret you type when creating the webhook (below)                                                                                                                                                  |
| `RESEND_API_KEY`           | yes    | resend.com → API Keys (sending access only)                                                                                                                                                            |
| `EMAIL_FROM`               | no     | A sender on a domain verified in Resend, such as `I2II by Incubator.in <i2ii@incubator.in>`                                                                                                            |
| `I2II_CONTACT_EMAIL`       | no     | Optional. Reply-to address, also shown in the privacy, terms and refund pages                                                                                                                          |
| `I2II_NOTIFY_EMAIL`        | no     | Optional. Gets an email for every new idea                                                                                                                                                             |

Never prefix any of these with `NEXT_PUBLIC_`. Never set `DEMO_DATA` in production (it is ignored
there anyway).

## One-time setup

1. **Supabase project.** Create one (region: Mumbai, `ap-south-1`), on a paid plan for production.
   Auth → Sign In / Providers: turn off "Allow new users to sign up".
2. **Database.** Run the files in `supabase/migrations` once, in name order: either paste it into the
   SQL editor, or `supabase link --project-ref <ref> && supabase db push`. It creates the tables,
   functions and two private storage buckets.
3. **Admins.** Auth → Users → Add user (email + password, auto-confirm). Then in the SQL editor:
   ```sql
   insert into public.i2ii_admins (email, role) values ('you@example.com', 'admin');
   -- 'viewer' can see everything but cannot edit, export or resend.
   ```
   Remove a row to revoke access immediately.
4. **The guide PDF.** Storage → `i2ii-guide` → upload the file named exactly
   `pre-incubation-guide.pdf`. Never commit it: the GitHub repository is public. The page starts
   selling within 5 minutes of the upload (when Razorpay and email are also set). Replace the file
   the same way; buyers always get the current version.
5. **Email.** Verify the sending domain in Resend (DNS records), then set `RESEND_API_KEY` and
   `EMAIL_FROM`.
6. **Razorpay.** Complete KYC and website verification; Razorpay checks that the site shows
   contact details, terms, privacy and refund policies (`/i2ii/terms`, `/i2ii/privacy`,
   `/i2ii/refund-policy`). Then Settings → Webhooks → Add:
   - URL: `https://www.incubator.in/api/i2ii/webhooks/razorpay` (use `www`: Razorpay does not follow
     the redirect from the bare domain);
   - secret: a new random string, also saved as `RAZORPAY_WEBHOOK_SECRET`;
   - events: `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`,
     `refund.processed`.
7. Set the env vars and redeploy.

## Testing before going live

Use Razorpay test keys (`rzp_test_…`) and a test-mode webhook first, then:

- [ ] Submit an idea; check the confirmation email and the row in the dashboard.
- [ ] Submit as "Below 18"; the guardian gets an email; agreeing updates the dashboard.
- [ ] Buy the guide with a [Razorpay test card or UPI ID](https://razorpay.com/docs/payments/payments/test-card-details/);
      the success page downloads the PDF and the email arrives.
- [ ] Fail a test payment; the page explains and you can retry.
- [ ] Close the checkout without paying; the page says nothing was charged.
- [ ] Use "Get your guide link again" with the buyer's email.
- [ ] Razorpay → Webhooks shows deliveries answered with 200.
- [ ] Refund the test payment in full; the download link stops working.
- [ ] Sign in to `/admin/i2ii`, change a status, add a note, export CSV.

Then swap in live keys, create the live webhook, redeploy and make one real ₹99 purchase.

## Operations

| Task                               | How                                                                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Buyer paid but has no file         | Dashboard → Purchases → "Check payment" (asks Razorpay) or "Email new link"                                            |
| Refund                             | Razorpay Dashboard. A full refund ends download access automatically (via webhook)                                     |
| Revoke every link for one purchase | SQL: `update i2ii_purchases set download_token_reference = gen_random_uuid() where id = …`                             |
| Delete someone's data on request   | SQL: `delete from i2ii_submissions where email = …` (cascades to notes; purchases keep the payment record for tax law) |
| See errors                         | Vercel → Logs, search `[i2ii]`                                                                                         |
| Funnel numbers                     | Top of the dashboard (last 30 days). Counts only, no visitor tracking or cookies                                       |

## How it fits together

- **Payment flow.** Browser → `POST /api/i2ii/orders` (price fixed on the server) → Razorpay
  checkout → `POST /api/i2ii/payments/verify` checks the signature, then reads the payment back
  from Razorpay, captures it if needed, and marks it paid. The webhook does the same independently,
  so the purchase completes even if the buyer closes the tab. `i2ii_mark_paid` locks the row, so
  the guide email goes out once.
- **Download.** Links are HMAC-signed, expire after 30 days, and are checked against the purchase
  on every use (refunded = no access). The file itself is served through a 60-second signed
  Storage URL. Downloads are logged in `i2ii_download_events` and limited to 20 a day per purchase.
- **Spam and abuse.** Same-origin checks on every write, a hidden honeypot field, and rate limits
  per IP and per email (stored as keyed hashes in `i2ii_rate_limits`).
- **Engagement journey.** `submission_status` holds the stage (New Submission → … → Incubation
  Candidate). `i2ii_activity` is an append-only timeline of submissions, emails, payments, status
  changes and notes: the integration point for future automation such as discovery-call invites.
- **Minors.** Under-18 submissions are stored with `guardian_consent = 'pending'`, the guardian is
  emailed a link, and the dashboard warns "Do not contact" until they agree. The DPDP Rules on
  verifiable parental consent apply from 13 May 2027; have counsel confirm this process is enough.
- **Local development.** `DEMO_DATA=1 pnpm dev` runs everything against an in-memory database with
  stand-in services. Admin login: `admin@example.com` / `demo-password` (demo only).
  `pnpm test:e2e` also starts `e2e/mock-services.mjs`, a stand-in for Razorpay and Resend.

## Before launch, have a person review

- The privacy policy, terms and refund policy (`app/i2ii/*`) are drafts written for this build.
  Have them checked against your legal entity, GST status and grievance-officer requirements.
- Add your registered business name and contact details if Razorpay asks for them.
