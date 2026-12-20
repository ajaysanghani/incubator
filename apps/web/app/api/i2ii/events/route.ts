import { BrowserEvent } from '@incubator/core';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { clientIp, isSameOrigin, readJson, withinLimit } from '@/lib/i2ii/http';

export const runtime = 'nodejs';

/** Counts an event name and nothing else. Always answers 204: analytics never gets in the way. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!isSameOrigin(request.headers) || !features().submissions) return done;
  const parsed = BrowserEvent.safeParse(await readJson(request));
  if (!parsed.success) return done;
  try {
    const db = await getDb();
    if (await withinLimit(db, 'event-ip', clientIp(request.headers))) {
      await db.track(parsed.data.name);
    }
  } catch (error) {
    console.error('[i2ii] event failed', error);
  }
  return done;
}
