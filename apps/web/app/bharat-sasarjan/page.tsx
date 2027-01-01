import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ApplicantGets,
  CtaButton,
  CtaRow,
  ExpertPhoto,
  FactCards,
  Faq,
  PanelStage,
  Timeline,
  Tracks,
  h2,
  wrap,
} from '@/components/venture-studio/parts';
import {
  APPLICATION_FEE,
  BHARAT_FACTS,
  COHORTS,
  COHORT_GROUPS,
  COHORT_SLUGS,
  CTAS,
  STAKEHOLDERS,
  STUDIO_COLOR,
  STUDIO_PATH,
  VENTURE_LEVELS,
  type Cohort,
} from '@/lib/venture-studio/content';

const TITLE = 'Bharat SaSarjan: Incubate and Accelerate ventures for Bharat';
const DESCRIPTION =
  'Bharat SaSarjan brings founders, experts, colleges, companies and funders together to build ventures in XR, cybersecurity, deep tech, quantum, higher education, cancer care, logistics and agriculture.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} · Incubator.in` },
  description: DESCRIPTION,
  alternates: { canonical: STUDIO_PATH },
  openGraph: {
    type: 'website',
    siteName: 'Incubator.in',
    locale: 'en_IN',
    url: STUDIO_PATH,
    title: TITLE,
    description: DESCRIPTION,
  },
};

/** Shown around the table at the top, in the order the cohorts are listed. */
const PANELISTS = COHORT_SLUGS.flatMap((slug) => COHORTS[slug].panelists);

const HOW = [
  [
    'Meet your panel',
    'Each panel brings together people who know the field well, and welcomes new panelists as it grows.',
  ],
  [
    'Pitch, learn, grow',
    'You present to the panel. They listen, question, mentor and back you, like co-creators, not critics.',
  ],
  [
    'Pick your track',
    'Apply for Incubation if you’re at the idea stage, or Acceleration if you already have customers.',
  ],
] as const;

const KEY_DATES = [
  ['1 Jan to 31 Mar 2027', 'Applications'],
  ['20 Jan 2027', 'Launch webinar'],
  ['June 2027', 'Demo Day'],
  [APPLICATION_FEE, 'Application fee'],
] as const;

const DEMO_DAY = [
  ['Who will be there', ['Collaborators', 'Funders', 'Mentors', 'Partners']],
  ['What founders can gain', ['Funding conversations', 'Pilots', 'Partners', 'Mentors']],
] as const;

function CohortCard({ cohort: c }: { cohort: Cohort }) {
  return (
    <li
      className="flex flex-col gap-3 rounded-2xl border border-line border-t-[6px] bg-white p-5"
      style={{ borderTopColor: c.color }}
    >
      <h4 className="text-xl font-bold" style={{ color: c.color }}>
        {c.name}
      </h4>
      <p className="text-muted">{c.summary}</p>
      {c.panelists.map((p) => (
        <div key={p.name} className="flex items-center gap-3.5">
          <ExpertPhoto panelist={p} color={c.color} size="sm" />
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className="text-sm text-muted">{p.role}</p>
          </div>
        </div>
      ))}
      {c.panelists.length === 0 && (
        <p>
          <a
            href={CTAS.panelist.href}
            className="inline-flex min-h-11 items-center font-semibold underline"
          >
            Join this panel
          </a>
        </p>
      )}
      <Link
        href={`${STUDIO_PATH}/${c.slug}`}
        className="mt-auto inline-flex min-h-11 items-center self-start rounded-lg border-2 px-4 py-1.5 font-semibold"
        style={{ borderColor: c.color }}
      >
        See cohort<span className="sr-only">: {c.name}</span>
      </Link>
    </li>
  );
}

