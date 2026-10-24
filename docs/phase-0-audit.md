# Incubator.in — Phase 0 Audit

**Date:** 2026-10-24 · **Status:** Awaiting approval · **Changes made so far:** none (read-only audit)

Scope: the `ajaysanghani/incubator` repo, the Notion workspace _Incubator.in — Startup Ecosystem Workspace_ and its 11 databases, and the Organization / Contacts databases elsewhere in Notion.

---

## TL;DR

1. **The workspace is a schema shell. All 11 databases have 0 records**, and the forms ask for nothing but a title. The repo holds only a README. That makes now the cheapest moment to fix the structure: no data needs migrating, so nothing can be lost.
2. **Main structural gaps:**
   - There is no Organizations master. Provider, organizer and organization are free-text fields in 5 databases.
   - There are 6 competing sector vocabularies.
   - Review status is mixed into the same field as "open / closed" application state.
   - Owners and reviewers are stored as text, not as Notion people, so a "My prospects" view isn't possible.
   - Private emails sit in databases that feed public listings.
   - None of the CRM databases exist yet.
3. **Recommendation:**
   - Reuse databases by renaming them: Incubators → **Organizations**, Accelerator Programs → **Programs**.
   - Add 3 databases: **Affiliations**, **Prospects** and **Interactions**.
   - Make Startup Taxonomy the single controlled vocabulary.
   - Keep the Ajay Dashboard Organization / Contacts databases separate. They are a personal and 10xGrowth CRM.
4. **Architecture:**
   - Notion remains the system of record for curated directory content and the early CRM.
   - Postgres (Supabase) holds accounts, roles, audit and sync logs, a public search projection that can be rebuilt from Notion, and the future team-formation work.

---

## 1. Existing architecture assessment

| Area                     | Finding                                                                                                                                                                                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repo                     | Empty: one `README.md` on `main`. No stack, CI or env exists yet, so this is greenfield.                                                                                                 |
| Sibling repo `sevapremi` | pnpm monorepo: Next.js 15.5, React 19, Tailwind 3, Zod, Drizzle 0.45, Supabase, Playwright + axe. These are proven conventions with the same owner, so reusing them is recommended (§6). |
| Notion workspace page    | Already defines good principles: publish only approved records, collect minimal data, and follow New → Triage → Verify → Approved → Published. Lists 9 intended forms.                   |
| Notion forms             | 3 exist (Startup, Incubator, Credits & Perks). **Each asks only for a title.** The other 6 listed on the workspace page don't exist.                                                     |
| Notion views             | Each database has only its default table view. None of the operational views exist.                                                                                                      |

## 2. Notion database inventory

| #   | Database                     | Records | Title property    | Relations             | Forms    | Notable properties                                                                                                                                                                                                                          |
| --- | ---------------------------- | ------- | ----------------- | --------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Startup Directory            | 0       | Startup           | → Taxonomy            | 1 (stub) | Auto ID; Stage; Business Model; Other Categories (multi-select, 13 options); Primary Category (text); Subcategory Path (text); **Founder Contact (email)**; Consent to Publish; Listing Status; Last Verified; Reverification Due; lat/long |
| 2   | Startup Taxonomy             | 0       | Category Node     | self (Parent / Child) | —        | Stable Key, Slug, Level, Full Path, Sector (select, 8 options), Status, Version, Steward                                                                                                                                                    |
| 3   | Incubators                   | 0       | Incubator         | → Startup Directory   | 1 (stub) | Mixes **organization** fields (Address, City, Website, Contact Email) with **program** fields (Application Status / Window / URL, Program Type, Stage Fit, Funding / Benefits); Organization (text)                                         |
| 4   | Accelerator Programs         | 0       | Program           | none                  | —        | Provider (text); Cohort Start; Deadline; Status mixes New/Reviewing with Open/Upcoming/Closed                                                                                                                                               |
| 5   | Startup Credits & Perks      | 0       | Offer             | none                  | 1 (stub) | Provider (text); Offer Status mixes review steps with Available/Expired; Expiry                                                                                                                                                             |
| 6   | Opportunities & Grants       | 0       | Opportunity       | none                  | —        | Provider (text); Type includes "Investor Program" and "Fellowship", which overlap with Programs; Status mixed as above                                                                                                                      |
| 7   | People & Mentors             | 0       | Profile           | none                  | —        | Role, Expertise, Sectors (all multi-select); one **Contact Email**; Consent to Publish; Profile Status                                                                                                                                      |
| 8   | Events                       | 0       | Event             | none                  | —        | Organizer (text); Status includes "Completed", which the end date could derive                                                                                                                                                              |
| 9   | Contributions & Corrections  | 0       | Submission        | none                  | —        | Target Record / URL (text); Submitter Email; Reviewer (text)                                                                                                                                                                                |
| 10  | Member & Connection Requests | 0       | Request           | none                  | —        | Email; Private Notes; Consent to Contact; Privacy Notice Accepted; Assigned To (text)                                                                                                                                                       |
| 11  | Sources & Verification       | 0       | Source / Evidence | none                  | —        | Related Record URL (text); Confidence; Recheck Due; Verified By (text)                                                                                                                                                                      |

