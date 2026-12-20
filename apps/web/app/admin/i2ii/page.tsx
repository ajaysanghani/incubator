import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ADMIN_PAGE_SIZE,
  AdminIdeaQuery,
  INDIAN_STATES,
  INDUSTRY_CATEGORIES,
  SUBMISSION_STATUSES,
  VENTURE_STAGES,
} from '@incubator/core';
import {
  AdminHeader,
  control,
  FilterSelect,
  formatDate,
  Pager,
  queryString,
} from '@/components/admin/ui';
import { requireAdmin } from '@/lib/i2ii/admin-auth';
import { getDb } from '@/lib/i2ii/db';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Ideas' };

const FUNNEL = [
  ['i2ii_page_view', 'Page views'],
  ['idea_form_started', 'Forms started'],
  ['idea_form_completed', 'Ideas sent'],
  ['payment_initiated', 'Checkouts opened'],
  ['payment_success', 'Guides sold'],
  ['guide_downloaded', 'Downloads'],
] as const;

export default async function IdeasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireAdmin();
  const filters = AdminIdeaQuery.parse(await searchParams);
  const db = await getDb();
  const [{ rows, total }, summary] = await Promise.all([
    db.adminSubmissions(filters, ADMIN_PAGE_SIZE, (filters.page - 1) * ADMIN_PAGE_SIZE),
    db.adminSummary(),
  ]);

  return (
    <>
      <AdminHeader admin={admin} current="ideas" />
      <h1 className="text-2xl font-bold">Ideas</h1>
      <dl aria-label="Last 30 days" className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {FUNNEL.map(([name, label]) => (
          <div key={name}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-xl font-semibold">{summary.events[name] ?? 0}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 text-sm text-muted">Last 30 days</p>

      <form className="mt-6 grid gap-3 rounded-xl bg-white p-4 ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-medium">
          Name, email, idea or reference
          <input name="q" type="search" defaultValue={filters.q} className={control} />
        </label>
        <FilterSelect
          name="status"
          label="Status"
          options={SUBMISSION_STATUSES}
          value={filters.status}
        />
        <FilterSelect
          name="category"
          label="Industry"
          options={INDUSTRY_CATEGORIES}
          value={filters.category}
        />
        <FilterSelect
          name="stage"
          label="Venture stage"
          options={VENTURE_STAGES}
          value={filters.stage}
        />
        <label className="text-sm font-medium">
          City
          <input name="city" defaultValue={filters.city} className={control} />
        </label>
        <FilterSelect name="state" label="State" options={INDIAN_STATES} value={filters.state} />
        <FilterSelect
          name="guide"
          label="Guide"
          options={[
            ['bought', 'Bought'],
            ['not_bought', 'Not bought'],
          ]}
          value={filters.guide}
        />
        <div className="flex items-end gap-4">
          <button className="min-h-10 rounded-md bg-brand px-4 text-sm font-semibold text-white">
            Apply filters
          </button>
          <Link href="/admin/i2ii" className="py-2 text-sm text-brand underline">
            Clear
          </Link>
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p>{total === 1 ? '1 idea' : `${total} ideas`}</p>
        {admin.role === 'admin' && (
          <a
            href={`/admin/i2ii/export${queryString({ ...filters, type: 'ideas' })}`}
            className="font-semibold text-brand underline"
          >
            Export to CSV
          </a>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-8 text-center text-muted ring-1 ring-line">
          No ideas match. Clear the filters to see everything.
        </p>
      ) : (
        <div
          role="region"
          aria-label="Ideas table"
          tabIndex={0}
          className="mt-3 overflow-x-auto rounded-xl bg-white ring-1 ring-line"
        >
          <table className="w-full min-w-[64rem] text-left text-sm">
            <thead className="border-b border-line">
              <tr>
                {['Idea', 'Person', 'Place', 'Stage', 'Team', 'Needs', 'Guide', 'Status'].map(
                  (h) => (
                    <th key={h} scope="col" className="px-3 py-2 font-semibold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="max-w-56 px-3 py-3">
                    <Link
                      href={`/admin/i2ii/${s.id}`}
                      className="font-semibold text-brand underline"
                    >
                      {s.idea_name}
                    </Link>
                    <br />
                    {s.industry_category}
                    <br />
                    <span className="text-muted">
                      {s.reference_number}, {formatDate(s.created_at)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {s.full_name}
                    <br />
                    <span className="text-muted">{s.email}</span>
                    {s.guardian_consent !== 'not_required' && (
                      <p className="font-medium text-amber-800">
                        Under 18, guardian {s.guardian_consent}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {s.city}, {s.state}
                  </td>
                  <td className="px-3 py-3">{s.venture_stage}</td>
                  <td className="px-3 py-3">{s.team_status ?? 'Not given'}</td>
                  <td className="max-w-52 px-3 py-3">
                    {s.support_needed.join(', ') || 'Not given'}
                  </td>
                  <td className="px-3 py-3">{s.guide_bought ? 'Bought' : 'No'}</td>
                  <td className="px-3 py-3 font-medium">{s.submission_status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        path="/admin/i2ii"
        filters={filters}
        page={filters.page}
        total={total}
        size={ADMIN_PAGE_SIZE}
      />
    </>
  );
}
