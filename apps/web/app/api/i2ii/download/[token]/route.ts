import { getProduct } from '@incubator/core';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { deliver } from '@/lib/i2ii/deliver';
import { withinLimit } from '@/lib/i2ii/http';
import { checkGuideAccess } from '@/lib/i2ii/purchase';
import { productDelivery } from '@/lib/i2ii/storage';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const back = (problem: string) =>
    new Response(null, {
      status: 303,
      headers: { location: `/i2ii/guide/${encodeURIComponent(token)}?problem=${problem}` },
    });
  if (!features().submissions) return back('unavailable');
  try {
    const access = await checkGuideAccess(token);
    if (!access.ok) return back('link');
    const db = await getDb();
    if (!(await withinLimit(db, 'download-purchase', access.purchase.id))) return back('limit');
    const file = await productDelivery(getProduct(access.purchase.product_code).productCode);
    await db.recordDownload(access.purchase.id, file ? 'issued' : 'unavailable');
    return file ? deliver(file) : back('unavailable');
  } catch (error) {
    console.error('[i2ii] download failed', error);
    return back('unavailable');
  }
}
