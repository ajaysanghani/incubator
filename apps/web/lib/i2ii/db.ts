import 'server-only';
import type { SubmissionStatus } from '@incubator/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readConfig } from './config';

/**
 * All data access goes through the `i2ii_*` SQL functions in supabase/migrations, so production
 * (Supabase) and tests (in-memory Postgres) run exactly the same queries.
 */
type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;

export interface Submission {
  id: string;
  reference_number: string;
  full_name: string;
  email: string;
  mobile: string;
  city: string;
  state: string;
  age_group: string;
  current_profile: string;
  guardian_name: string | null;
  guardian_email: string | null;
  guardian_consent: 'not_required' | 'pending' | 'confirmed' | 'declined';
  guardian_responded_at: string | null;
  idea_name: string;
  idea_description: string;
  problem_statement: string;
  target_audience: string[];
  beneficiaries: string | null;
  proposed_solution: string;
  venture_stage: string;
  industry_category: string;
  revenue_model: string | null;
  team_status: string | null;
  capabilities_needed: string | null;
  support_needed: string[];
  expectations: string | null;
  attachment_url: string | null;
  consent_marketing: boolean;
  submission_status: SubmissionStatus;
  created_at: string;
  updated_at: string;
}
export interface Purchase {
  id: string;
  submission_id: string | null;
  customer_name: string;
  email: string;
  mobile: string;
  product_code: string;
  amount: number;
  currency: string;
  payment_order_id: string | null;
  payment_id: string | null;
  payment_status: 'created' | 'failed' | 'paid' | 'refunded';
  failure_reason: string | null;
  purchased_at: string | null;
  guide_email_sent_at: string | null;
  created_at: string;
}
export interface PurchaseWithToken extends Purchase {
  download_token_reference: string;
}
export interface Activity {
  id: number;
  kind: string;
  body: string | null;
  actor: string;
  created_at: string;
}
export type AdminSubmissionRow = Submission & { guide_bought: boolean };
export type AdminPurchaseRow = Purchase & { idea_submitted: boolean; downloads: number };
export interface Page<T> {
  total: number;
  rows: T[];
}

export function createDb(rpc: Rpc) {
  const call = <T>(fn: string, args: Record<string, unknown> = {}) =>
    rpc(`i2ii_${fn}`, args) as Promise<T>;
  return {
    createSubmission: (p: object) =>
      call<{ id: string; referenceNumber: string; created: boolean }>('create_submission', { p }),
    getSubmission: (id: string) => call<Submission | null>('get_submission', { p_id: id }),
    setGuardianConsent: (id: string, confirmed: boolean) =>
      call<Submission['guardian_consent'] | null>('set_guardian_consent', {
        p_id: id,
        p_confirmed: confirmed,
      }),
    createPurchase: (p: object) => call<PurchaseWithToken>('create_purchase', { p }),
    attachOrder: (id: string, orderId: string) =>
      call<void>('attach_order', { p_id: id, p_order_id: orderId }),
    getPurchase: (id: string) => call<PurchaseWithToken | null>('get_purchase', { p_id: id }),
    getPurchaseByOrder: (orderId: string) =>
      call<PurchaseWithToken | null>('get_purchase_by_order', { p_order_id: orderId }),
    purchasesForEmail: (email: string) =>
      call<PurchaseWithToken[]>('purchases_for_email', { p_email: email }),
    markPaid: (orderId: string, paymentId: string, amount: number, currency: string) =>
      call<{ purchase: PurchaseWithToken; newlyPaid: boolean } | null>('mark_paid', {
        p_order_id: orderId,
        p_payment_id: paymentId,
        p_amount: amount,
        p_currency: currency,
      }),
    markFailed: (orderId: string, reason: string) =>
      call<void>('mark_failed', { p_order_id: orderId, p_reason: reason }),
    markRefunded: (paymentId: string) => call<void>('mark_refunded', { p_payment_id: paymentId }),
    recordGuideEmail: (id: string, sent: boolean) =>
      call<void>('record_guide_email', { p_id: id, p_sent: sent }),
    recordDownload: (id: string, status: 'issued' | 'unavailable') =>
      call<void>('record_download', { p_id: id, p_status: status }),
    beginWebhook: (eventId: string, type: string) =>
      call<boolean>('begin_webhook', { p_event_id: eventId, p_event_type: type }),
    finishWebhook: (eventId: string) => call<void>('finish_webhook', { p_event_id: eventId }),
    logActivity: (submissionId: string, kind: string, body: string | null, actor = 'system') =>
      call<void>('log_activity', {
        p_submission_id: submissionId,
        p_kind: kind,
        p_body: body,
        p_actor: actor,
      }),
    track: (name: string) => call<void>('track', { p_name: name }),
    allow: (key: string, max: number, windowSeconds: number) =>
      call<boolean>('allow', { p_key: key, p_max: max, p_window_seconds: windowSeconds }),
    adminRole: (email: string) => call<'admin' | 'viewer' | null>('admin_role', { p_email: email }),
    adminSubmissions: (p: object, limit: number, offset: number) =>
      call<Page<AdminSubmissionRow>>('admin_submissions', { p, p_limit: limit, p_offset: offset }),
    adminPurchases: (p: object, limit: number, offset: number) =>
      call<Page<AdminPurchaseRow>>('admin_purchases', { p, p_limit: limit, p_offset: offset }),
    adminSubmission: (id: string) =>
      call<{ submission: Submission; purchases: Purchase[]; activity: Activity[] } | null>(
        'admin_submission',
        { p_id: id },
      ),
    adminSetStatus: (id: string, status: SubmissionStatus, actor: string) =>
      call<void>('admin_set_status', { p_id: id, p_status: status, p_actor: actor }),
    adminSummary: () =>
      call<{
        submissions: number;
        newSubmissions: number;
        paid: number;
        events: Record<string, number>;
      }>('admin_summary'),
  };
}
export type Db = ReturnType<typeof createDb>;

// Kept on globalThis because Next.js bundles routes separately and reloads modules in dev.
const shared = globalThis as typeof globalThis & {
  __i2iiDemoDb?: Promise<Db>;
  __i2iiSupabase?: SupabaseClient;
};

export function supabaseAdmin(): SupabaseClient {
  const { supabase } = readConfig();
  if (!supabase) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are not set');
  return (shared.__i2iiSupabase ??= createClient(supabase.url, supabase.secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));
}

async function openDemoDb(): Promise<Db> {
  const { createDemoDb, callFunction } = await import('./demo-db');
  // Demo mode runs from apps/web (next dev / next start).
  const pg = await createDemoDb('../../supabase/migrations');
  await pg.exec(
    `insert into public.i2ii_admins values ('admin@example.com', 'admin'), ('viewer@example.com', 'viewer')`,
  );
  return createDb((fn, args) => callFunction(pg, fn, args));
}

export async function getDb(): Promise<Db> {
  if (readConfig().demo) return (shared.__i2iiDemoDb ??= openDemoDb());
  const client = supabaseAdmin();
  return createDb(async (fn, args) => {
    const { data, error } = await client.rpc(fn, args);
    if (error) throw new Error(`${fn}: ${error.message}`);
    return data;
  });
}
