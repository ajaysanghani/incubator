import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

process.env.DEMO_DATA = '1';
const { POST: order } = await import('@/app/api/i2ii/orders/route');
const { POST: verify } = await import('@/app/api/i2ii/payments/verify/route');
const { POST: webhook } = await import('@/app/api/i2ii/webhooks/razorpay/route');
const { GET: download } = await import('@/app/api/i2ii/download/[token]/route');
const { getDb } = await import('./db');
const { hmac, readToken, signToken } = await import('./tokens');
const { checkGuideAccess, guideToken, reconcilePurchase, recoverPurchasesFor } =
  await import('./purchase');
const { features, readConfig } = await import('./config');

type Payment = Record<string, unknown> & { id: string; order_id: string; status: string };
const payments = new Map<string, Payment>();
const emails: { to: string[]; subject: string; text: string; key: string | null }[] = [];
let captures = 0;
let emailUp = true;
let counter = 0;

/** Stand-in for Razorpay and Resend; anything else is a bug. */
async function fakeFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const url = String(input);
  const body = init?.body ? JSON.parse(String(init.body)) : null;
  if (url.endsWith('/resend/emails')) {
    if (!emailUp) return new Response('down', { status: 500 });
    const key = new Headers(init?.headers).get('idempotency-key');
    if (!key || !emails.some((e) => e.key === key)) {
      emails.push({ to: body.to, subject: body.subject, text: body.text, key });
    }
    return Response.json({ id: 'email' });
  }
  const path = url.split('/razorpay')[1] ?? '';
  if (path === '/orders') {
    return Response.json({ id: `order_TEST${String(++counter).padStart(6, '0')}`, ...body });
  }
  const orderPayments = /^\/orders\/(\w+)\/payments$/.exec(path);
  if (orderPayments) {
    return Response.json({
      items: [...payments.values()].filter((p) => p.order_id === orderPayments[1]),
    });
  }
  const [, id, capture] = /^\/payments\/(\w+)(\/capture)?$/.exec(path) ?? [];
  const payment = payments.get(id ?? '');
  if (!payment) return new Response('missing', { status: 404 });
  if (capture) {
    captures++;
    payment.status = 'captured';
  }
  return Response.json(payment);
}

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`http://localhost${url}`, {
    method: 'POST',
    headers: { host: 'localhost', origin: 'http://localhost', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const config = readConfig().razorpay!;

async function startOrder(email: string, product?: string) {
  const res = await order(
    post('/api/i2ii/orders', {
      fullName: 'Ravi Iyer',
      email,
      mobile: '9876543210',
      acceptTerms: true,
      amount: 1, // must be ignored
      ...(product && { product }),
    }),
  );
  expect(res.status).toBe(200);
  return (await res.json()) as { orderId: string; amount: number; keyId: string };
}
function pay(orderId: string, over: Partial<Payment> = {}) {
  const payment: Payment = {
    id: `pay_TEST${String(++counter).padStart(6, '0')}`,
    order_id: orderId,
    amount: 9900,
    currency: 'INR',
    status: 'captured',
    ...over,
  };
  payments.set(payment.id, payment);
  return payment;
}
const confirm = (orderId: string, paymentId: string, signature?: string) =>
  verify(
    post('/api/i2ii/payments/verify', {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature ?? hmac(config.keySecret, `${orderId}|${paymentId}`),
    }),
  );
function sendWebhook(event: string, payment: Payment, eventId: string, signature?: string) {
  const raw = JSON.stringify({ event, payload: { payment: { entity: payment } } });
  return webhook(
    post('/api/i2ii/webhooks/razorpay', raw, {
      'x-razorpay-signature': signature ?? hmac(config.webhookSecret, raw),
      'x-razorpay-event-id': eventId,
    }),
  );
}
const get = (token: string) =>
  download(new Request('http://localhost/x'), { params: Promise.resolve({ token }) });

beforeAll(async () => {
  vi.stubGlobal('fetch', fakeFetch);
  await getDb();
}, 30_000);
beforeEach(() => {
  emails.length = 0;
  captures = 0;
  emailUp = true;
});
afterAll(() => vi.unstubAllGlobals());

describe('buying the guide', () => {
  it('charges the server price, delivers the file and emails the link once', async () => {
    const started = await startOrder('buyer@example.com');
    expect(started.amount).toBe(9900);
    expect(JSON.stringify(started)).not.toContain(config.keySecret);

    const payment = pay(started.orderId);
    const body = await (await confirm(started.orderId, payment.id)).json();
    expect(body.state).toBe('paid');

    // The same payment arrives again by every other route.
    await confirm(started.orderId, payment.id);
    expect((await sendWebhook('payment.captured', payment, 'evt_a')).status).toBe(200);
    expect((await sendWebhook('order.paid', payment, 'evt_b')).status).toBe(200);
    expect(await (await sendWebhook('order.paid', payment, 'evt_b')).text()).toMatch(/already/);
    expect(emails).toHaveLength(1);
    expect(emails[0]!.to).toEqual(['buyer@example.com']);

    const file = await get(body.guideUrl.split('/').pop());
    expect(file.headers.get('content-disposition')).toContain('attachment');
    expect(new TextDecoder().decode(await file.arrayBuffer())).toMatch(/^%PDF/);
    const emailed = /\/i2ii\/guide\/(\S+)/.exec(emails[0]!.text)![1]!;
    expect((await get(emailed)).status).toBe(200);
  });

  it('works when only the webhook arrives, and captures authorised payments', async () => {
    const { orderId } = await startOrder('closed-tab@example.com');
    const payment = pay(orderId, { status: 'authorized' });
    expect((await sendWebhook('payment.authorized', payment, 'evt_c')).status).toBe(200);
    expect(captures).toBe(1);
    expect(emails).toHaveLength(1);
    expect((await (await getDb()).getPurchaseByOrder(orderId))!.payment_status).toBe('paid');
  });

  it('recovers a payment when neither the callback nor the webhook arrived', async () => {
    const { orderId } = await startOrder('lost@example.com');
    pay(orderId);
    const purchase = (await (await getDb()).getPurchaseByOrder(orderId))!;
    expect((await reconcilePurchase(purchase)).state).toBe('paid');
    expect(emails).toHaveLength(1);
  });

  it('keeps the purchase when email is down, and retries on the next webhook', async () => {
    emailUp = false;
    const { orderId } = await startOrder('no-email@example.com');
    const payment = pay(orderId);
    expect((await (await confirm(orderId, payment.id)).json()).state).toBe('paid');
    expect(emails).toHaveLength(0);
    emailUp = true;
    await sendWebhook('order.paid', payment, 'evt_d');
    expect(emails).toHaveLength(1);
  });
});

describe('buying the Idea Bank', () => {
  it.each([
    ['idea-bank-series-a', 'Series A'],
    ['idea-bank-series-b', 'Series B'],
  ])('sells %s at its own price and delivers its own file', async (product, label) => {
    const started = await startOrder(`${product}@example.com`, product);
    expect(started.amount).toBe(29900);
    const payment = pay(started.orderId, { amount: 29900 });
    const body = await (await confirm(started.orderId, payment.id)).json();
    expect(body.state).toBe('paid');
    expect(emails).toHaveLength(1);
    expect(emails[0]!.subject).toContain(label);
    expect(emails[0]!.text).toContain('₹299');
    const file = await get(body.guideUrl.split('/').pop());
    expect(file.headers.get('content-disposition')).toContain(label);
  });

  it('does not accept the guide’s price for a series', async () => {
    const { orderId } = await startOrder('underpaid@example.com', 'idea-bank-series-a');
    const cheap = pay(orderId, { amount: 9900 });
    expect((await (await confirm(orderId, cheap.id)).json()).state).toBe('pending');
    expect((await (await getDb()).getPurchaseByOrder(orderId))!.payment_status).toBe('created');
  });

  it('refuses a product that does not exist', async () => {
    const body = { fullName: 'A B', email: 'x@y.in', mobile: '9876543210', acceptTerms: true };
    expect((await order(post('/x', { ...body, product: 'idea-bank-series-z' }))).status).toBe(422);
  });

  it('recovers every product a buyer has paid for, and a payment that went unnoticed', async () => {
    const email = 'collector@example.com';
    for (const [product, amount] of [
      ['pre-incubation-guide', 9900],
      ['idea-bank-series-a', 29900],
    ] as const) {
      const { orderId } = await startOrder(email, product);
      await confirm(orderId, pay(orderId, { amount }).id);
    }
    const lost = await startOrder(email, 'idea-bank-series-b');
    pay(lost.orderId, { amount: 29900 });
    // Abandoned retries must not hide the others.
    for (let i = 0; i < 6; i++) await startOrder(email, 'idea-bank-series-b');
    emails.length = 0;

    await recoverPurchasesFor(email);
    expect(emails.map((e) => e.subject).sort()).toEqual([
      'Your Idea Bank: Idea Bank Series A: Start Small',
      'Your Idea Bank: Idea Bank Series B: Think Big',
      'Your guide: Pre-Incubation Knowledge & Checklist',
    ]);
  });
});

describe('payments that must not unlock the guide', () => {
  it('rejects a forged browser confirmation', async () => {
    const { orderId } = await startOrder('forge@example.com');
    const payment = pay(orderId);
    expect((await confirm(orderId, payment.id, 'a'.repeat(64))).status).toBe(400);
    expect((await (await getDb()).getPurchaseByOrder(orderId))!.payment_status).toBe('created');
  });

  it('rejects a forged webhook', async () => {
    const { orderId } = await startOrder('forge2@example.com');
    const payment = pay(orderId);
    expect((await sendWebhook('order.paid', payment, 'evt_f', 'b'.repeat(64))).status).toBe(400);
    expect((await (await getDb()).getPurchaseByOrder(orderId))!.payment_status).toBe('created');
  });

  it('does not accept a payment for another order or amount', async () => {
    const { orderId } = await startOrder('swap@example.com');
    const other = pay('order_SOMETHING');
    const cheap = pay(orderId, { amount: 100 });
    expect((await (await confirm(orderId, other.id)).json()).state).toBe('pending');
    expect((await (await confirm(orderId, cheap.id)).json()).state).toBe('pending');
    expect((await (await getDb()).getPurchaseByOrder(orderId))!.payment_status).toBe('created');
  });

  it('records a failure and lets the buyer try again', async () => {
    const { orderId } = await startOrder('retry@example.com');
    const failed = pay(orderId, { status: 'failed', error_description: 'Bank declined' });
    await sendWebhook('payment.failed', failed, 'evt_g');
    const db = await getDb();
    expect(await db.getPurchaseByOrder(orderId)).toMatchObject({
      payment_status: 'failed',
      failure_reason: 'Bank declined',
    });
    const good = pay(orderId);
    expect((await (await confirm(orderId, good.id)).json()).state).toBe('paid');
  });

  it('ignores orders that belong to something else', async () => {
    const stranger = pay('order_OTHERSHOP');
    expect((await sendWebhook('order.paid', stranger, 'evt_h')).status).toBe(200);
    expect(emails).toHaveLength(0);
  });

  it('asks Razorpay to retry when processing fails', async () => {
    const { orderId } = await startOrder('outage@example.com');
    const payment = pay(orderId);
    payments.delete(payment.id);
    expect((await sendWebhook('order.paid', payment, 'evt_i')).status).toBe(500);
    payments.set(payment.id, payment);
    expect((await sendWebhook('order.paid', payment, 'evt_i')).status).toBe(200);
    expect(emails).toHaveLength(1);
  });

  it('closes access after a full refund but not a partial one', async () => {
    const { orderId } = await startOrder('refund@example.com');
    const payment = pay(orderId);
    await confirm(orderId, payment.id);
    const token = guideToken((await (await getDb()).getPurchaseByOrder(orderId))!);
    await sendWebhook('refund.processed', payment, 'evt_j');
    expect((await checkGuideAccess(token)).ok).toBe(true);
    await sendWebhook('refund.processed', { ...payment, status: 'refunded' }, 'evt_k');
    expect((await checkGuideAccess(token)).ok).toBe(false);
    expect((await get(token)).status).toBe(303);
  });

  it('rejects other sites, bad details and unaccepted terms', async () => {
    const body = { fullName: 'A B', email: 'x@y.in', mobile: '9876543210', acceptTerms: true };
    const foreign = post('/api/i2ii/orders', body, { origin: 'https://evil.example' });
    expect((await order(foreign)).status).toBe(403);
    expect((await order(post('/x', { ...body, acceptTerms: false }))).status).toBe(422);
    expect((await order(post('/x', { ...body, email: 'nope' }))).status).toBe(422);
  });
});

describe('links', () => {
  it('reject tampering, expiry and use for another purpose', () => {
    const token = signToken({ use: 'guide', sub: 'a', exp: Date.now() + 1000 });
    expect(readToken(token, 'guide').ok).toBe(true);
    expect(readToken(token, 'admin')).toEqual({ ok: false, reason: 'invalid' });
    expect(readToken(`${token.slice(0, -1)}x`, 'guide').ok).toBe(false);
    expect(readToken('garbage', 'guide').ok).toBe(false);
    expect(readToken(token, 'guide', Date.now() + 5000)).toEqual({ ok: false, reason: 'expired' });
  });
});

describe('configuration', () => {
  const all = {
    SUPABASE_URL: 'https://x.supabase.co',
    SUPABASE_SECRET_KEY: 'k',
    I2II_SECRET: 's'.repeat(32),
    RAZORPAY_KEY_ID: 'id',
    RAZORPAY_KEY_SECRET: 'secret',
    RAZORPAY_WEBHOOK_SECRET: 'hook',
    RESEND_API_KEY: 're',
    EMAIL_FROM: 'I2II <i2ii@example.com>',
  };
  const check = (env: Record<string, string>) => features(readConfig(env));

  it('switches features on as keys arrive', () => {
    expect(check({})).toEqual({ submissions: false, sales: false });
    const { RAZORPAY_KEY_ID: _, ...withoutRazorpay } = all;
    expect(check(withoutRazorpay)).toEqual({ submissions: true, sales: false });
    expect(check(all)).toEqual({ submissions: true, sales: true });
  });
  it('treats a short secret as missing', () => {
    expect(check({ ...all, I2II_SECRET: 'short' })).toEqual({ submissions: false, sales: false });
  });
  it('never runs demo mode in production', () => {
    expect(readConfig({ DEMO_DATA: '1', VERCEL_ENV: 'production' }).demo).toBe(false);
  });
});