export default function BharatSaSarjanPage() {
  return (
    <div style={{ '--c': STUDIO_COLOR } as React.CSSProperties}>
      <section>
        <div className={`${wrap} grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2`}>
          <div>
            <p className="font-wide text-lg font-semibold text-(--c)">
              Incubator.in · Cohort 1 is open for applications
            </p>
            <h1 className="font-wide mt-3 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
              Bharat SaSarjan: Incubate and Accelerate ventures for Bharat
            </h1>
            <p className="mt-5 max-w-xl text-xl text-muted">
              Together, let’s solve the unsolved problems of India.
            </p>
            <CtaRow ctas={[CTAS.webinar, CTAS.incubation, CTAS.acceleration]} />
            <dl className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
              {KEY_DATES.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-[0.95rem] text-muted">{label}</dt>
                  <dd className="font-wide text-lg font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="order-first lg:order-none">
            <PanelStage title="Bharat SaSarjan" panelists={PANELISTS} />
          </div>
        </div>
      </section>

      <section aria-labelledby="bharat" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="bharat" className={h2}>
            The opportunity in Bharat
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            India’s villages, small towns and growing cities need better health care, learning, farm
            incomes and delivery. Each gap is also an opening for a venture, and the talent and
            public support to fill it are growing.
          </p>
          <FactCards facts={BHARAT_FACTS} />
        </div>
      </section>

      <section aria-labelledby="stakeholders">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="stakeholders" className={h2}>
            How we bring everyone together
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            SaSarjan means co-creation: sa (together) + sarjan (creation). Like a potluck, everyone
            brings one dish and goes home having shared the whole meal.
          </p>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {STAKEHOLDERS.map((s) => (
              <li key={s.name} className="border-t-4 border-(--c) pt-3">
                <h3 className="text-xl font-bold">{s.name}</h3>
                <p className="mt-1">
                  <b>Bring:</b> {s.brings}
                </p>
                <p className="mt-1 text-muted">
                  <b>Gain:</b> {s.gains}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="cohorts" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="cohorts" className={h2}>
            Two types of cohort, woven together
          </h2>
          <p className="mt-4 max-w-3xl text-lg text-muted">
            Think of cloth: horizontal and vertical threads make it strong where they cross. XR can
            train nurses for cancer care, and cybersecurity can protect a college’s records.
          </p>
          {COHORT_GROUPS.map((group) => (
            <div key={group.id} id={group.id} className="mt-10 scroll-mt-24">
              <h3 className="font-wide text-2xl font-bold">{group.title}</h3>
              <p className="mt-1 text-muted">{group.text}</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {group.slugs.map((slug) => (
                  <CohortCard key={slug} cohort={COHORTS[slug]} />
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-10 flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-line bg-white p-6">
            <h3 className="text-xl font-bold">Join a panel, or propose a cohort</h3>
            <p className="text-muted">
              Know one of these fields well? We’re inviting panelists, mentors, funders and
              partners.
            </p>
            <CtaButton cta={CTAS.panelist} />
          </div>
        </div>
      </section>

      <section aria-labelledby="how">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="how" className={h2}>
            How it works
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Every cohort has its own expert panel, built around a technology such as XR or a sector
            such as Agriculture.
          </p>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {HOW.map(([title, text]) => (
              <li key={title} className="rounded-2xl border border-line p-6">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="tracks" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="tracks" className={h2}>
            Two tracks, one goal: a venture that lasts
          </h2>
          <Tracks />
        </div>
      </section>

      <section aria-labelledby="timeline">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="timeline" className={h2}>
            Cohort 1 runs from January to June 2027
          </h2>
          <p className="mt-3 text-muted">
            It begins with a webinar to bring founders, experts and partners together.
          </p>
          <Timeline />
        </div>
      </section>

      <section aria-labelledby="fee" className="bg-canvas">
        <div className={`${wrap} grid items-center gap-8 py-14 sm:py-20 md:grid-cols-[2fr_3fr]`}>
          <div>
            <p className="font-wide text-7xl leading-none font-bold text-(--c)">
              {APPLICATION_FEE}
            </p>
            <h2 id="fee" className={`${h2} mt-3`}>
              Application fee, with real value in return
            </h2>
            <p className="mt-3 text-muted">Every applicant receives all three.</p>
          </div>
          <ApplicantGets />
        </div>
      </section>

      <section aria-labelledby="types">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="types" className={h2}>
            20 venture types, from simple to frontier
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Every team tags one venture type when it applies, so the panel knows what kind of
            venture you’re building.
          </p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VENTURE_LEVELS.map((level, i) => (
              <li key={level.name} className="rounded-2xl bg-canvas p-5">
                <div className="mb-3 flex gap-1" aria-hidden="true">
                  {VENTURE_LEVELS.map((l, j) => (
                    <span
                      key={l.name}
                      className={`h-2 flex-1 rounded ${j <= i ? 'bg-ink' : 'bg-line'}`}
                    />
                  ))}
                </div>
                <h3 className="text-xl font-bold">
                  <span className="sr-only">Level {i + 1}: </span>
                  {level.name}
                </h3>
                <p className="mb-2 text-sm text-muted">{level.note}</p>
                <ul>
                  {level.types.map((t) => (
                    <li key={t} className="border-t border-line py-2 font-medium">
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="demo-day" className="bg-night text-white">
        <div className={`${wrap} py-14 sm:py-20`}>
          <p className="font-wide text-5xl leading-none font-bold sm:text-7xl">Demo Day</p>
          <h2 id="demo-day" className={`${h2} mt-3`}>
            June 2027, with our Ecosystem of CoCreators
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {DEMO_DAY.map(([title, items]) => (
              <div key={title} className="rounded-2xl border border-white/25 p-6">
                <h3 className="text-xl font-bold">{title}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {items.map((x) => (
                    <li
                      key={x}
                      className="rounded-full border border-white/70 px-3.5 py-1 font-semibold"
                    >
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="faq">
        <div className={`${wrap} max-w-3xl py-14 sm:py-20`}>
          <h2 id="faq" className={h2}>
            Questions founders ask
          </h2>
          <Faq />
        </div>
      </section>

      <section aria-labelledby="apply" className="bg-canvas">
        <div className={`${wrap} py-14 sm:py-20`}>
          <h2 id="apply" className={h2}>
            Ready to build with us?
          </h2>
          <p className="mt-3 text-muted">
            Applications for Cohort 1 are open from 1 January to 31 March 2027.
          </p>
          <CtaRow ctas={[CTAS.webinar, CTAS.incubation, CTAS.acceleration, CTAS.panelist]} />
        </div>
      </section>
    </div>
  );
}