**Owner-style fields are text in all 11 databases** (Owner, Reviewed By, Reviewer, Steward, Verified By, Assigned To).

### Organization / Contacts databases outside the workspace

| Database                      | Location           | Records                 | Assessment                                                                                                                                                                                                                                                                 | Recommendation                                                                                                                         |
| ----------------------------- | ------------------ | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 🏨 Organization               | Ajay Dashboard     | 78                      | Mostly 10xGrowth clients and prospects (e.g. Google, Jio, Icertis, Yulu). Only a few are relevant to the ecosystem (e.g. Mumbai University Incubator, NMIMS Design School). No type, consent or verification fields. Related to Contacts, Master Tags and Product/Service. | **Keep separate.** Don't link it. If you want, a reviewed one-off import of the ecosystem-relevant orgs later, tagged with provenance. |
| 👨🏿‍🤝‍👨🏾 Contacts                   | Ajay Dashboard     | 282 (5 duplicate names) | A personal relationship CRM tied to 10xGrowth Conversations, Demo, Calendar and Connections. No consent to publish or contact.                                                                                                                                             | **Keep separate.** Linking it would couple Incubator.in to a personal CRM and carry contacts across without their consent.             |
| Global Organizations          | Project Seva Premi | small                   | Name / Website / Tags / Global Outcomes. Belongs to the SevaPremi project.                                                                                                                                                                                                 | Separate.                                                                                                                              |
| Organizations (2021)          | 10x Partners       | legacy                  | A partner list from 2021.                                                                                                                                                                                                                                                  | Separate; ignore.                                                                                                                      |
| Private Contacts — RESTRICTED | JV Sammelan        | —                       | Belongs to another project and is marked restricted. **Not opened.**                                                                                                                                                                                                       | Out of scope.                                                                                                                          |

## 3. Duplication and reuse analysis

### 3.1 No canonical Organizations

The same real-world entity (e.g. an IIT incubator that also runs an accelerator, offers perks and hosts events) would today be typed in as free text up to five times:

| Database               | Field                               |
| ---------------------- | ----------------------------------- |
| Incubators             | `Organization` (text) and the title |
| Accelerator Programs   | `Provider`                          |
| Credits & Perks        | `Provider`                          |
| Opportunities & Grants | `Provider`                          |
| Events                 | `Organizer`                         |

→ Use one Organizations master and turn every one of these fields into a relation.

### 3.2 Taxonomy fragmentation (6 vocabularies)

| Where                                           | Options                                                                                                                                               |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Taxonomy `Sector` (select)                      | Technology, Agriculture & Food, Industry & Manufacturing, Commerce & Services, Mobility & Infrastructure, Community & Impact, Creative Economy, Other |
| Startup `Other Categories`                      | AI, SaaS, Climate, Health, Education, Fintech, Agriculture, Manufacturing, Commerce, Mobility, Social Impact, Creative Economy, Other                 |
| Incubators / Accelerators / People `Sectors`    | AI, SaaS, Climate, Health, Education, Fintech, Agriculture, Other                                                                                     |
| Opportunities `Sectors`                         | the same, **minus SaaS**                                                                                                                              |
| Startup `Primary Category` / `Subcategory Path` | free text                                                                                                                                             |
| People `Expertise`                              | Product, Technology, Sales, Finance, Legal, People, Impact, Fundraising                                                                               |

Stage values also differ between databases. Startups use Idea / Validation / MVP / Early Revenue / Growth / Scaling. Incubators and Accelerators use Revenue instead of Early Revenue, and have no Scaling. Perks have no Validation.

→ Make **Startup Taxonomy** the only controlled vocabulary, with a `Facet` field (§5.2), and replace every `Sectors` / `Other Categories` / `Expertise` multi-select with a relation to it. Keep Stage and Organization Type as **one shared select definition** each. They are small, fixed enums, not hierarchies. **The Taxonomy database itself is empty and needs a v1 seed.**

