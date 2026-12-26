import 'server-only';
import { siteUrl } from '@/lib/seo';
import { getDb, type PurchaseWithToken } from './db';
import { sendProductEmail } from './email';
import { capturePayment, fetchOrderPayments, fetchPayment, type RazorpayPayment } from './razorpay';
import { readToken, signToken } from './tokens';

const DAY = 86_400_000;
/** How long an emailed link works. A fresh one can be requested at any time. */
export const GUIDE_LINK_DAYS = 30;

export function guideToken(purchase: PurchaseWithToken, from = Date.now()): string {
  return signToken({
    use: 'guide',
    sub: purchase.id,
    ref: purchase.download_token_reference,
    exp: from + GUIDE_LINK_DAYS * DAY,
  });
}
export const guidePath = (token: string) => `/i2ii/guide/${token}`;

export type GuideAccess =
  { ok: true; purchase: PurchaseWithToken } | { ok: false; reason: 'invalid' | 'expired' };

/** The only door to a paid file: a valid link AND a purchase that is still paid right now. */
export async function checkGuideAccess(token: string): Promise<GuideAccess> {
  const result = readToken(token, 'guide');
  if (!result.ok) return result;
  const purchase = await (await getDb()).getPurchase(result.payload.sub);
  if (
    !purchase ||
    purchase.payment_status !== 'paid' ||
    purchase.download_token_reference !== result.payload.ref
  ) {
    return { ok: false, reason: 'invalid' };
  }
  return { ok: true, purchase };
}

/**
 * Sends the purchase email once. Callbacks and webhooks may race, so the link is derived from the
 * purchase time (identical content each time) and the email service drops duplicates by key.
 */
async function deliverGuide(purchase: PurchaseWithToken): Promise<void> {
  if (purchase.guide_email_sent_at) return;
  const paidAt = purchase.purchased_at ? Date.parse(purchase.purchased_at) : Date.now();
  const sent = await sendProductEmail(
    purchase,
    siteUrl() + guidePath(guideToken(purchase, paidAt)),
    {
      idempotencyKey: `i2ii-guide-${purchase.id}`,
    },
  );
  await (await getDb()).recordGuideEmail(purchase.id, sent);
}

/** A fresh link, for the recovery form and the admin's resend button. */
export async function resendGuide(purchase: PurchaseWithToken): Promise<boolean> {
  const sent = await sendProductEmail(purchase, siteUrl() + guidePath(guideToken(purchase)));
  await (await getDb()).recordGuideEmail(purchase.id, sent);
  return sent;
}

export type Settlement =
  { state: 'paid'; purchase: PurchaseWithToken } | { state: 'pending' | 'failed' | 'unknown' };

/**
 * Brings one purchase in line with what Razorpay says about a payment. Safe to call any number of
 * times, from the browser callback, webhooks, recovery and the admin page. What the caller claims
 * about the payment is never used; the payment is always read back from Razorpay.
 */
export async function settlePayment(orderId: string, paymentId: string): Promise<Settlement> {
  const db = await getDb();
  const known = await db.getPurchaseByOrder(orderId);
  // The Razorpay account may serve other products; leave their payments alone.
  if (!known) return { state: 'unknown' };
  if (known.payment_status === 'refunded') return { state: 'failed' };
  if (known.payment_status === 'paid') {
    await deliverGuide(known);
    return { state: 'paid', purchase: known };
  }

  let payment: RazorpayPayment = await fetchPayment(paymentId);
  if (
    payment.order_id !== orderId ||
    payment.amount !== known.amount ||
    payment.currency !== known.currency
  ) {
    throw new Error(`Payment ${paymentId} does not match order ${orderId}`);
  }
  if (payment.status === 'authorized') {
    // Two callers may both try to capture; the loser re-reads the result.
    payment = await capturePayment(payment).catch(() => fetchPayment(paymentId));
  }
  if (payment.status === 'failed') {
    await db.markFailed(orderId, payment.error_description ?? 'Payment failed');
    return { state: 'failed' };
  }
  if (payment.status !== 'captured') return { state: 'pending' };

  const result = await db.markPaid(orderId, payment.id, payment.amount, payment.currency);
  if (!result || result.purchase.payment_status !== 'paid') return { state: 'failed' };
  await deliverGuide(result.purchase);
  return { state: 'paid', purchase: result.purchase };
}

/** For a purchase whose callback and webhook both went missing: ask Razorpay directly. */
export async function reconcilePurchase(purchase: PurchaseWithToken): Promise<Settlement> {
  if (!purchase.payment_order_id) return { state: 'unknown' };
  const payments = await fetchOrderPayments(purchase.payment_order_id);
  const good = payments.find((p) => p.status === 'captured' || p.status === 'authorized');
  return good ? settlePayment(purchase.payment_order_id, good.id) : { state: 'pending' };
}

/**
 * Emails a new link for every product someone has paid for, and finishes any payment whose
 * confirmation was lost.
 */
export async function recoverPurchasesFor(email: string): Promise<void> {
  const purchases = await (await getDb()).purchasesForEmail(email);
  const settled = new Set<string>();
  for (const purchase of purchases) {
    if (purchase.payment_status !== 'paid' || settled.has(purchase.product_code)) continue;
    settled.add(purchase.product_code);
    await resendGuide(purchase);
  }
  for (const purchase of purchases) {
    if (!['created', 'failed'].includes(purchase.payment_status)) continue;
    if (settled.has(purchase.product_code)) continue;
    // One unreachable order must not stop the others from being checked.
    const result = await reconcilePurchase(purchase).catch((error) => {
      console.error('[i2ii] recover failed', error);
      return null;
    });
    if (result?.state === 'paid') settled.add(purchase.product_code); // settling sent the email
  }
}
