import type { Metadata } from 'next';
import { Article } from '@/components/i2ii/Article';
import { Contact } from '@/components/i2ii/Contact';
import { RecoverForm } from './RecoverForm';

export const metadata: Metadata = {
  title: 'Get your download link again',
  robots: { index: false },
};

export default function RecoverPage() {
  return (
    <Article title="Get your download link again">
      <p>
        Lost the email, or paid and never received your guide or Idea Bank? Enter the email address
        you used and we will check your payments and send a new link for each.
      </p>
      <RecoverForm />
      <p className="text-muted">
        Still stuck? Please <Contact />.
      </p>
    </Article>
  );
}
