import 'server-only';
import { getProduct, GUIDE } from '@incubator/core';
import { siteUrl } from '@/lib/seo';
import { readConfig } from './config';
import type { Purchase, Submission } from './db';

interface Message {
  to: string;
  subject: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  after?: string[];
  sign?: string;
  idempotencyKey?: string;
}

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
}

const I2II_SIGN = 'I2II, Idea to Income & Impact, by Incubator.in';

export function renderEmail({ paragraphs, button, after = [], sign = I2II_SIGN }: Message) {
  const p = (text: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#0f172a">${escapeHtml(text)}</p>`;
  const html = [
    '<!doctype html><html lang="en"><body style="margin:0;background:#f8fafc;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif">',
    '<div style="max-width:560px;margin:0 auto;padding:32px 24px;background:#ffffff">',
    ...paragraphs.map(p),
    button
      ? `<p style="margin:24px 0"><a href="${escapeHtml(button.url)}" style="display:inline-block;background:#0b5cad;color:#ffffff;padding:12px 20px;border-radius:8px;font-weight:600;text-decoration:none">${escapeHtml(button.label)}</a></p>`
      : '',
    ...after.map(p),
    `<p style="margin:32px 0 0;font-size:14px;color:#475569">${escapeHtml(sign)}</p>`,
    '</div></body></html>',
  ].join('');
  const text = [
    ...paragraphs,
    ...(button ? [`${button.label}: ${button.url}`] : []),
    ...after,
    sign,
  ].join('\n\n');
  return { html, text };
}

/** Returns whether the message was accepted. Never throws: email must not break a purchase. */
async function send(message: Message): Promise<boolean> {
  const { email } = readConfig();
  if (!email) return false;
  try {
    const res = await fetch(`${email.apiUrl}/emails`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${email.apiKey}`,
        'content-type': 'application/json',
        ...(message.idempotencyKey && { 'idempotency-key': message.idempotencyKey }),
      },
      body: JSON.stringify({
        from: email.from,
        to: [message.to],
        subject: message.subject,
        ...(email.replyTo && { reply_to: email.replyTo }),
        ...renderEmail(message),
      }),
      signal: AbortSignal.timeout(8_000),
    });
    // 409 with a key means the same message is already on its way from a parallel request.
    if (res.ok || (res.status === 409 && message.idempotencyKey)) return true;
    console.error('[i2ii] email rejected', res.status);
  } catch (error) {
    console.error('[i2ii] email failed', error instanceof Error ? error.name : 'unknown');
  }
  return false;
}

const firstName = (name: string) => name.split(/\s+/)[0] ?? name;

export function sendIdeaConfirmation(s: Submission): Promise<boolean> {
  const waiting = s.guardian_consent === 'pending';
  return send({
    to: s.email,
    subject: `We have your idea: ${s.reference_number}`,
    paragraphs: [
      `Hello ${firstName(s.full_name)},`,
      `Thank you for sharing “${s.idea_name}”. Your entrepreneurial journey has begun. Your reference number is ${s.reference_number}.`,
      waiting
        ? `Because you are under 18, we have emailed ${s.guardian_name} to ask for their consent. We will not review or discuss your idea with you until they agree.`
        : 'Our team will read what you sent and contact you if we need more detail or see a way to help. Submitting an idea does not guarantee incubation or funding.',
      `While you wait, the ${GUIDE.name} explains what to work through before you start a venture. It costs ${GUIDE.priceLabel}, once.`,
    ],
    button: { label: 'See what the guide covers', url: `${siteUrl()}/i2ii#guide` },
    idempotencyKey: `i2ii-idea-${s.id}`,
  });
}

export function sendGuardianRequest(s: Submission, url: string): Promise<boolean> {
  return send({
    to: s.guardian_email!,
    subject: `Your consent is needed for ${firstName(s.full_name)}’s idea submission`,
    paragraphs: [
      `Hello ${s.guardian_name},`,
      `${s.full_name} shared an idea with I2II, a pre-incubation programme run by Incubator.in, and named you as their parent or guardian.`,
      'They told us they are under 18, so we will not contact them about the idea unless you agree.',
    ],
    button: { label: 'Review and respond', url },
    after: [
      'If you do not know this person or do nothing, we will not follow up with them. The link works for 30 days.',
    ],
  });
}

export function sendTeamNotification(s: Submission): Promise<boolean> {
  const to = readConfig().email?.notify;
  if (!to) return Promise.resolve(false);
  return send({
    to,
    subject: `New idea: ${s.reference_number}`,
    paragraphs: [
      `“${s.idea_name}” was submitted from ${s.city}, ${s.state}.`,
      `Category: ${s.industry_category}. Stage: ${s.venture_stage}.`,
    ],
    button: { label: 'Open in the dashboard', url: `${siteUrl()}/admin/i2ii/${s.id}` },
    idempotencyKey: `i2ii-notify-${s.id}`,
  });
}

export function sendProductEmail(
  purchase: Purchase,
  url: string,
  options: { idempotencyKey?: string } = {},
): Promise<boolean> {
  const product = getProduct(purchase.product_code);
  const isGuide = product.productCode === GUIDE.productCode;
  const noun = isGuide ? 'guide' : 'Idea Bank';
  return send({
    to: purchase.email,
    subject: `Your ${noun}: ${product.name}`,
    paragraphs: [
      `Hello ${firstName(purchase.customer_name)},`,
      `Your payment of ₹${purchase.amount / 100} is confirmed and your ${noun} is ready. Payment reference: ${purchase.payment_id}.`,
    ],
    button: { label: `Download your ${noun}`, url },
    after: [
      `The link works for 30 days. After that, request a new one at ${siteUrl()}/i2ii/guide/recover using this email address.`,
      ...(isGuide
        ? [
            'A good way to start: read Module 1, then do the self-assessment before anything else.',
            `If you have not told us about your idea yet, you can do that at ${siteUrl()}/i2ii#share.`,
          ]
        : [
            'A good way to start: follow one vertical from the first chapter to the last, shortlist five ideas, then run the first test on one of them.',
            `When you have picked an idea, tell us about it at ${siteUrl()}/i2ii#share. Sharing is free.`,
          ]),
    ],
    ...(!isGuide && { sign: 'Idea Bank by Incubator.in' }),
    ...options,
  });
}
