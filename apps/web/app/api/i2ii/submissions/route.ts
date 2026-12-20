import { after } from 'next/server';
import { fieldErrors, IdeaSubmission } from '@incubator/core';
import { detectAttachment, MAX_ATTACHMENT_BYTES } from '@/lib/i2ii/attachment';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { sendGuardianRequest, sendIdeaConfirmation, sendTeamNotification } from '@/lib/i2ii/email';
import {
  clientIp,
  isSameOrigin,
  NOT_OPEN,
  problem,
  TOO_MANY,
  UNEXPECTED,
  withinLimit,
} from '@/lib/i2ii/http';
import { saveAttachment } from '@/lib/i2ii/storage';
import { guardianUrl } from '@/lib/i2ii/guardian';
import { newReferenceNumber } from '@/lib/i2ii/tokens';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!isSameOrigin(request.headers)) return problem(403, 'Please submit the form from our site.');
  if (!features().submissions) return problem(503, NOT_OPEN);

  let form: FormData;
  let input: unknown;
  try {
    form = await request.formData();
    input = JSON.parse(String(form.get('payload')));
  } catch {
    return problem(400, 'We could not read the form. Please try again.');
  }
  // A field people cannot see. Only scripts fill it in.
  if (form.get('fax_extension')) return problem(400, 'We could not accept this submission.');

  const parsed = IdeaSubmission.safeParse(input);
  if (!parsed.success) {
    return problem(422, 'Some answers need another look.', fieldErrors(parsed.error));
  }
  const idea = parsed.data;

  try {
    const db = await getDb();
    const allowed =
      (await withinLimit(db, 'idea-ip', clientIp(request.headers))) &&
      (await withinLimit(db, 'idea-email', idea.email));
    if (!allowed) return problem(429, TOO_MANY);

    let attachmentPath: string | null = null;
    const file = form.get('attachment');
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        return problem(422, 'The file is too large.', { attachment: 'Choose a file under 4 MB' });
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      const type = detectAttachment(file.name, bytes);
      if (!type) {
        return problem(422, 'We cannot accept this file.', {
          attachment: 'Choose a PDF, PPTX, DOCX, PNG or JPG file',
        });
      }
      attachmentPath = await saveAttachment(
        `${idea.clientToken}.${type.extension}`,
        bytes,
        type.contentType,
      );
    }

    const saved = await db.createSubmission({
      ...idea,
      attachmentPath,
      referenceNumber: newReferenceNumber(),
    });

    if (saved.created) {
      await db.track('idea_form_completed');
      // The idea is already safe; a slow or failing email must not hold up the answer.
      after(async () => {
        const submission = await db.getSubmission(saved.id);
        if (!submission) return;
        const confirmed = await sendIdeaConfirmation(submission);
        await db.logActivity(
          saved.id,
          confirmed ? 'confirmation_email_sent' : 'confirmation_email_failed',
          null,
        );
        if (submission.guardian_consent === 'pending') {
          const asked = await sendGuardianRequest(submission, guardianUrl(saved.id));
          await db.logActivity(
            saved.id,
            asked ? 'guardian_email_sent' : 'guardian_email_failed',
            null,
          );
        }
        await sendTeamNotification(submission);
      });
    }
    return Response.json({
      referenceNumber: saved.referenceNumber,
      guardianPending: idea.guardianConsent === 'pending',
    });
  } catch (error) {
    console.error('[i2ii] submission failed', error);
    return problem(500, `${UNEXPECTED} Your answers are still here.`);
  }
}
