import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Article } from '@/components/i2ii/Article';
import { features } from '@/lib/i2ii/config';
import { getDb } from '@/lib/i2ii/db';
import { readToken } from '@/lib/i2ii/tokens';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Parent or guardian consent',
  robots: { index: false, follow: false },
  referrer: 'same-origin',
};

async function respond(token: string, form: FormData) {
  'use server';
  const result = readToken(token, 'guardian');
  if (result.ok) {
    await (await getDb()).setGuardianConsent(result.payload.sub, form.get('answer') === 'agree');
  }
  redirect(`/i2ii/guardian/${token}`);
}

export default async function GuardianPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = features().submissions ? readToken(token, 'guardian') : null;
  const submission = result?.ok ? await (await getDb()).getSubmission(result.payload.sub) : null;

  if (!submission) {
    return (
      <Article title="This link does not work">
        <p>
          It may have expired. Ask the young person who sent it to submit the form again, or reply
          to our email.
        </p>
      </Article>
    );
  }
  if (submission.guardian_consent === 'confirmed') {
    return (
      <Article title="Thank you, your consent is recorded">
        <p>
          We will review the idea and may contact {submission.full_name} about it. To withdraw your
          consent at any time, reply to our email.
        </p>
      </Article>
    );
  }
  if (submission.guardian_consent === 'declined') {
    return (
      <Article title="You have declined">
        <p>
          We will not contact {submission.full_name} about this idea. To have the submission deleted
          as well, reply to our email.
        </p>
      </Article>
    );
  }
  const button = 'min-h-12 rounded-lg px-6 py-2 text-lg font-semibold';
  return (
    <Article title={`Do you consent for ${submission.full_name}?`}>
      <p>
        {submission.full_name} from {submission.city} shared an idea called “{submission.idea_name}”
        with I2II, a pre-incubation programme by Incubator.in, and named you as their parent or
        guardian.
      </p>
      <p>If you agree, our team may:</p>
      <ul>
        <li>keep and review the contact details and idea they sent us;</li>
        <li>contact them about the idea and relevant programmes.</li>
      </ul>
      <p>
        We will not send them marketing. The <Link href="/i2ii/privacy">Privacy Policy</Link>{' '}
        explains how we handle their information.
      </p>
      <form action={respond.bind(null, token)} className="flex flex-wrap gap-3 pt-2">
        <button
          name="answer"
          value="agree"
          className={`${button} bg-brand text-white hover:bg-brand-ink`}
        >
          I am their parent or guardian and I agree
        </button>
        <button
          name="answer"
          value="decline"
          className={`${button} border-2 border-brand text-brand-ink hover:bg-mist`}
        >
          I do not agree
        </button>
      </form>
    </Article>
  );
}
