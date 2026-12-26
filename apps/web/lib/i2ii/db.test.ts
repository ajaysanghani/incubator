import { beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createDb, type Db } from './db';
import { callFunction, createDemoDb } from './demo-db';

let pg: PGlite;
let db: Db;

const idea = (over: Record<string, unknown> = {}) => ({
  referenceNumber: `I2II-TEST-${Math.random()}`,
  clientToken: crypto.randomUUID(),
  fullName: 'Asha Rao',
  email: 'asha@example.com',
  mobile: '+919876543210',
  city: 'Pune',
  state: 'Maharashtra',
  ageGroup: '22–30',
  currentProfile: 'Student',
  guardianName: '',
  guardianEmail: '',
  guardianConsent: 'not_required',
  ideaName: 'Compost loop',
  ideaDescription: 'Neighbourhood composting.',
  problemStatement: 'Wet waste goes to landfill.',
  targetAudience: ['Communities', 'Businesses'],
  beneficiaries: '',
  proposedSolution: 'Shared units.',
  ventureStage: 'Just an idea',
  industryCategory: 'Climate and Environment',
  revenueModel: null,
  teamStatus: null,
  capabilitiesNeeded: '',
  supportNeeded: ['Mentorship'],
  expectations: '',
  attachmentPath: null,
  consentAccurate: true,
  consentContact: true,
  consentPrivacy: true,
  consentNoGuarantee: true,
  consentMarketing: false,
  ...over,
});
const buyer = (email: string) => ({
  fullName: 'Ravi Iyer',
  email,
  mobile: '+919876543210',
  productCode: 'pre-incubation-guide',
  amount: 9900,
  currency: 'INR',
});

beforeAll(async () => {
  pg = await createDemoDb('../../supabase/migrations');
  db = createDb((fn, args) => callFunction(pg, fn, args));
}, 30_000);

