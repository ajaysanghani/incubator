import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDE } from '@incubator/core';
import { Article } from '@/components/i2ii/Article';
import { Contact } from '@/components/i2ii/Contact';

export const metadata: Metadata = {
  title: 'I2II Terms',
  description: 'Terms for sharing an idea with I2II and buying the pre-incubation guide.',
  alternates: { canonical: '/i2ii/terms' },
};

export default function TermsPage() {
  return (
    <Article title="I2II Terms">
      <p>
        These terms apply when you share an idea or buy the {GUIDE.name} on Incubator.in. Last
        updated 21 December 2026.
      </p>
      <h2>Sharing an idea</h2>
      <ul>
        <li>You keep ownership of your idea. Submitting it transfers no rights to us.</li>
        <li>
          Do not include confidential information. We may already know of, or later receive, similar
          ideas from others.
        </li>
        <li>A submission does not guarantee a reply, acceptance, incubation or funding.</li>
      </ul>
      <h2>The guide</h2>
      <ul>
        <li>
          The price is {GUIDE.priceLabel}, paid once, for a downloadable PDF. There is no
          subscription.
        </li>
        <li>
          It is for your personal use. You may print it and fill it in. Please do not resell,
          republish or share the file or your download link.
        </li>
        <li>
          It is delivered online: a download button after payment and a link by email. Nothing is
          shipped.
        </li>
        <li>If you are under 18, a parent or guardian must make the purchase for you.</li>
      </ul>
      <h2>Not professional advice</h2>
      <p>
        The guide and this website are educational. They are not legal, tax, financial or investment
        advice. Laws, thresholds and procedures change. Confirm what applies to you with a qualified
        chartered accountant, company secretary or lawyer before you act.
      </p>
      <h2>Refunds and questions</h2>
      <p>
        See the <Link href="/i2ii/refund-policy">refund policy</Link>. For anything else,{' '}
        <Contact />. These terms are governed by the laws of India, and nothing in them limits
        rights you have under consumer protection law.
      </p>
    </Article>
  );
}
