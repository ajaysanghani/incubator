import { fieldErrors, GUIDE, GuideBuyer } from '@incubator/core';
import { features, readConfig } from '@/lib/i2ii/config';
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
import { createOrder } from '@/lib/i2ii/razorpay';
import { guideIsUploaded } from '@/lib/i2ii/storage';

export const runtime = 'nodejs';

/** Starts a purchase. Price and product come from the server, never from the request. */
export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return problem(403, 'Please buy the guide from our site.');
  // Never take money for a file that is not there.
  if (!features().sales || !(await guideIsUploaded())) return problem(503, NOT_OPEN);

  const parsed = GuideBuyer.safeParse(await readJson(request));
  if (!parsed.success) {
    return problem(422, 'Some details need another look.', fieldErrors(parsed.error));
  }
  const { fullName, email, mobile } = parsed.data;

  try {
    const db = await getDb();
    if (!(await withinLimit(db, 'order-ip', clientIp(request.headers)))) {
      return problem(429, TOO_MANY);
    }
    const purchase = await db.createPurchase({
      fullName,
      email,
      mobile,
      productCode: GUIDE.productCode,
      amount: GUIDE.amount,
      currency: GUIDE.currency,
    });
    const order = await createOrder({
      amount: GUIDE.amount,
      currency: GUIDE.currency,
      purchaseId: purchase.id,
    });
    await db.attachOrder(purchase.id, order.id);
    await db.track('payment_initiated');
    return Response.json({
      orderId: order.id,
      keyId: readConfig().razorpay!.keyId, // the public half of the key pair
      amount: order.amount,
      currency: order.currency,
      name: GUIDE.name,
      prefill: { name: fullName, email, contact: mobile },
    });
  } catch (error) {
    console.error('[i2ii] order failed', error);
    return problem(502, 'We could not start the payment. You have not been charged. Try again.');
  }
}
