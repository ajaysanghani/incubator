import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { settlePayment } from '@/lib/i2ii/purchase';
import { isValidWebhookSignature, WebhookBody } from '@/lib/i2ii/razorpay';

export const runtime = 'nodejs';

/**
 * Razorpay may send an event more than once, out of order, or alongside the browser callback.
 * A non-2xx answer makes it retry for 24 hours, so only real failures return one.
 */
export async function POST(request: Request) {
  if (!features().sales) return new Response('not configured', { status: 503 });

  const raw = await request.text(); // the signature covers these exact bytes
  if (!isValidWebhookSignature(raw, request.headers.get('x-razorpay-signature'))) {
    return new Response('invalid signature', { status: 400 });
  }
  const eventId = request.headers.get('x-razorpay-event-id');
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    json = null;
  }
  const parsed = WebhookBody.safeParse(json);
  const payment = parsed.data?.payload.payment?.entity;
  // Event types without a payment are not ours to act on.
  if (!eventId || !parsed.success || !payment) return new Response('ignored');

  try {
    const db = await getDb();
    if (await db.beginWebhook(eventId, parsed.data.event)) return new Response('already processed');
    switch (parsed.data.event) {
      case 'payment.authorized':
      case 'payment.captured':
      case 'order.paid':
        if (payment.order_id) await settlePayment(payment.order_id, payment.id);
        break;
      case 'payment.failed':
        if (payment.order_id) {
          await db.markFailed(payment.order_id, payment.error_description ?? 'Payment failed');
        }
        break;
      case 'refund.processed':
        // Partial refunds leave the payment "captured" and the guide accessible.
        if (payment.status === 'refunded') await db.markRefunded(payment.id);
        break;
    }
    await db.finishWebhook(eventId);
    return new Response('ok');
  } catch (error) {
    console.error('[i2ii] webhook failed', eventId, error);
    return new Response('retry later', { status: 500 });
  }
}
