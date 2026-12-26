import { fieldErrors, getProduct, GuideBuyer } from '@incubator/core';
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
import { productIsUploaded } from '@/lib/i2ii/storage';

export const runtime = 'nodejs';

/** Starts a purchase. The request names a product; its price always comes from the server. */
export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return problem(403, 'Please buy from our site.');
  if (!features().sales) return problem(503, NOT_OPEN);

  const parsed = GuideBuyer.safeParse(await readJson(request));
  if (!parsed.success) {
    return problem(422, 'Some details need another look.', fieldErrors(parsed.error));
  }
  const { fullName, email, mobile } = parsed.data;
  const product = getProduct(parsed.data.product);
  // Never take money for a file that is not there.
  if (!(await productIsUploaded(product.productCode))) return problem(503, NOT_OPEN);

  try {
    const db = await getDb();
    if (!(await withinLimit(db, 'order-ip', clientIp(request.headers)))) {
      return problem(429, TOO_MANY);
    }
    const purchase = await db.createPurchase({
      fullName,
      email,
      mobile,
      productCode: product.productCode,
      amount: product.amount,
      currency: product.currency,
    });
    const order = await createOrder({
      amount: product.amount,
      currency: product.currency,
      purchaseId: purchase.id,
      productCode: product.productCode,
    });
    await db.attachOrder(purchase.id, order.id);
    await db.track('payment_initiated');
    return Response.json({
      orderId: order.id,
      keyId: readConfig().razorpay!.keyId, // the public half of the key pair
      amount: order.amount,
      currency: order.currency,
      name: product.name,
      prefill: { name: fullName, email, contact: mobile },
    });
  } catch (error) {
    console.error('[i2ii] order failed', error);
    return problem(502, 'We could not start the payment. You have not been charged. Try again.');
  }
}
