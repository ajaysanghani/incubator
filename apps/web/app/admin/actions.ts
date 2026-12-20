'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Email, SubmissionStatus } from '@incubator/core';
import { requireAdmin, signIn, signOut } from '@/lib/i2ii/admin-auth';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { sendGuardianRequest } from '@/lib/i2ii/email';
import { guardianUrl } from '@/lib/i2ii/guardian';
import { clientIp, NOT_OPEN, TOO_MANY, UNEXPECTED, withinLimit } from '@/lib/i2ii/http';
import { reconcilePurchase, resendGuide } from '@/lib/i2ii/purchase';

export type FormState = { error?: string; done?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!features().submissions) return { error: NOT_OPEN };
  const email = Email.safeParse(form.get('email'));
  const password = String(form.get('password') ?? '');
  const wrong = { error: 'That email and password do not match an admin account.' };
  if (!email.success || !password || password.length > 200) return wrong;
  try {
    const db = await getDb();
    const allowed =
      (await withinLimit(db, 'login-ip', clientIp(await headers()))) &&
      (await withinLimit(db, 'login-email', email.data));
    if (!allowed) return { error: TOO_MANY };
    if (!(await signIn(email.data, password))) return wrong;
  } catch (error) {
    console.error('[i2ii] login failed', error);
    return { error: UNEXPECTED };
  }
  redirect('/admin/i2ii');
}

export async function logout() {
  await signOut();
  redirect('/admin/login');
}

const Id = z.uuid();

export async function updateStatus(id: string, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin('admin');
  const status = SubmissionStatus.safeParse(form.get('status'));
  if (!status.success) return { error: 'Choose a status.' };
  await (await getDb()).adminSetStatus(Id.parse(id), status.data, admin.email);
  revalidatePath(`/admin/i2ii/${id}`);
  return { done: 'Status saved.' };
}

export async function addNote(id: string, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin('admin');
  const note = z.string().trim().min(1).max(4000).safeParse(form.get('note'));
  if (!note.success) return { error: 'Write a note of up to 4,000 characters.' };
  await (await getDb()).logActivity(Id.parse(id), 'note', note.data, admin.email);
  revalidatePath(`/admin/i2ii/${id}`);
  return { done: 'Note added.' };
}

export async function askGuardianAgain(id: string, _: FormState): Promise<FormState> {
  const admin = await requireAdmin('admin');
  const db = await getDb();
  const submission = await db.getSubmission(Id.parse(id));
  if (submission?.guardian_consent !== 'pending') return { error: 'Consent is not pending.' };
  const sent = await sendGuardianRequest(submission, guardianUrl(id));
  await db.logActivity(
    id,
    sent ? 'guardian_email_sent' : 'guardian_email_failed',
    null,
    admin.email,
  );
  revalidatePath(`/admin/i2ii/${id}`);
  return sent ? { done: 'Email sent.' } : { error: 'The email could not be sent.' };
}

/** Paid: send a new link. Not paid: ask Razorpay whether a payment went through unnoticed. */
export async function fixPurchase(id: string, _: FormState): Promise<FormState> {
  await requireAdmin('admin');
  const purchase = await (await getDb()).getPurchase(Id.parse(id));
  if (!purchase) return { error: 'Purchase not found.' };
  try {
    if (purchase.payment_status === 'paid') {
      return (await resendGuide(purchase))
        ? { done: 'Link sent.' }
        : { error: 'The email could not be sent.' };
    }
    const { state } = await reconcilePurchase(purchase);
    revalidatePath('/admin/i2ii/purchases');
    return state === 'paid'
      ? { done: 'Payment found. Link sent.' }
      : { done: 'Razorpay shows no completed payment.' };
  } catch (error) {
    console.error('[i2ii] purchase check failed', error);
    return { error: 'Razorpay could not be reached.' };
  }
}
