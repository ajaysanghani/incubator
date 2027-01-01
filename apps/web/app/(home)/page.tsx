import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDE, IDEA_BANK_A } from '@incubator/core';
import { GetGuideLink, ShareIdeaLink } from '@/components/i2ii/Actions';
import { IdeaGrid } from '@/components/ideabank/IdeaGrid';
import { UntangledLine } from '@/components/i2ii/UntangledLine';
import { STAGES } from '@/lib/i2ii/content';
import { COHORTS, COHORT_GROUPS, STUDIO_NAME, STUDIO_PATH } from '@/lib/venture-studio/content';
import { jsonLdScript, siteUrl } from '@/lib/seo';

const TITLE = 'Incubator.in — India’s virtual incubator for early-stage founders';
const DESCRIPTION =
  'Thinking of starting up? Incubator.in is a virtual incubator that helps you test an idea, prepare properly and build a venture that creates income and impact, from anywhere in India.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Incubator.in',
    locale: 'en_IN',
    url: '/',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/i2ii/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION },
};

const REASONS = [
  [
    'The problems around you are openings.',
    'Every frustration you notice at work, at home or in your town is something people may pay to have solved, or a community may need solved.',
  ],
  [
    'You can start small.',
    'Testing an idea costs conversations and time before it costs money. Many ventures begin alongside a job or studies.',
  ],
  [
    'Income and impact can go together.',
    'A venture can pay its own way and improve lives. You don’t have to choose one.',
  ],
  [
    'Your experience counts.',
    'Students, professionals, researchers, homemakers and business owners each notice problems that others miss.',
  ],
] as const;

const DIFFERENCES = [
  [
    'Online, from anywhere',
    'Your city doesn’t matter. Everything from sharing your idea to our conversations happens online.',
  ],
  [
    'It starts at the idea',
    'Most incubators want a team, a prototype or traction. We start earlier, with the problem you want to solve.',
  ],
  [
    'Structured, at your pace',
    'Seven clear stages, practical checklists and support when you need it, alongside your job or studies.',
  ],
] as const;

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
const h2 = 'font-wide text-3xl leading-tight font-bold text-balance sm:text-4xl';

