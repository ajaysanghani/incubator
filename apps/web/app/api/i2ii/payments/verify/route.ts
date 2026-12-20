import { PaymentConfirmation } from '@incubator/core';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import {
  clientIp,
  isSameOrigin,
  NOT_OPEN,
  problem,
  readJson,
  TOO_MANY,
  withinLimit,
} from '@/lib/i2ii/http';
import { guidePath, guideToken, settlePayment } from '@/lib/i2ii/purchase';
import { isValidCheckoutSignature } from '@/lib/i2ii/razorpay';

export const runtime = 'nodejs';

/** Called by the browser after checkout. Only a valid signature gets as far as Razorpay. */
export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return problem(403, 'Please buy the guide from our site.');
  if (!features().sales) return problem(503, NOT_OPEN);

  const parsed = PaymentConfirmation.safeParse(await readJson(request));
  if (!parsed.success) return problem(400, 'The payment confirmation was incomplete.');
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  try {
    const db = await getDb();
    if (!(await withinLimit(db, 'verify-ip', clientIp(request.headers)))) {
      return problem(429, TOO_MANY);
    }
    if (!isValidCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return problem(400, 'We could not verify this payment.');
    }
    const result = await settlePayment(razorpay_order_id, razorpay_payment_id);
    if (result.state === 'paid') {
      return Response.json({ state: 'paid', guideUrl: guidePath(guideToken(result.purchase)) });
    }
    if (result.state === 'pending') return Response.json({ state: 'pending' });
    return problem(402, 'The payment did not go through.');
  } catch (error) {
    // Most likely Razorpay was briefly unreachable. The webhook will finish the job.
    console.error('[i2ii] verify failed', error);
    return Response.json({ state: 'pending' });
  }
}
