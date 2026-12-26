import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDE, IDEA_BANK_A } from '@incubator/core';
import { Article } from '@/components/i2ii/Article';
import { Contact } from '@/components/i2ii/Contact';

export const metadata: Metadata = {
  title: 'I2II Refund and Cancellation Policy',
  description: 'When and how we refund purchases of the pre-incubation guide and the Idea Bank.',
  alternates: { canonical: '/i2ii/refund-policy' },
};

export default function RefundPolicyPage() {
  return (
    <Article title="Refund and cancellation policy">
      <p>
        This policy covers our digital downloads: the {GUIDE.name} ({GUIDE.priceLabel}) and Idea
        Bank Series A and Series B ({IDEA_BANK_A.priceLabel} each). Last updated 26 December 2026.
      </p>
      <h2>When we refund you in full</h2>
      <ul>
        <li>You were charged more than once for the same purchase.</li>
        <li>You paid and we could not get the PDF to you.</li>
        <li>The file is damaged or is materially different from what this site describes.</li>
      </ul>
      <p>
        Tell us within 7 days of paying. Because you receive the complete PDF immediately, we
        otherwise do not refund a purchase after it has been downloaded.
      </p>
      <h2>Cancelling</h2>
      <p>
        You can close the checkout at any time before paying and nothing is charged. If you paid but
        have not downloaded the PDF, ask within 7 days and we will cancel the purchase and refund
        you.
      </p>
      <h2>Paid but no PDF?</h2>
      <p>
        First try <Link href="/i2ii/guide/recover">getting your link again</Link>. It finds payments
        that were confirmed late.
      </p>
      <h2>How to ask</h2>
      <p>
        To request a refund, <Contact /> with the email address you used and your Razorpay payment
        ID. We refund to the original payment method. Banks usually take 5 to 7 working days to show
        it. A refund ends your access to the download.
      </p>
      <p>Nothing here limits your rights under Indian consumer protection law.</p>
    </Article>
  );
}
