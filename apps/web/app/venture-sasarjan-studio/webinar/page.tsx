import type { Metadata } from 'next';
import { FormPage } from '@/components/venture-studio/FormPage';
import { StudioForm } from '@/components/venture-studio/StudioForm';
import { STUDIO_COLOR, STUDIO_PATH } from '@/lib/venture-studio/content';

export const metadata: Metadata = {
  title: { absolute: 'Register for the 20 January webinar · Venture SaSarjan Studio' },
  description:
    'Register for the Venture SaSarjan Studio launch webinar on 20 January 2027. Meet the lead experts and learn how Cohort 1 works.',
  alternates: { canonical: `${STUDIO_PATH}/webinar` },
};

export default function WebinarPage() {
  return (
    <FormPage
      color={STUDIO_COLOR}
      title="Register for the 20 January webinar"
      intro={
        <p>
          The launch webinar opens Cohort 1. Meet the lead experts, hear how the panels work and ask
          your questions before you apply.
        </p>
      }
      aside={
        <>
          <h2 className="text-xl font-bold">At the webinar</h2>
          <ul className="mt-3 grid gap-2">
            <li>How expert-panel cohorts work</li>
            <li>Incubation or Acceleration: which track fits you</li>
            <li>The Cohort 1 timeline, up to Demo Day in June 2027</li>
            <li>Your questions, answered live</li>
          </ul>
        </>
      }
    >
      <StudioForm kind="webinar" />
    </FormPage>
  );
}
