import type { Metadata } from 'next';
import Link from 'next/link';
import { ADMIN_PAGE_SIZE, AdminPurchaseQuery, getProduct } from '@incubator/core';
import { ActionForm } from '@/components/admin/ActionForm';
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
import { fixPurchase } from '../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Purchases' };

const STATUS_LABELS = {
  created: 'Not completed',
  failed: 'Failed',
  paid: 'Paid',
  refunded: 'Refunded',
} as const;

export default async function PurchasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await requireAdmin();
  const filters = AdminPurchaseQuery.parse(await searchParams);
  const { rows, total } = await (
    await getDb()
  ).adminPurchases(filters, ADMIN_PAGE_SIZE, (filters.page - 1) * ADMIN_PAGE_SIZE);
  const canEdit = admin.role === 'admin';

  return (
    <>
      <AdminHeader admin={admin} current="purchases" />
      <h1 className="text-2xl font-bold">Purchases</h1>
      <form className="mt-6 grid gap-3 rounded-xl bg-white p-4 ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-medium">
          Name, email or payment ID
          <input name="q" type="search" defaultValue={filters.q} className={control} />
        </label>
        <FilterSelect
          name="status"
          label="Payment"
          options={Object.entries(STATUS_LABELS)}
          value={filters.status}
        />
        <FilterSelect
          name="idea"
          label="Idea"
          options={[
            ['submitted', 'Shared an idea'],
            ['not_submitted', 'Has not shared an idea'],
          ]}
          value={filters.idea}
        />
        <div className="flex items-end gap-4">
          <button className="min-h-10 rounded-md bg-brand px-4 text-sm font-semibold text-white">
            Apply filters
          </button>
          <Link href="/admin/i2ii/purchases" className="py-2 text-sm text-brand underline">
            Clear
          </Link>
        </div>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p>
          {total === 1 ? '1 purchase' : `${total} purchases`}.{' '}
          <Link
            href="/admin/i2ii/purchases?status=paid&idea=not_submitted"
            className="text-brand underline"
          >
            Paid but no idea yet
          </Link>
        </p>
        {canEdit && (
          <a
            href={`/admin/i2ii/export${queryString({ ...filters, type: 'purchases' })}`}
            className="font-semibold text-brand underline"
          >
            Export to CSV
          </a>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-8 text-center text-muted ring-1 ring-line">
          No purchases match.
        </p>
      ) : (
        <div
          role="region"
          aria-label="Purchases table"
          tabIndex={0}
          className="mt-3 overflow-x-auto rounded-xl bg-white ring-1 ring-line"
        >
          <table className="w-full min-w-[60rem] text-left text-sm">
            <thead className="border-b border-line">
              <tr>
                {[
                  'Buyer',
                  'Product',
                  'Payment',
                  'Reference',
                  'Downloads',
                  'Idea',
                  ...(canEdit ? ['Fix'] : []),
                ].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line align-top">
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-3">
                    {p.customer_name}
                    <br />
                    <span className="text-muted">
                      {p.email}
                      <br />
                      {p.mobile}
                    </span>
                  </td>
                  <td className="px-3 py-3">{getProduct(p.product_code).name}</td>
                  <td className="px-3 py-3">
                    <span className="font-medium">{STATUS_LABELS[p.payment_status]}</span>, ₹
                    {p.amount / 100}
                    <br />
                    <span className="text-muted">
                      {formatDate(p.purchased_at ?? p.created_at)}
                      {p.failure_reason && (
                        <>
                          <br />
                          {p.failure_reason}
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {p.payment_id ?? 'No payment'}
                    <br />
                    <span className="text-muted">{p.payment_order_id}</span>
                  </td>
                  <td className="px-3 py-3">
                    {p.downloads}
                    {p.payment_status === 'paid' && !p.guide_email_sent_at && (
                      <p className="font-medium text-amber-800">Email not sent</p>
                    )}
                  </td>
                  <td className="px-3 py-3">{p.idea_submitted ? 'Shared' : 'Not yet'}</td>
                  {canEdit && (
                    <td className="px-3 py-3">
                      {p.payment_status !== 'refunded' && (
                        <ActionForm
                          action={fixPurchase.bind(null, p.id)}
                          button={p.payment_status === 'paid' ? 'Email new link' : 'Check payment'}
                        />
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        path="/admin/i2ii/purchases"
        filters={filters}
        page={filters.page}
        total={total}
        size={ADMIN_PAGE_SIZE}
      />
    </>
  );
}
