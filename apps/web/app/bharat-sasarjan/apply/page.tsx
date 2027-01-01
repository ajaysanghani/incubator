import type { Metadata } from 'next';
import { z } from 'zod';
import { STUDIO_TRACKS } from '@incubator/core';
import { FormPage } from '@/components/venture-studio/FormPage';
import { ApplicantGets } from '@/components/venture-studio/parts';
import { StudioForm } from '@/components/venture-studio/StudioForm';
import {
  APPLICATION_FEE,
  COHORTS,
  OLD_COHORT_SLUGS,
  STUDIO_COLOR,
  STUDIO_PATH,
  cohortSlug,
} from '@/lib/venture-studio/content';

export const metadata: Metadata = {
  title: { absolute: 'Apply to Bharat SaSarjan, Cohort 1 · Incubator.in' },
  description:
    'Apply for Incubation or Acceleration in Cohort 1 of Bharat SaSarjan. Applications are open from 1 January to 31 March 2027.',
  alternates: { canonical: `${STUDIO_PATH}/apply` },
};

const Query = z.object({
  track: z.enum(['incubation', 'acceleration']).optional().catch(undefined),
  // Links shared before the cohorts were renamed still pick the right one.
  cohort: z
    .string()
    .transform((slug) => OLD_COHORT_SLUGS[slug] ?? slug)
    .pipe(cohortSlug)
    .optional()
    .catch(undefined),
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ApplyPage({ searchParams }: Props) {
  const query = Query.parse(await searchParams);
  const cohort = query.cohort ? COHORTS[query.cohort] : null;
  const initial: Record<string, string> = {};
  if (query.track)
    initial.track = query.track === 'incubation' ? STUDIO_TRACKS[0] : STUDIO_TRACKS[1];
  if (cohort) initial.cohort = cohort.name;
  return (
    <FormPage
      color={cohort?.color ?? STUDIO_COLOR}
      title={cohort ? `Apply to the ${cohort.name} cohort` : 'Apply to Cohort 1'}
      intro={
        <p>
          Choose Incubation if you have an idea or early prototype, or Acceleration if you already
          have customers or revenue. Applications are open from 1 January to 31 March 2027.
        </p>
      }
      aside={
        <>
          <p className="font-wide text-5xl leading-none font-bold text-(--c)">{APPLICATION_FEE}</p>
          <h2 className="mt-2 text-xl font-bold">Application fee</h2>
          <p className="mt-1 mb-4 text-muted">Every applicant receives all three:</p>
          <div className="rounded-xl bg-canvas p-2">
            <ApplicantGets stacked />
          </div>
        </>
      }
    >
      <StudioForm kind="apply" initial={initial} />
    </FormPage>
  );
}