export default function HomePage() {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Incubator.in',
    url: siteUrl(),
    description: DESCRIPTION,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organization) }}
      />

      <section className="overflow-hidden">
        <div className={`${wrap} pt-12 pb-12 sm:pt-20`}>
          <p className="font-wide text-lg font-semibold text-brand">India’s virtual incubator</p>
          <h1 className="font-wide mt-3 max-w-4xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
            Every venture starts as an idea. Start yours here.
          </h1>
          <p className="mt-6 max-w-2xl text-lg sm:text-xl">
            You don’t need to live in a startup hub, quit your job or write a business plan first.
            Incubator.in helps you test an idea, prepare properly and build a venture that earns an
            income and makes a difference, online and at your own pace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ShareIdeaLink from="/i2ii" />
            <Link
              href="/i2ii"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-brand px-6 py-3 text-lg font-semibold text-brand-ink hover:bg-mist"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-5 text-lg">
            No idea yet?{' '}
            <Link href="/ideabank" className="font-semibold text-brand underline">
              Start with ten from our Idea Bank, free
            </Link>
          </p>
          <div className="mt-12">
            <UntangledLine />
          </div>
        </div>
      </section>

      <section aria-labelledby="consider" className="bg-mist">
        <div className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-[2fr_3fr]`}>
          <div>
            <h2 id="consider" className={h2}>
              Have you thought about starting something of your own?
            </h2>
            <p className="mt-5 max-w-prose text-lg">
              Starting a venture carries risk, and it isn’t right for everyone. The first stage is
              about finding out, cheaply and honestly, whether your idea deserves more of your time.
            </p>
          </div>
          <ul className="grid gap-8 sm:grid-cols-2">
            {REASONS.map(([lead, text]) => (
              <li key={lead}>
                <h3 className="text-xl leading-snug font-bold">{lead}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="virtual">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 id="virtual" className={`${h2} max-w-3xl`}>
            An incubator that comes to you
          </h2>
          <p className="mt-5 max-w-prose text-lg">
            Traditional incubators ask you to move to a campus, wait for a cohort and arrive with a
            team. Ours works online, from any city in India, and starts earlier.
          </p>
          <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {DIFFERENCES.map(([title, text]) => (
              <li key={title} className="border-t-4 border-brand pt-4">
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ideabank" className="bg-mist">
        <div className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center`}>
          <div>
            <h2 id="ideabank" className={h2}>
              Looking for a problem to work on?
            </h2>
            <p className="mt-5 max-w-prose text-lg">
              The Idea Bank holds 200 problems and opportunities across ten verticals, from a
              neighbourhood service to a moonshot. Each one names who pays and a first test you can
              run. Ten are free to read now. Two series of 100 cost {IDEA_BANK_A.priceLabel} each.
            </p>
            <Link
              href="/ideabank"
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-6 py-3 text-lg font-semibold text-white hover:bg-brand-ink"
            >
              Open the Idea Bank
            </Link>
          </div>
          <div className="rounded-2xl bg-night p-5 sm:p-8">
            <IdeaGrid />
          </div>
        </div>
      </section>

      <section aria-labelledby="bharat-sasarjan">
        <div className={`${wrap} grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center`}>
          <div>
            <p className="font-wide text-lg font-semibold text-brand">
              Cohort 1: apply by 31 March 2027
            </p>
            <h2 id="bharat-sasarjan" className={`${h2} mt-2`}>
              {STUDIO_NAME}: build for Bharat with an expert panel
            </h2>
            <p className="mt-5 max-w-prose text-lg">
              Founders, experts, colleges, companies and funders come to one table to solve India’s
              unsolved problems. Join with an idea for Incubation, or with customers for
              Acceleration.
            </p>
            <Link
              href={STUDIO_PATH}
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-lg bg-brand px-6 py-3 text-lg font-semibold text-white hover:bg-brand-ink"
            >
              Explore {STUDIO_NAME}
            </Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            {COHORT_GROUPS.map((group) => (
              <div key={group.id} className="border-t-4 border-brand pt-4">
                <h3 className="text-xl font-bold">{group.name}</h3>
                <ul className="mt-2">
                  {group.slugs.map((slug) => (
                    <li key={slug}>
                      <Link
                        href={`${STUDIO_PATH}/${slug}`}
                        className="inline-flex min-h-11 items-center text-lg font-semibold text-brand underline"
                      >
                        {COHORTS[slug].name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="path" className="border-t border-line">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 id="path" className={`${h2} max-w-3xl`}>
            Your path: I2II, Idea to Income &amp; Impact
          </h2>
          <p className="mt-5 max-w-prose text-lg">
            I2II is how our virtual incubator works. Seven stages take an idea from a notebook to a
            venture that runs well and matters. You start at the stage you have reached.
          </p>
          <ol className="mt-10 flex flex-wrap gap-x-2 gap-y-3 text-lg font-semibold">
            {STAGES.map((stage, i) => (
              <li key={stage.name} className="flex items-center gap-2">
                <span className="rounded-full bg-mist px-4 py-2">
                  <span className="text-brand">{i + 1}.</span> {stage.name}
                </span>
                {i < STAGES.length - 1 && (
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-prose">
            Share your idea and our team reads it. Where we see potential, we invite you to a
            conversation, and suitable ventures move on to pre-incubation and incubation support.
            Sharing is free and you keep ownership of your idea.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ShareIdeaLink from="/i2ii" />
            <Link
              href="/i2ii#journey"
              className="inline-flex min-h-11 items-center px-2 text-lg font-semibold text-brand underline"
            >
              Read about the seven stages
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="prepare" className="bg-night text-white">
        <div className={`${wrap} grid gap-8 py-16 sm:py-20 md:grid-cols-[3fr_2fr] md:items-center`}>
          <div>
            <h2 id="prepare" className={h2}>
              Not ready to share yet? Prepare first.
            </h2>
            <p className="mt-5 max-w-prose text-lg text-white/90">
              The {GUIDE.name} walks you through what to work out before you launch: the problem,
              customers, co-founders, business model, legal structure in India and your first 90
              days. {GUIDE.priceLabel}, once.
            </p>
          </div>
          <div className="md:justify-self-end">
            <GetGuideLink dark from="/i2ii" />
          </div>
        </div>
      </section>
    </>
  );
}