### 3.3 Status vocabularies conflate two things

Several databases put review progress (New → Published) and real-world state (Open / Closed / Expired / Completed) into one field. For example, a program cannot be both "Published" and "Closed". → Split them into:

- **`Listing Status`** (review progress, the same everywhere): New · Reviewing · Needs Clarification · Approved · Published · Rejected
- **`Availability`** (only where relevant): Open · Rolling · Upcoming · Closed · Expired · Unknown

### 3.4 Incubators vs Programs vs Opportunities

| Concept     | Lives in                                                              | Rule                                                                              |
| ----------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Provider    | **Organizations**                                                     | Who runs it                                                                       |
| Program     | **Programs**                                                          | A recurring, named initiative with intakes (incubation, acceleration, fellowship) |
| Cohort      | `Cohort Start` on Programs for now; a **Cohorts** database in Phase 4 | A specific edition                                                                |
| Application | Phase 4 **Applications** database                                     | A startup × program/opportunity attempt                                           |
| Opportunity | **Opportunities & Grants**                                            | Deadline-bound funding, competitions, challenges, schemes                         |
| Perk        | **Credits & Perks** (kept separate)                                   | It has its own lifecycle (offer terms, expiry)                                    |

Incubators currently mixes the provider (organization) with its program. Since the database is empty, the fix is cheap: rename it to Organizations and move the program fields to Programs. Organization Type then becomes a multi-select that includes Incubator, so the public "Incubators" page is a filtered view.

### 3.5 People, contacts and privacy

- `Founder Contact` (email) on **Startup Directory** puts private data in a public-facing listing database. → Move it to a private People field.
- People has one `Contact Email`, so public and private contact details can't be separated, and there is only one consent flag. → Split into **Consent to publish profile** and **Consent to publish contact**, plus a **Contact permission** field.
- People has no link to organizations or startups. → Add **Affiliations**. It handles multiple affiliations and role changes over time, and Notion relations can't carry a role or dates themselves.
- There are no duplicate-detection fields. → Add a normalised-email formula, a profile URL, and a `Possible Duplicate Of` self-relation for human review.
- The "Join as mentor" form should land in **Member & Connection Requests**, not People. A reviewer then creates or links the People record after a duplicate check, so the master stays clean.

## 4. Proposed entity-relationship model

```mermaid
erDiagram
    ORGANIZATION ||--o{ AFFILIATION : has
    PERSON ||--o{ AFFILIATION : holds
    STARTUP |o--o{ AFFILIATION : "founders/team"
    STARTUP }o--o| ORGANIZATION : "may be incorporated as"
    ORGANIZATION ||--o{ PROGRAM : runs
    PROGRAM }o--o{ STARTUP : "participants (Phase 4: via APPLICATION)"
    ORGANIZATION ||--o{ OPPORTUNITY : offers
    ORGANIZATION ||--o{ PERK : provides
    ORGANIZATION }o--o{ EVENT : organizes
    TAXONOMY ||--o{ TAXONOMY : "parent/child"
    TAXONOMY }o--o{ STARTUP : classifies
    TAXONOMY }o--o{ ORGANIZATION : classifies
    TAXONOMY }o--o{ PERSON : "expertise/skills/interests"
    TAXONOMY }o--o{ PROGRAM : classifies
    PROSPECT }o--o| ORGANIZATION : about
    PROSPECT }o--o{ PERSON : involves
    PROSPECT }o--o| STARTUP : "related to"
    INTERACTION }o--o| PROSPECT : advances
    INTERACTION }o--o{ PERSON : with
    INTERACTION }o--o{ ORGANIZATION : with
    CONTRIBUTION }o--o| STARTUP : targets
    CONTRIBUTION }o--o| ORGANIZATION : targets
    SOURCE }o--o{ STARTUP : verifies
    SOURCE }o--o{ ORGANIZATION : verifies
    REQUEST }o--o| PERSON : "resolved to"
```

Phase 5 entities (Team Opportunity, Role Need, Opt-in, Introduction) are deliberately **not** modelled in Notion. They need row-level privacy and belong in Postgres (§6). The groundwork is laid now through People (Skills, Interests, Availability, Team-formation interest) and Startups (Team Needs).

## 5. Proposed Notion changes

Legend: **R** = reuse as is · **E** = extend · **N** = new · **Rn** = rename and restructure. Nothing will be deleted; superseded properties are removed only once confirmed empty, and every database is currently empty.

