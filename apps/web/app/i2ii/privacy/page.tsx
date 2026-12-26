import type { Metadata } from 'next';
import { Article } from '@/components/i2ii/Article';
import { Contact } from '@/components/i2ii/Contact';

export const metadata: Metadata = {
  title: 'I2II Privacy Policy',
  description:
    'What we collect when you share an idea or buy the guide or Idea Bank, and your choices.',
  alternates: { canonical: '/i2ii/privacy' },
};

export default function PrivacyPage() {
  return (
    <Article title="I2II Privacy Policy">
      <p>
        This policy covers the I2II and Idea Bank pages of Incubator.in: the idea form, the paid
        guide and Idea Bank, and the emails that go with them. Last updated 26 December 2026.
      </p>
      <h2>What we collect and why</h2>
      <ul>
        <li>
          <strong>When you share an idea:</strong> your name, email, mobile number, city, state, age
          group, profile, what you tell us about your idea, and any file you attach. We use these to
          review your idea and contact you about it and relevant programmes.
        </li>
        <li>
          <strong>When you buy the guide or the Idea Bank:</strong> your name, email, mobile number
          and the payment reference, amount and status. We use these to deliver your PDF, help you
          recover it, and keep the records the law requires.
        </li>
        <li>
          <strong>When you visit:</strong> anonymous counts, such as how many people started the
          form. We do not set analytics cookies or identify visitors. To stop abuse, we keep a
          scrambled form of your internet address for a short time.
        </li>
      </ul>
      <p>
        Please do not send confidential information, trade secrets, patent-sensitive details or
        source code. Sending us your idea does not transfer ownership of it.
      </p>
      <h2>Drafts on your device</h2>
      <p>
        The form saves your idea answers in your browser for up to 7 days and your personal details
        until you close the tab. Drafts are not sent to us until you submit.
      </p>
      <h2>Under 18</h2>
      <p>
        If you are under 18, we ask for a parent or guardian’s name and email and request their
        consent. Until they agree, we do not follow up with you. We never add under-18s to marketing
        lists.
      </p>
      <h2>Who handles your data for us</h2>
      <ul>
        <li>Vercel hosts the website.</li>
        <li>Supabase stores submissions, purchase records and attachments.</li>
        <li>
          Razorpay processes payments. Your card, UPI or bank details go to Razorpay; we never see
          or store them.
        </li>
        <li>Resend delivers our emails.</li>
      </ul>
      <p>
        These providers may process data outside India. We do not sell your data, and we do not
        share your idea outside our review team without asking you.
      </p>
      <h2>How long we keep it</h2>
      <p>
        We keep idea submissions while we are engaging with you and delete them when you ask. We
        keep purchase records for as long as tax and accounting law requires.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask for a copy of your data, correct it, withdraw your consent, or have it deleted.
        Marketing emails are optional and separate from everything else. To do any of these, or to
        raise a complaint, <Contact />. Include your reference number if you have one.
      </p>
    </Article>
  );
}
