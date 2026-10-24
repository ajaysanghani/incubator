import { timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { runSync, syncContextFromEnv } from '@incubator/sync';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function authorised(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Triggered by the scheduler (GitHub Actions / Vercel Cron). Pulls Notion → public projection. */
export async function GET(request: Request) {
  if (!authorised(request.headers.get('authorization'))) {
    return Response.json({ error: 'unauthorised' }, { status: 401 });
  }
  const mode = new URL(request.url).searchParams.get('mode') === 'full' ? 'full' : 'incremental';
  try {
    const stats = await runSync(syncContextFromEnv(), mode);
    revalidatePath('/', 'layout');
    return Response.json({ mode, ...stats });
  } catch (err) {
    console.error('sync failed', err);
    return Response.json({ error: 'sync failed — see sync_runs' }, { status: 500 });
  }
}