### 5.1 Directory databases

| Database                            | Action | Changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Incubators → **Organizations**      | **Rn** | Add: Org ID, Slug, Aliases, **Organization Type** (multi-select: Startup, Incubator, Accelerator, Investor, VC Firm, Angel Network, University, Educational Institution, Government Body, Corporate, Nonprofit, Industry Association, Service Provider, Other), Logo, Sectors → Taxonomy, HQ State (select of all 36 states/UTs), Operating Regions, Data Source (select), Relationship Owner (person), CRM Tags, Reverification Due, Created / Updated. Rename Contact Email → **Public Contact Email** (shared or generic inboxes only). Move Application * / Program * / Stage Fit / Funding to Programs. Drop the redundant `Organization` text. Linked Startup(s) → Startups. |
| Accelerator Programs → **Programs** | **Rn** | Provider → relation to Organizations. **Program Type** (Pre-incubation, Incubation, Acceleration, Fellowship, Bootcamp, Corporate Innovation, Government Program). Split Status into Listing Status + Availability. Sectors → Taxonomy. Add Program ID, Slug, Startups relation, Stage Fit (shared enum), the fields moved from Incubators.                                                                                                                                                                                                                                                                                                                                        |
| Startup Directory                   | **E**  | Add: Slug, Organization (optional relation), Incorporation Status (Informal / Registered / DPIIT-recognised), Programs (relation), Affiliations (founders/team), Team Needs (Taxonomy Skill facet + text, future), Relationship Owner (person). Replace Other Categories / Primary Category / Subcategory Path with Taxonomy relations (Primary + All). Expand State to all 36. **Remove Founder Contact.** Owner and Reviewed By → person. Coordinates kept internal; publish city-level only.                                                                                                                                                                                    |
| People & Mentors → **People**       | **E**  | Add: Person ID, Preferred Display Name, Headline, Skills / Interests / Expertise / Sectors → Taxonomy, Affiliations, Public Contact URL, **Private Email**, **Private Phone**, **Contact Permission** (Open / Intro only / Do not contact), **Consent: publish profile** (existing) + **Consent: publish contact** (new) + Consent Date, Normalised Email (formula), Possible Duplicate Of (self), Relationship Owner (person), Source, Last Verified, Team-formation Interest (Not interested / Open / Actively looking), Preferences.                                                                                                                                            |
| Opportunities & Grants              | **E**  | Provider → Organizations; Related Program (relation); split Status; Sectors → Taxonomy; ID, Slug.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Startup Credits & Perks             | **E**  | Provider → Organizations; split Offer Status into Listing Status + Availability; ID, Slug.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Events                              | **E**  | Organizer → Organizations (+ People); Listing Status (drop "Completed"; derive it from End); Sectors → Taxonomy; ID, Slug.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Startup Taxonomy                    | **E**  | Add **Facet** (Sector, Industry, Subsector, Startup Category, Expertise, Skill, Interest Area, Impact Area). Make `Sector` a derived root instead of a separate select. **Seed taxonomy v1.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### 5.2 Governance databases

| Database                     | Action | Changes                                                                                                                                                   |
| ---------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Contributions & Corrections  | **E**  | Keep Target URL; add optional relations to each target database; Reviewer → person.                                                                       |
| Member & Connection Requests | **E**  | Add Person relation (once matched or created); Request Type gains **Team Formation Interest** and **Join as Mentor / Contributor**; Assigned To → person. |
| Sources & Verification       | **E**  | Add relations to Startups, Organizations, People, Programs, Opportunities; Verified By → person.                                                          |

### 5.3 New CRM databases (team-only)

| Database         | Key fields                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Affiliations** | Person, Organization _or_ Startup, Affiliation Type (Founder, Co-founder, Employee, Advisor, Mentor, Investor, Board, Faculty, Partner, Other), Designation, Start, End, Is Current (formula), Public?, Source                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Prospects**    | Prospect ID, Opportunity Name, **Prospect Type** (Startup onboarding · Incubator partnership · Investor engagement · Mentor engagement · Talent community · Customer discovery · Institutional partnership · Government engagement · Service-provider partnership · Ecosystem collaboration), Organization, People, Startup, Objective, Relationship Owner (person), **Pipeline Stage** (Identified · To Research · Ready to Approach · Contacted · In Conversation · Committed / Converted · Nurture / Later · Closed / Not Proceeding), Priority, Lead Source, Potential Impact, Potential Value (optional), Last Interaction (rollup), Next Action, Next Action Date, Expected Decision Date, Outcome, Closed / Paused Reason, CRM Tags, Notes, Is Overdue (formula) |
| **Interactions** | Activity ID, Type (Email · Call · Meeting · Introduction · Event · Message · Follow-up · Other), Date/time, People, Organizations, Prospect, Startup, Owner (person), Summary, Decisions, Commitments, Next Action, Due Date, Done, Visibility (Team / Restricted), Source / attachment link                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

