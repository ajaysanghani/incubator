import 'server-only';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { readConfig } from './config';

function secret(): string {
  const value = readConfig().secret;
  if (!value) throw new Error('I2II_SECRET must be set to at least 32 characters');
  return value;
}

export function hmac(key: string, data: string): string {
  return createHmac('sha256', key).update(data).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

const Payload = z.object({
  use: z.enum(['guide', 'guardian', 'admin']),
  sub: z.string(),
  ref: z.string().optional(),
  exp: z.number(),
});
type Payload = z.infer<typeof Payload>;

/** A signed, expiring token. `use` stops one kind of link from working as another. */
export function signToken(payload: Payload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${hmac(secret(), `token:${body}`)}`;
}

export type TokenResult =
  { ok: true; payload: Payload } | { ok: false; reason: 'invalid' | 'expired' };

export function readToken(token: string, use: Payload['use'], now = Date.now()): TokenResult {
  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra !== undefined) return { ok: false, reason: 'invalid' };
  if (!safeEqual(signature, hmac(secret(), `token:${body}`)))
    return { ok: false, reason: 'invalid' };
  const parsed = Payload.safeParse(JSON.parse(Buffer.from(body, 'base64url').toString('utf8')));
  if (!parsed.success || parsed.data.use !== use) return { ok: false, reason: 'invalid' };
  if (parsed.data.exp < now) return { ok: false, reason: 'expired' };
  return { ok: true, payload: parsed.data };
}

/** Rate-limit keys hold a keyed hash, so IP addresses and emails are never stored. */
export function privateKey(scope: string, value: string): string {
  return `${scope}:${hmac(secret(), `limit:${scope}:${value}`).slice(0, 32)}`;
}

// No 0/O, 1/I/L: people read these out over the phone.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Such as I2II-2612-K7QF3M. Random, so references can't be guessed or counted. */
export function newReferenceNumber(now = new Date()): string {
  const month = now.toISOString().slice(2, 7).replace('-', '');
  const code = Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
  return `I2II-${month}-${code}`;
}
