# Bharat SaSarjan (/bharat-sasarjan)

Formerly Venture SaSarjan Studio; everything under `/venture-sasarjan-studio` redirects here. The code
folders are still called `venture-studio`.

Pages: the main page, one page per cohort and three forms (`/apply`, `/webinar`, `/join`). Copy and data
live in `apps/web/lib/venture-studio/content.ts`; form rules live in
`packages/core/src/venture-studio.ts`.

| Type                      | Cohorts                                                           |
| ------------------------- | ----------------------------------------------------------------- |
| Horizontal (technologies) | `/xr-gaming`, `/cybersecurity`, `/deeptech`, `/quantum`           |
| Vertical (sectors)        | `/higher-education`, `/cancer-care`, `/logistics`, `/agriculture` |

**Panels.** There is no lead, so cohort paths and headings never name one person. The pages invite
new panelists without stating a panel size or comparing panelists. To add a
panelist, add an entry to that cohort's `panelists`.

## Forms → Notion

Every form posts to `/api/venture-studio`, which adds a row to the shared Notion database
**10xGrowth Website Submissions** (the same one itvidya.com and 10xgrowth.com use), with
`Website = incubator.in`.

| Column  | Value                                                                                           |
| ------- | ----------------------------------------------------------------------------------------------- |
| Name    | Applicant's name                                                                                |
| Email   | Applicant's email                                                                               |
| Phone   | If given (required on applications)                                                             |
| Type    | Incubation Application, Acceleration Application, Webinar Registration or Panelist or CoCreator |
| Website | incubator.in                                                                                    |
| Message | Every other answer as text, then the page and referrer                                          |

### One-time setup

1. In Notion, use an internal integration that can **insert content**: the one behind itvidya.com's
   `NOTION_TOKEN` works. Give it access to the database (**••• → Connections**).
2. In Vercel (project `incubator`), add `NOTION_LEADS_TOKEN` (that integration's secret) and
   `NOTION_LEADS_DATABASE_ID=083b6048a7764ddeb3412ade212e0acf`, then redeploy.

Until both are set, the forms answer "This form is not open yet". `NOTION_TOKEN` stays read-only and
is not used here.

### Spam and limits

A hidden field and a minimum fill time (3 seconds) drop most bots without telling them. There is no
rate limit yet, because these forms do not use the I2II database.

## Not built yet

- Taking the ₹499 application fee online. Applicants are told the team will email them about it.
- Emails to applicants; the team follows up from Notion.

## Writing challenges

Each cohort lists outcome challenges, not solutions: the result we want, phrased as "What can we
design so …?". Naming a solution ("learning in Indian languages") turns innovation into engineering.
Use a number only when it has a source on the page.

`opportunities` is the place for concrete openings. Link a source for any fact in them.
