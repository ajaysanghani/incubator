import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/i2ii/admin-auth';
import { getDb } from '@/lib/i2ii/db';
import { deliver } from '@/lib/i2ii/deliver';
import { attachmentDelivery } from '@/lib/i2ii/storage';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const submission = z.uuid().safeParse(id).success
    ? await (await getDb()).getSubmission(id)
    : null;
  const file = submission?.attachment_url && (await attachmentDelivery(submission.attachment_url));
  return file ? deliver(file) : notFound();
}
