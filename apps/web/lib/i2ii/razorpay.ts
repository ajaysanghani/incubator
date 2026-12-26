import 'server-only';
import { z } from 'zod';
import { readConfig, type RazorpayConfig } from './config';
import { hmac, safeEqual } from './tokens';

const Order = z.object({ id: z.string(), amount: z.number(), currency: z.string() });
const Payment = z.object({
  id: z.string(),
  order_id: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  status: z.enum(['created', 'authorized', 'captured', 'refunded', 'failed']),
  error_description: z.string().nullish(),
});
export type RazorpayPayment = z.infer<typeof Payment>;

/** The parts of a webhook this site acts on. */
export const WebhookBody = z.object({
  event: z.string(),
  payload: z.object({ payment: z.object({ entity: Payment }).optional() }),
});

function config(): RazorpayConfig {
  const { razorpay } = readConfig();
  if (!razorpay) throw new Error('Razorpay is not configured');
  return razorpay;
}

async function request(path: string, body?: object): Promise<unknown> {
  const { keyId, keySecret, apiUrl } = config();
  const res = await fetch(`${apiUrl}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      ...(body && { 'content-type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path.split('/')[1]} responded ${res.status}`);
  return res.json();
}

export async function createOrder(input: {
  amount: number;
  currency: string;
  purchaseId: string;
  productCode: string;
}) {
  return Order.parse(
    await request('/orders', {
      amount: input.amount,
      currency: input.currency,
      receipt: input.purchaseId,
      notes: { product: input.productCode, purchase_id: input.purchaseId },
    }),
  );
}

export async function fetchPayment(paymentId: string): Promise<RazorpayPayment> {
  return Payment.parse(await request(`/payments/${encodeURIComponent(paymentId)}`));
}

export async function capturePayment(payment: RazorpayPayment): Promise<RazorpayPayment> {
  return Payment.parse(
    await request(`/payments/${encodeURIComponent(payment.id)}/capture`, {
      amount: payment.amount,
      currency: payment.currency,
    }),
  );
}

export async function fetchOrderPayments(orderId: string): Promise<RazorpayPayment[]> {
  const body = await request(`/orders/${encodeURIComponent(orderId)}/payments`);
  return z.object({ items: z.array(Payment) }).parse(body).items;
}

export function isValidCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  return safeEqual(signature, hmac(config().keySecret, `${orderId}|${paymentId}`));
}

export function isValidWebhookSignature(rawBody: string, signature: string | null): boolean {
  return Boolean(signature) && safeEqual(signature!, hmac(config().webhookSecret, rawBody));
}