CRM Tags (Warm Introduction, High Priority, Potential Mentor, Strategic Partner, Follow-up Needed, Community Champion) is **one shared multi-select definition** on Organizations, People and Prospects. It is kept separate from the controlled taxonomy and from private notes.

### 5.4 Views

| View                             | Database                 | Filter / layout                        |
| -------------------------------- | ------------------------ | -------------------------------------- |
| New submissions                  | all directory databases  | Listing Status = New                   |
| Needs verification               | all directory databases  | Reviewing / Needs Clarification        |
| Published                        | all directory databases  | Published + Consent                    |
| Listings needing reverification  | all directory databases  | Reverification Due ≤ today             |
| Recently updated organizations   | Organizations            | Updated in the last 14 days            |
| People awaiting review           | People                   | Profile Status ∈ New / Reviewing       |
| Prospects by stage               | Prospects                | Board, grouped by Pipeline Stage       |
| My prospects                     | Prospects                | Owner = me                             |
| High-priority relationships      | Prospects                | Priority = High, not closed            |
| Inactive relationships           | Prospects                | Last Interaction > 60 days, not closed |
| Overdue follow-ups               | Interactions + Prospects | Due < today, not done                  |
| Upcoming follow-ups              | Interactions + Prospects | Due in the next 7 days                 |
| Team formation interest (future) | People / Requests        | Interest ≠ Not interested              |

### 5.5 Forms (fields limited to what each audience should see)

| Form                             | Writes to                    | Exists?                                   |
| -------------------------------- | ---------------------------- | ----------------------------------------- |
| Submit a startup                 | Startup Directory            | Stub; fill in fields                      |
| Submit an organization           | Organizations                | Stub ("Add an incubator"); fill in fields |
| Submit credits / perks           | Credits & Perks              | Stub; fill in fields                      |
| Join as mentor / contributor     | Member & Connection Requests | New                                       |
| Suggest an opportunity           | Opportunities & Grants       | New                                       |
| Submit an event                  | Events                       | New                                       |
| Submit a correction              | Contributions & Corrections  | New                                       |
| Team-formation interest (future) | Member & Connection Requests | New                                       |

Every form includes a privacy notice and the relevant consent checkboxes. None of them asks for documents, IDs or confidential pitch material.

## 6. Data ownership and sync architecture

| Entity                                                                                                | System of record (Phases 1–3)          | Notes                                                                                   |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------- |
| Directory: Organizations, Startups, People profiles, Programs, Opportunities, Perks, Events, Taxonomy | **Notion**                             | Curated by the ops team in Notion                                                       |
| CRM: Prospects, Interactions, Affiliations                                                            | **Notion** (restricted teamspace)      | Moves to Postgres if volume or permissions outgrow Notion                               |
| Public read model / search index                                                                      | **Postgres** (a projection)            | Pulled from Notion; contains only Published + consented fields; rebuildable at any time |
| Website submissions                                                                                   | **Postgres** intake → pushed to Notion | Idempotent: `External ID` = submission UUID, checked before create                      |
| Users, roles, sessions                                                                                | **Supabase Auth + Postgres**           | Roles: Visitor, Member, Contributor, Reviewer, CRM Team, Admin                          |
| Audit log, sync runs/errors, consent ledger                                                           | **Postgres**                           | Append-only                                                                             |
| Team formation: needs, opt-ins, matches, introductions                                                | **Postgres only**                      | Needs per-row privacy that Notion can't provide                                         |

**How the sync works**

Notion → Postgres:

- An incremental pull runs every 10–15 minutes, using a `last_edited_time` cursor.
- A full reconciliation runs nightly.
- Each row is upserted on `notion_page_id`, and the sync tracks `synced_at` and a content hash.
- `sync_runs` and `sync_errors` tables back an admin "Sync health" page, with a retry for each error.

Rate limiting:

- Requests are throttled to Notion's ~3 per second average.
- On a 429 response, it backs off and honours `Retry-After`.
- Pagination is 100 items per page. Relations with more than 25 items are fetched through the property endpoint.

