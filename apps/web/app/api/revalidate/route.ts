import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { DIRECTORY_TAG } from '@/lib/repo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorised(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/**
 * Drops the cached Notion snapshot so the next visit re-reads Notion. Without this, edits
 * appear automatically within DIRECTORY_REVALIDATE_SECONDS.
 */
export async function POST(request: Request) {
  if (!authorised(request.headers.get('authorization'))) {
    return Response.json({ error: 'unauthorised' }, { status: 401 });
  }
  revalidateTag(DIRECTORY_TAG);
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}
