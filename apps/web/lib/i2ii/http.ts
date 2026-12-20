import 'server-only';
import type { Db } from './db';
import { privateKey } from './tokens';

export const problem = (status: number, message: string, fields?: Record<string, string>) =>
  Response.json({ error: message, ...(fields && { fields }) }, { status });

export const NOT_OPEN = 'This is not open yet. Please check back soon.';
export const TOO_MANY = 'Too many attempts. Please wait a while and try again.';
export const UNEXPECTED = 'Something went wrong on our side. Please try again in a minute.';

/** Browsers always send Origin on POST, so a mismatch means another site made the request. */
export function isSameOrigin(headers: Headers): boolean {
  const origin = headers.get('origin');
  const host = headers.get('x-forwarded-host') ?? headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Vercel sets this header itself and overwrites anything the client sends. */
export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

const HOUR = 3600;
/** IP limits are generous because a whole college or co-working space can share one address. */
const LIMITS = {
  'idea-ip': [40, HOUR],
  'idea-email': [5, 24 * HOUR],
  'order-ip': [40, HOUR],
  'verify-ip': [80, HOUR],
  'recover-ip': [20, HOUR],
  'recover-email': [3, HOUR],
  'download-purchase': [20, 24 * HOUR],
  'guardian-ip': [30, HOUR],
  'event-ip': [300, HOUR],
  'login-ip': [20, HOUR / 4],
  'login-email': [6, HOUR / 4],
} as const satisfies Record<string, readonly [number, number]>;

export function withinLimit(db: Db, scope: keyof typeof LIMITS, value: string): Promise<boolean> {
  const [max, seconds] = LIMITS[scope];
  return db.allow(privateKey(scope, value), max, seconds);
}

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 20_000) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