Database IDs and property names live in a server-only mapping file and never reach the client. Public pages never embed Notion views; they are served from the read model.

**Repo stack (proposal):** a pnpm workspace following the sevapremi conventions:

- `apps/web`: Next.js App Router, Tailwind, shadcn/ui
- `packages/notion`: the sync client and schema map
- `packages/db`: Drizzle schema for Supabase
- `packages/validators`: shared Zod schemas
- Vercel for deployment, and GitHub Actions for CI: lint, typecheck, Vitest, Playwright + axe

## 7. Risks

| Risk                                                                                                    | Mitigation                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Notion has no unique constraints or transactions, so retries can create duplicates                      | Use External ID / Slug, query before create, keep an idempotency-key table in Postgres                                                                                                                      |
| Notion API limits (~3 requests/s, 100 per page, 25 relation items inline) make live public queries slow | Serve everything public from the Postgres projection; never query Notion on a page request                                                                                                                  |
| Two sources of truth drift apart                                                                        | The ownership table above. Postgres directory tables are a read-only projection, so Notion always wins for directory and CRM data.                                                                          |
| Privacy (India **DPDP Act 2023**): consent, purpose limitation, erasure                                 | Separate consents, private fields excluded from the projection, a consent ledger, correction and deletion workflows, a retention policy (e.g. purge requests and interactions after N months when inactive) |
| CRM databases are visible to anyone with workspace access                                               | Put CRM databases in a restricted teamspace; give guests no access; never share CRM pages publicly                                                                                                          |
| Person properties require Notion members                                                                | CRM team members need Notion seats, or ownership stays text (and "My prospects" is lost)                                                                                                                    |
| Relation pickers can't be filtered by Facet everywhere                                                  | Use one relation property per facet if needed (e.g. Skills, Expertise, Sectors), each pointing to Taxonomy                                                                                                  |
| The personal Contacts database gets mixed in                                                            | Keep it separate. Any import is opt-in, reviewed and tagged with provenance.                                                                                                                                |
| Notion forms have limited validation and no conditional consent                                         | Use Notion forms only for internal or early intake; website forms (Zod plus server-side validation) become the main public path in Phase 3                                                                  |

## 8. Migration plan (after approval)

All databases are empty, so each step is a schema-only change that can be reversed.

1. **Snapshot.** Export the current schemas to `docs/notion-schema-snapshot/` so they can be rolled back.
2. **Taxonomy.** Add Facet and seed v1 (sectors → industries → subsectors, plus Expertise, Skills, Interest and Impact facets).
3. **Organizations.** Rename and restructure Incubators.
4. **Programs.** Rename Accelerator Programs and receive the program fields from Incubators.
5. **Create** Affiliations, Prospects and Interactions in a restricted CRM area.
6. **Relink.** Turn free-text Provider / Organizer fields into relations; point every sector-style field at the Taxonomy relation; change owner-style fields to people properties.
7. **Status split** (Listing Status + Availability) across all directory databases.
8. **Privacy fields.** Split People contacts and consents; remove Startup `Founder Contact`.
9. **Views and forms** (§5.4, §5.5).
10. **Repo scaffold.** Monorepo, Notion schema map, sync worker, Supabase schema, CI, `.env.example`, runbook.
11. **Demo data.** Realistic fictional records in a dev copy only, never in production databases.

## 9. Decisions needed

| #   | Decision                                                                                                        | Recommendation                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| D1  | Rename Incubators → Organizations and Accelerator Programs → Programs, rather than creating new databases       | **Rename** (reuses the existing databases, forms and the Startup relation)                        |
| D2  | Ajay Dashboard Organization / Contacts                                                                          | **Keep separate**; optional reviewed import later                                                 |
| D3  | Architecture split (§6): Notion for directory + CRM, Supabase for accounts, logs, projection and team formation | **Approve**; a new Supabase project, separate from SevaPremi                                      |
| D4  | CRM interface in Phase 2                                                                                        | **Notion-native first** (boards and views); in-app CRM screens later, read from the projection    |
| D5  | Remove `Founder Contact` from Startup Directory                                                                 | **Remove** (move it to People private fields)                                                     |
| D6  | Repo stack                                                                                                      | **Mirror the sevapremi conventions** (pnpm, Next 15, Tailwind, shadcn/ui, Zod, Drizzle, Supabase) |
| D7  | Notion seats for CRM team members (needed for people-type owners)                                               | Confirm who is on the team                                                                        |
