import type { Metadata } from 'next';
import { Article } from '@/components/i2ii/Article';
import { Contact } from '@/components/i2ii/Contact';
import { RecoverForm } from './RecoverForm';

export const metadata: Metadata = {
  title: 'Get your guide link again',
  robots: { index: false },
};

export default function RecoverPage() {
  return (
    <Article title="Get your guide link again">
      <p>
        Lost the email, or paid and never received the guide? Enter the email address you used and
        we will check your payment and send a new link.
      </p>
      <RecoverForm />
      <p className="text-muted">
        Still stuck? Please <Contact />.
      </p>
    </Article>
  );
}
