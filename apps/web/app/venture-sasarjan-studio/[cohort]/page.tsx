import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ApplicantGets,
  CtaRow,
  ExpertPhoto,
  PanelStage,
  Timeline,
  Tracks,
  h2,
  wrap,
} from '@/components/venture-studio/parts';
import {
  APPLICATION_FEE,
  COHORTS,
  COHORT_SLUGS,
  CTAS,
  PANEL_SIZE,
  STUDIO_PATH,
  cohortSlug,
} from '@/lib/venture-studio/content';

type Props = { params: Promise<{ cohort: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return COHORT_SLUGS.map((cohort) => ({ cohort }));
}

async function load(params: Props['params']) {
  const parsed = cohortSlug.safeParse((await params).cohort);
  return parsed.success ? COHORTS[parsed.data] : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await load(params);
  if (!c) return {};
  const title = `${c.name} cohort, led by ${c.lead} · Venture SaSarjan Studio`;
  const description = `${c.intro} Apply for Incubation or Acceleration in Cohort 1, 1 January to 31 March 2027.`;
  const url = `${STUDIO_PATH}/${c.slug}`;
  return {
    title: { absolute: `${title} · Incubator.in` },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      siteName: 'Incubator.in',
      locale: 'en_IN',
      url,
      title,
      description,
    },
  };
}

export default async function CohortPage({ params }: Props) {
  const c = await load(params);
  if (!c) notFound();
  const lower = c.name.toLowerCase();
  const forCohort = (cta: (typeof CTAS)['incubation']) => ({
    ...cta,
    href: `${cta.href}&cohort=${c.slug}`,
  });
  const incubation = forCohort(CTAS.incubation);
  const acceleration = forCohort(CTAS.acceleration);
  return (
    <div style={{ '--c': c.color } as React.CSSProperties}>
      <section>
        <div className={`${wrap} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2`}>
          <div>
            <p className="font-wide text-lg font-semibold">
              <Link href={STUDIO_PATH} className="underline">
                Venture SaSarjan Studio
              </Link>{' '}
              · <span className="text-(--c)">{c.name} cohort</span>
            </p>
            <h1 className="font-wide mt-3 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
              {c.name} cohort, led by {c.lead}
            </h1>
            <p className="mt-5 max-w-xl text-xl text-muted">{c.intro}</p>
            <CtaRow ctas={[incubation, acceleration, CTAS.webinar]} />
            <dl className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
              {[
                ['20 Jan 2027', 'Launch webinar'],
                ['31 Mar 2027', 'Applications close'],
                [APPLICATION_FEE, 'Application fee'],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[0.95rem] text-muted">{label}</dt>
                  <dd className="font-wide text-lg font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="order-first lg:order-none">
            <PanelStage title={`${c.name} expert panel`} photo={c.photo} initials={c.initials} />
          </div>
        </div>
      </section>

      <section aria-labelledby="why" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="why" className={h2}>
            Why {lower} in India, now
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {c.why.map((w) => (
              <li key={w.stat} className="rounded-2xl bg-white p-6">
                <p className="font-wide text-5xl leading-none font-bold text-(--c)">{w.stat}</p>
                <p className="mt-3">{w.text}</p>
                <a href={w.url} className="mt-2 inline-block text-sm text-muted underline">
                  Source: {w.source}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="challenges">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="challenges" className={h2}>
            Challenges we welcome
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Each challenge names the result we want, not the solution. How you get there is yours to
            invent. Bring one of these, or another {lower} outcome you care about.
          </p>
          <ul className="mt-6 grid gap-x-8 md:grid-cols-2">
            {c.challenges.map((p) => (
              <li key={p} className="flex gap-3 border-t border-line py-3.5">
                <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-(--c)" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="tracks" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="tracks" className={h2}>
            Choose your track
          </h2>
          <Tracks cohort={c} />
          <p className="mt-3 text-sm text-muted">Examples are for illustration only.</p>
        </div>
      </section>

      <section aria-labelledby="panel">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="panel" className={h2}>
            Your panel
          </h2>
          <p className="mt-3 text-muted">
            This panel starts with its lead expert and grows to {PANEL_SIZE}.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]">
            <div className="col-span-2 flex flex-col gap-4 rounded-2xl border border-line p-6 md:col-span-1 md:row-span-2">
              <ExpertPhoto cohort={c} size="lg" />
              <div>
                <h3 className="font-wide text-2xl font-bold">{c.lead}</h3>
                <p className="font-semibold text-(--c)">{c.role}</p>
              </div>
              <p>{c.bio}</p>
            </div>
            {Array.from({ length: PANEL_SIZE - 1 }, (_, i) => (
              <div
                key={i}
                className="flex flex-col justify-center gap-2 rounded-2xl border-2 border-dashed border-line p-5 text-muted"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-full border-2 border-dashed border-line text-2xl"
                >
                  +
                </span>
                <b>More panelists joining soon</b>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="timeline" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="timeline" className={h2}>
            Cohort 1 timeline
          </h2>
          <Timeline />
        </div>
      </section>

      <section aria-labelledby="gets">
        <div className={`${wrap} grid items-center gap-8 py-14 sm:py-20 md:grid-cols-[2fr_3fr]`}>
          <div>
            <p className="font-wide text-7xl leading-none font-bold text-(--c)">
              {APPLICATION_FEE}
            </p>
            <h2 id="gets" className={`${h2} mt-3`}>
              What you get when you apply
            </h2>
            <p className="mt-3 text-muted">
              Shortlisted teams then join panel sessions and mentoring from April to May, and the
              strongest present at Demo Day in June 2027.
            </p>
          </div>
          <div className="rounded-2xl bg-canvas p-3">
            <ApplicantGets />
          </div>
        </div>
      </section>

      <section aria-labelledby="apply" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="apply" className={h2}>
            Build the future of {lower} with {c.lead}
          </h2>
          <CtaRow ctas={[incubation, acceleration, CTAS.webinar, CTAS.panelist]} />
        </div>
      </section>
    </div>
  );
}