describe('access control', () => {
  const tables = [
    'i2ii_submissions',
    'i2ii_purchases',
    'i2ii_download_events',
    'i2ii_activity',
    'i2ii_webhook_events',
    'i2ii_analytics_events',
    'i2ii_rate_limits',
    'i2ii_admins',
  ];

  it('covers every i2ii table', async () => {
    const { rows } = await pg.query<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class
       where relkind = 'r' and relname like 'i2ii%' order by relname`,
    );
    expect(rows.map((r) => r.relname)).toEqual([...tables].sort());
    expect(rows.every((r) => r.relrowsecurity)).toBe(true);
  });

  it.each(['anon', 'authenticated'])('gives %s no table or function access', async (role) => {
    await pg.exec(`set role ${role}`);
    try {
      for (const table of tables) {
        await expect(pg.query(`select * from public.${table}`)).rejects.toThrow(/permission/);
      }
      await expect(pg.query(`select public.i2ii_admin_summary()`)).rejects.toThrow(/permission/);
      await expect(
        pg.query(`select public.i2ii_mark_paid('order_x', 'pay_x', 1, 'INR')`),
      ).rejects.toThrow(/permission/);
    } finally {
      await pg.exec('reset role');
    }
  });

  it('lets the server role call the functions', async () => {
    await pg.exec('set role service_role');
    try {
      expect(await db.adminSummary()).toMatchObject({ submissions: 0 });
    } finally {
      await pg.exec('reset role');
    }
  });

  it('keeps both buckets private', async () => {
    const { rows } = await pg.query(`select id from storage.buckets where public`);
    expect(rows).toEqual([]);
  });
});

describe('submissions', () => {
  it('stores an idea once, however often it is sent', async () => {
    const input = idea({ email: 'once@example.com' });
    const first = await db.createSubmission(input);
    const again = await db.createSubmission({ ...input, referenceNumber: 'I2II-OTHER' });
    expect(first.created).toBe(true);
    expect(again).toEqual({ ...first, created: false });
    expect(await db.getSubmission(first.id)).toMatchObject({
      email: 'once@example.com',
      target_audience: ['Communities', 'Businesses'],
      support_needed: ['Mentorship'],
      beneficiaries: null,
      submission_status: 'New Submission',
    });
  });

  it('refuses a minor without guardian details', async () => {
    await expect(db.createSubmission(idea({ ageGroup: 'Below 18' }))).rejects.toThrow(/check/);
  });

  it('keeps the first guardian answer', async () => {
    const { id } = await db.createSubmission(
      idea({
        ageGroup: 'Below 18',
        guardianName: 'Meera',
        guardianEmail: 'meera@example.com',
        guardianConsent: 'pending',
      }),
    );
    expect(await db.setGuardianConsent(id, false)).toBe('declined');
    expect(await db.setGuardianConsent(id, true)).toBe('declined');
  });
});

describe('purchases', () => {
  async function ordered(email: string, orderId: string) {
    const purchase = await db.createPurchase(buyer(email));
    await db.attachOrder(purchase.id, orderId);
    return purchase;
  }

  it('reports a payment as new exactly once, even in parallel', async () => {
    await ordered('a@example.com', 'order_a');
    const results = await Promise.all(
      [1, 2, 3].map(() => db.markPaid('order_a', 'pay_a', 9900, 'INR')),
    );
    expect(results.filter((r) => r!.newlyPaid)).toHaveLength(1);
    expect(results.every((r) => r!.purchase.payment_status === 'paid')).toBe(true);
  });

  it('rejects the wrong amount and ignores unknown orders', async () => {
    await ordered('b@example.com', 'order_b');
    await expect(db.markPaid('order_b', 'pay_b', 100, 'INR')).rejects.toThrow(/mismatch/);
    expect((await db.getPurchaseByOrder('order_b'))!.payment_status).toBe('created');
    expect(await db.markPaid('order_nope', 'pay_n', 9900, 'INR')).toBeNull();
  });

  it('allows failed then paid, but never paid then failed', async () => {
    await ordered('c@example.com', 'order_c');
    await db.markFailed('order_c', 'Declined');
    expect((await db.getPurchaseByOrder('order_c'))!.payment_status).toBe('failed');
    await db.markPaid('order_c', 'pay_c', 9900, 'INR');
    await db.markFailed('order_c', 'Late failure');
    expect((await db.getPurchaseByOrder('order_c'))!.payment_status).toBe('paid');
  });

  it('does not bring a refunded purchase back to life', async () => {
    await ordered('d@example.com', 'order_d');
    await db.markPaid('order_d', 'pay_d', 9900, 'INR');
    await db.markRefunded('pay_d');
    const again = await db.markPaid('order_d', 'pay_d', 9900, 'INR');
    expect(again).toMatchObject({ newlyPaid: false, purchase: { payment_status: 'refunded' } });
  });

  it('links guides and ideas by email in either order', async () => {
    const before = await db.createPurchase(buyer('link1@example.com'));
    const one = await db.createSubmission(idea({ email: 'link1@example.com' }));
    expect((await db.getPurchase(before.id))!.submission_id).toBe(one.id);
    const two = await db.createSubmission(idea({ email: 'link2@example.com' }));
    const later = await db.createPurchase(buyer('link2@example.com'));
    expect(later.submission_id).toBe(two.id);
  });
});

describe('webhook events', () => {
  it('can be retried until they finish', async () => {
    expect(await db.beginWebhook('evt_1', 'order.paid')).toBe(false);
    expect(await db.beginWebhook('evt_1', 'order.paid')).toBe(false);
    await db.finishWebhook('evt_1');
    expect(await db.beginWebhook('evt_1', 'order.paid')).toBe(true);
  });
});

describe('rate limits', () => {
  it('allows up to the limit and counts keys separately', async () => {
    const hits = [];
    for (let i = 0; i < 4; i++) hits.push(await db.allow('k', 3, 3600));
    expect(hits).toEqual([true, true, true, false]);
    expect(await db.allow('other', 3, 3600)).toBe(true);
  });
});

describe('admin queries', () => {
  it('finds who shared an idea without buying, and who bought without sharing', async () => {
    await db.createSubmission(idea({ email: 'idea-only@example.com', city: 'Nagpur' }));
    await db.createSubmission(idea({ email: 'both@example.com', city: 'Nagpur' }));
    for (const [email, order] of [
      ['both@example.com', 'order_both'],
      ['guide-only@example.com', 'order_only'],
    ] as const) {
      const p = await db.createPurchase(buyer(email));
      await db.attachOrder(p.id, order);
      await db.markPaid(order, `pay_${order}`, 9900, 'INR');
    }
    const notBought = await db.adminSubmissions({ city: 'nagpur', guide: 'not_bought' }, 25, 0);
    expect(notBought.rows.map((r) => r.email)).toEqual(['idea-only@example.com']);
    const bought = await db.adminSubmissions({ city: 'nagpur', guide: 'bought' }, 25, 0);
    expect(bought.rows.map((r) => r.email)).toEqual(['both@example.com']);

    // Buying an Idea Bank series is not buying the guide.
    const other = await db.createPurchase({
      ...buyer('idea-only@example.com'),
      productCode: 'idea-bank-series-a',
    });
    await db.attachOrder(other.id, 'order_ideabank');
    await db.markPaid('order_ideabank', 'pay_ideabank', 9900, 'INR');
    const after = await db.adminSubmissions({ city: 'nagpur', guide: 'bought' }, 25, 0);
    expect(after.rows.map((r) => r.email)).toEqual(['both@example.com']);
    const noIdea = await db.adminPurchases(
      { status: 'paid', idea: 'not_submitted', q: 'only@' },
      25,
      0,
    );
    expect(noIdea.rows.map((r) => r.email)).toEqual(['guide-only@example.com']);
  });

  it('treats search text literally', async () => {
    expect((await db.adminSubmissions({ q: '%' }, 25, 0)).total).toBe(0);
    expect((await db.adminSubmissions({ q: 'COMPOST' }, 1, 0)).rows).toHaveLength(1);
  });

  it('records who changed a status', async () => {
    const { id } = await db.createSubmission(idea({ email: 'status@example.com' }));
    await db.adminSetStatus(id, 'Under Review', 'admin@example.com');
    await db.adminSetStatus(id, 'Under Review', 'admin@example.com');
    const detail = await db.adminSubmission(id);
    expect(detail!.submission.submission_status).toBe('Under Review');
    const changes = detail!.activity.filter((a) => a.kind === 'status_changed');
    expect(changes).toMatchObject([{ actor: 'admin@example.com' }]);
    expect(detail!.submission).not.toHaveProperty('client_token');
  });

  it('only recognises listed admins', async () => {
    await pg.exec(`insert into public.i2ii_admins values ('boss@example.com', 'admin')`);
    expect(await db.adminRole('Boss@example.com')).toBe('admin');
    expect(await db.adminRole('someone@example.com')).toBeNull();
  });
});
