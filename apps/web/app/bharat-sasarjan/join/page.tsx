import type { Metadata } from 'next';
import { FormPage } from '@/components/venture-studio/FormPage';
import { StudioForm } from '@/components/venture-studio/StudioForm';
import { PANEL_SIZE, STUDIO_COLOR, STUDIO_PATH } from '@/lib/venture-studio/content';

export const metadata: Metadata = {
  title: { absolute: 'Join as a panelist or CoCreator · Bharat SaSarjan' },
  description:
    'Join Bharat SaSarjan as a panelist, mentor, funder, partner or collaborator, and help founders build ventures for Bharat.',
  alternates: { canonical: `${STUDIO_PATH}/join` },
};

export default function JoinPage() {
  return (
    <FormPage
      color={STUDIO_COLOR}
      title="Join as a panelist or CoCreator"
      intro={
        <p>
          Each cohort has room for {PANEL_SIZE} panelists, all with equal standing, and Demo Day
          brings together our Ecosystem of CoCreators. Tell us how you would like to take part.
        </p>
      }
      aside={
        <>
          <h2 className="text-xl font-bold">Ways to take part</h2>
          <ul className="mt-3 grid gap-2">
            <li>
              <b>Panelist:</b> join a cohort&rsquo;s expert panel
            </li>
            <li>
              <b>Mentor:</b> guide teams between panel sessions
            </li>
            <li>
              <b>Funder:</b> meet teams at Demo Day
            </li>
            <li>
              <b>Partner or collaborator:</b> offer pilots, space or services
            </li>
          </ul>
        </>
      }
    >
      <StudioForm kind="join" />
    </FormPage>
  );
}
