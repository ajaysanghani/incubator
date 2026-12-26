import type { Metadata } from 'next';
import Link from 'next/link';
import { getProduct, GUIDE } from '@incubator/core';
import { Article } from '@/components/i2ii/Article';
import { features } from '@/lib/i2ii/config';
import { checkGuideAccess, GUIDE_LINK_DAYS } from '@/lib/i2ii/purchase';

export const dynamic = 'force-dynamic';
// The address itself grants access, so keep it out of search engines and referrer headers.
export const metadata: Metadata = {
  title: 'Your download',
  robots: { index: false, follow: false },
  referrer: 'same-origin',
};

const PROBLEMS: Record<string, string> = {
  limit: 'This link has been used many times today. Please try again tomorrow.',
  unavailable:
    'The file is not available right now. Your purchase is safe; please try again in a few minutes.',
};
const button =
  'inline-flex min-h-12 items-center rounded-lg bg-brand px-6 text-lg font-semibold text-white hover:bg-brand-ink';

export default async function GuidePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ problem?: string | string[] }>;
}) {
  const { token } = await params;
  const { problem } = await searchParams;
  const access = features().submissions
    ? await checkGuideAccess(token)
    : ({ ok: false, reason: 'invalid' } as const);

  if (!access.ok) {
    return (
      <Article
        title={access.reason === 'expired' ? 'This link has expired' : 'This link does not work'}
      >
        <p>
          Download links last {GUIDE_LINK_DAYS} days. If you have paid, we can email you a new one
          straight away.
        </p>
        <p>
          <Link href="/i2ii/guide/recover" className={button}>
            Get a new link
          </Link>
        </p>
      </Article>
    );
  }

  const { purchase } = access;
  const product = getProduct(purchase.product_code);
  const isGuide = product.productCode === GUIDE.productCode;
  const message = typeof problem === 'string' ? PROBLEMS[problem] : undefined;
  return (
    <Article
      title={isGuide ? 'Your guide is ready' : 'Your Idea Bank is ready'}
      {...(!isGuide && { back: { href: '/ideabank', label: 'Back to the Idea Bank' } })}
    >
      <p className="text-lg">
        Thank you, {purchase.customer_name}. Your payment is confirmed and the {product.name} is
        yours to keep.
      </p>
      {message && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
          {message}
        </p>
      )}
      <p>
        <a href={`/api/i2ii/download/${token}`} className={button}>
          Download the PDF
        </a>
      </p>
      <p>
        {purchase.guide_email_sent_at
          ? `We have also emailed this link to ${purchase.email}.`
          : 'Save the file now. If you need it again, you can request a new link at any time.'}{' '}
        This page works for {GUIDE_LINK_DAYS} days. Please do not share it.
      </p>
      <p className="text-muted">Payment reference: {purchase.payment_id}</p>
      <h2>What to do next</h2>
      {isGuide ? (
        <p>
          Start with Module 1 and its self-assessment. Then{' '}
          <Link href="/i2ii#share">share your idea</Link> if you have not already.
        </p>
      ) : (
        <p>
          Follow one vertical from the first chapter to the last and shortlist five ideas. Run the
          first test on one of them, then <Link href="/i2ii#share">tell us about it</Link>.
        </p>
      )}
    </Article>
  );
}
