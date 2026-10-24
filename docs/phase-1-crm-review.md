# Phase 1 — CRM databases review

**Date:** 2026-10-24 · Follows [phase-0-audit.md](phase-0-audit.md)

Four CRM databases and a guide page were added to the workspace:

- Organizations CRM
- People & Contacts
- Prospects & Relationship Pipeline
- Interactions & Follow-ups
- CRM Home & Operating Guide (page)

All four databases are empty.

## Verdict

The structure is solid:

- Owners are person properties.
- Every database has an auto ID.
- Prospects uses the exact 8 pipeline stages.
- People & Contacts keeps **Public Profile Consent** separate from **Contact Permission**.
- Interactions has a Visibility field.
- The operating guide is good.

**Decision:** these 4 become the canonical CRM. I applied additive, reversible fixes; nothing that held data was deleted.

## Applied today

| Database          | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All four          | Relations made **two-way**. Organization, Person and Prospect pages now show their linked interactions, prospects and people.                                                                                                                                                                                                                                                                                                                                |
| Prospects         | Renamed Opportunity → **Prospect** (title, ID). This avoids a clash with the _Opportunities & Grants_ directory. "Opportunity Type" was replaced by **Relationship Category**, which holds the 10 relationship categories. Added: Other People, Related Startup, Objective, Lead Source, Potential Impact, Expected Decision Date, Outcome, Closed/Paused Reason, CRM Tags, **Last Interaction** (rollup), Next Action Overdue, Days Since Last Interaction. |
| Interactions      | Opportunity → **Prospect**. Added a Follow-up type, **Follow-up Status** (Open / Done / Not Needed), Decisions, Source/Attachment, and a Follow-up Overdue formula.                                                                                                                                                                                                                                                                                          |
| People & Contacts | Added: Startups (founders/team), Display Name, Headline, Short Bio, **Publish Contact Consent**, Consent Recorded On, **Normalized Email** (for duplicate checks), **Possible Duplicate Of**, Team Formation Interest, CRM Tags.                                                                                                                                                                                                                             |
| Organizations     | Organization Type changed to **multi-select** with 16 types. Added: Startups, Primary Contact (relation), Aliases, Description, Logo, Slug, Operating Regions, Public Contact URL, **Listing Status**, Data Source, Reverification Due, CRM Tags, Last Interaction (rollup).                                                                                                                                                                                 |
| Startup Directory | Gained reverse relations: Organization, Founders & Team, CRM Prospects. _These are team-only links and the public projection must exclude them._                                                                                                                                                                                                                                                                                                             |

**New views:**

- Prospects: My Prospects · Overdue Next Actions · Due This Week · High Priority · Stale Relationships
- Interactions: Overdue Follow-ups · Upcoming Follow-ups (7 days)
- Organizations: Recently Updated · Needs Reverification
- People: Awaiting Review · Do Not Contact

The view API can't filter on formula or rollup values. To get a hard 30-day cut-off on **Stale Relationships**, add `Days Since Last Interaction > 30` in the Notion UI.

## Needs approval (removes or merges something)

| #   | Change                                                                                                                                                                                                      | Why                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| A1  | **Archive the empty `Incubators` and `People & Mentors` databases.** Move Incubators' program fields into `Accelerator Programs`, renamed **Programs**, with Provider becoming a relation to Organizations. | There are now two org masters and two people masters. Both old databases are empty, so archiving loses nothing.                   |
| A2  | Rename `Organizations CRM` → **Organizations** and `People & Contacts` → **People**                                                                                                                         | They are the masters for the directory too, not just the CRM. Public exposure goes through the projection, never Notion directly. |
| A3  | Drop text fields superseded today: Orgs `Primary Contact Name/Email`; Prospects `Last Contacted`; Interactions `Follow-up Required`                                                                         | Each has been replaced by a relation, rollup or status. Keeping both invites drift.                                               |
| A4  | Remove the **"Submit an Opportunity" form on Prospects**                                                                                                                                                    | It's a public intake into a private CRM database. Public "suggest an opportunity" should write to Opportunities & Grants.         |
| A5  | Move the 4 CRM databases into a **restricted teamspace** (Notion UI only)                                                                                                                                   | Internal Notes, phones, emails and outreach history must be team-only.                                                            |
| A6  | **Affiliations** database: defer                                                                                                                                                                            | For now, People → Organization plus Position covers it. Add Affiliations when role history or multiple roles are needed.          |

## Next steps

1. **You:** approve A1–A5, and do A5 in the Notion UI.
2. **Me:**
   - Apply A1–A4.
   - Seed Taxonomy v1, then replace the 9 separate Sectors/Expertise lists with relations to it.
   - Split Listing Status from availability across the directory databases.
   - Build the forms (§5.5 of the audit).
3. **Me (repo):**
   - Scaffold the pnpm/Next.js monorepo: Notion schema map (server-only), sync worker (Notion → Postgres projection), Supabase schema, CI.
   - First public route: Organizations directory, showing Published + consented records only.

## Update: approvals applied (2026-10-24)

- **A5:** The whole Incubator.in workspace page, with all 15 databases, the CRM guide and the archive, now lives in the **Incubator** teamspace under Teamspace Home. Relations and views were kept.
- **A1:**
  - `Incubators` and `People & Mentors` were moved to the _Archive — Deprecated Databases_ page. They are kept, not deleted.
  - `Accelerator Programs` was renamed **Programs**. It gained Provider (a relation to Organizations), Startups, Program Type, Application Window, Program URL and Last Application Check. The old text `Provider` field was dropped.
- **A2:** `Organizations CRM` → **Organizations**; `People & Contacts` → **People**.
- **A3:** Dropped Orgs `Primary Contact Name/Email`, Prospects `Last Contacted` and Interactions `Follow-up Required`. All were empty.
- **A4:** The Prospects "Submit an Opportunity" form is **closed** and renamed. Notion's API can't delete views, so delete it in the UI if you want it gone.
- The workspace page's database list was updated to match.

**Still manual:** in the teamspace settings, set access to **Closed or Private**, so other workspace members can't join and read the CRM.
