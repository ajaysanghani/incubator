import { AdminIdeaQuery, AdminPurchaseQuery } from '@incubator/core';
import { currentAdmin } from '@/lib/i2ii/admin-auth';
import { toCsv } from '@/lib/i2ii/csv';
import { getDb, type AdminPurchaseRow, type AdminSubmissionRow } from '@/lib/i2ii/db';

export const runtime = 'nodejs';

const MAX_ROWS = 10_000;

const IDEA_COLUMNS = [
  'reference_number',
  'created_at',
  'submission_status',
  'full_name',
  'email',
  'mobile',
  'city',
  'state',
  'age_group',
  'current_profile',
  'guardian_consent',
  'guardian_name',
  'guardian_email',
  'idea_name',
  'idea_description',
  'problem_statement',
  'target_audience',
  'beneficiaries',
  'proposed_solution',
  'venture_stage',
  'industry_category',
  'revenue_model',
  'team_status',
  'capabilities_needed',
  'support_needed',
  'expectations',
  'consent_marketing',
  'guide_bought',
] as const satisfies readonly (keyof AdminSubmissionRow)[];

const PURCHASE_COLUMNS = [
  'created_at',
  'purchased_at',
  'customer_name',
  'email',
  'mobile',
  'product_code',
  'payment_status',
  'amount_inr',
  'payment_id',
  'payment_order_id',
  'failure_reason',
  'downloads',
  'idea_submitted',
] as const satisfies readonly (keyof AdminPurchaseRow | 'amount_inr')[];

export async function GET(request: Request) {
  const admin = await currentAdmin();
  if (admin?.role !== 'admin') return new Response('Not allowed', { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const type = params.type === 'purchases' ? 'purchases' : 'ideas';
  const db = await getDb();
  let csv: string;
  if (type === 'ideas') {
    const { rows } = await db.adminSubmissions(AdminIdeaQuery.parse(params), MAX_ROWS, 0);
    csv = toCsv(rows, IDEA_COLUMNS);
  } else {
    const { rows } = await db.adminPurchases(AdminPurchaseQuery.parse(params), MAX_ROWS, 0);
    csv = toCsv(
      rows.map((row) => ({ ...row, amount_inr: row.amount / 100 })),
      PURCHASE_COLUMNS,
    );
  }
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="i2ii-${type}-${date}.csv"`,
      'cache-control': 'private, no-store',
    },
  });
}
