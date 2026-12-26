'use server';

import { after } from 'next/server';
import { headers } from 'next/headers';
import { Email } from '@incubator/core';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { clientIp, NOT_OPEN, TOO_MANY, UNEXPECTED, withinLimit } from '@/lib/i2ii/http';
import { recoverPurchasesFor } from '@/lib/i2ii/purchase';

export type RecoverState = { sent?: boolean; error?: string };

/** Answers the same way whether or not the address has bought anything. */
export async function recoverGuide(_: RecoverState, form: FormData): Promise<RecoverState> {
  const email = Email.safeParse(form.get('email'));
  if (!email.success) return { error: email.error.issues[0]!.message };
  if (!features().sales) return { error: NOT_OPEN };
  try {
    const db = await getDb();
    const allowed =
      (await withinLimit(db, 'recover-ip', clientIp(await headers()))) &&
      (await withinLimit(db, 'recover-email', email.data));
    if (!allowed) return { error: TOO_MANY };
  } catch (error) {
    console.error('[i2ii] recover failed', error);
    return { error: UNEXPECTED };
  }
  after(() =>
    recoverPurchasesFor(email.data).catch((error) => console.error('[i2ii] recover failed', error)),
  );
  return { sent: true };
}
