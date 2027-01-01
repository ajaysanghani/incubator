import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ApplicantGets,
  CtaButton,
  CtaRow,
  ExpertPhoto,
  FactCards,
  PanelStage,
  Timeline,
  Tracks,
  h2,
  wrap,
} from '@/components/venture-studio/parts';
import {
  APPLICATION_FEE,
  COHORTS,
  COHORT_GROUPS,
  COHORT_SLUGS,
  CTAS,
  PANEL_SIZE,
  STUDIO_NAME,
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
  const title = `${c.name} cohort · ${STUDIO_NAME}`;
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
  const openSeats = PANEL_SIZE - c.panelists.length;
  const group = COHORT_GROUPS.find((g) => (g.slugs as readonly string[]).includes(c.slug));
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
                {STUDIO_NAME}
              </Link>{' '}
              · <span className="text-(--c)">{group?.name}</span>
            </p>
            <h1 className="font-wide mt-3 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
              {c.name} cohort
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
            <PanelStage title={`${c.name} panel`} panelists={c.panelists} />
          </div>
        </div>
      </section>

      <section aria-labelledby="why" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="why" className={h2}>
            Why {c.topic} in India, now
          </h2>
          <FactCards facts={c.why} />
        </div>
      </section>

      {c.opportunities && (
        <section aria-labelledby="opportunities">
          <div className={`${wrap} pt-14 sm:pt-20`}>
            <h2 id="opportunities" className={h2}>
              Opportunities in {c.topic}
            </h2>
            <p className="mt-3 max-w-2xl text-muted">
              Places where a new venture could start. Use them as a spark, not a limit.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {c.opportunities.map((o) => (
                <li key={o.title} className="rounded-2xl border border-line p-5">
                  <h3 className="text-lg font-bold">{o.title}</h3>
                  <p className="mt-2">{o.text}</p>
                  {o.source && (
                    <a
                      href={o.source.url}
                      className="mt-2 inline-block text-sm text-muted underline"
                    >
                      Source: {o.source.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="challenges">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="challenges" className={h2}>
            Challenges we welcome
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Each challenge names the result we want, not the solution. How you get there is yours to
            invent. Bring one of these, or another outcome in {c.topic} that you care about.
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
          <p className="mt-3 max-w-2xl text-muted">
            A panel has {PANEL_SIZE} seats, and every panelist has equal standing.
          </p>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {c.panelists.map((p) => (
              <li
                key={p.name}
                className="flex flex-col gap-4 rounded-2xl border border-line p-6 sm:flex-row"
              >
                <ExpertPhoto panelist={p} color={c.color} size="lg" />
                <div>
                  <h3 className="font-wide text-2xl font-bold">{p.name}</h3>
                  <p className="font-semibold text-(--c)">{p.role}</p>
                  <p className="mt-3">{p.bio}</p>
                  {p.linkedin && (
                    <a
                      href={p.linkedin}
                      className="mt-2 inline-flex min-h-11 items-center font-semibold underline"
                    >
                      {p.name} on LinkedIn
                    </a>
                  )}
                </div>
              </li>
            ))}
            <li className="flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-line p-6">
              <h3 className="text-xl font-bold">
                {c.panelists.length ? `${openSeats} open seats` : 'This panel is forming now'}
              </h3>
              <p className="text-muted">
                Do you know {c.topic} well? Take a seat and help founders build for Bharat.
              </p>
              <CtaButton cta={CTAS.panelist} />
            </li>
          </ul>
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
            Build the future of {c.topic} with us
          </h2>
          <CtaRow ctas={[incubation, acceleration, CTAS.webinar, CTAS.panelist]} />
        </div>
      </section>
    </div>
  );
}
