import type { Metadata } from 'next';
import Link from 'next/link';
import { IDEA_BANK_A, IDEA_BANK_B, type Product } from '@incubator/core';
import { BuyForm } from '@/components/i2ii/BuyForm';
import { BuyLink, PageView } from '@/components/ideabank/client';
import { IdeaGrid } from '@/components/ideabank/IdeaGrid';
import { features } from '@/lib/i2ii/config';
import { productIsUploaded } from '@/lib/i2ii/storage';
import {
  FAQS,
  FREE_IDEAS,
  FREE_PDF,
  IDEA_BANK_PATH,
  LEVELS,
  levelOf,
  SEO,
  VERTICALS,
  verticalOf,
} from '@/lib/ideabank/content';
import { jsonLdScript, siteUrl } from '@/lib/seo';

/** Picks up a newly uploaded PDF within five minutes. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: SEO.title },
  description: SEO.description,
  alternates: { canonical: IDEA_BANK_PATH },
  openGraph: {
    type: 'website',
    siteName: 'Incubator.in',
    locale: 'en_IN',
    url: IDEA_BANK_PATH,
    title: SEO.title,
    description: SEO.description,
  },
  twitter: { card: 'summary_large_image', title: SEO.title, description: SEO.description },
};

const SERIES = [
  {
    product: IDEA_BANK_A,
    name: 'Series A: Start Small',
    levels: 'Levels 1 to 10',
    bar: 'border-series-a',
    top: 'border-t-series-a',
    lead: 'For founders who want to begin soon, often alongside a job, studies or a home.',
    points: [
      '100 ideas, ten in each vertical',
      'Neighbourhood, home, franchise, craft and rural ventures',
      'Services, training, consumer brands, creators and social enterprise',
    ],
    types: LEVELS.slice(0, 10),
    start: 1,
  },
  {
    product: IDEA_BANK_B,
    name: 'Series B: Think Big',
    levels: 'Levels 11 to 20',
    bar: 'border-series-b',
    top: 'border-t-series-b',
    lead: 'For founders ready for technology, partners, licences and larger capital.',
    points: [
      'Another 100 ideas, ten in each vertical',
      'Marketplaces, software, finance and manufacturing',
      'Infrastructure, new categories, deep-tech and moonshots',
    ],
    types: LEVELS.slice(10),
    start: 11,
  },
] as const;

function structuredData(onSale: readonly Product[]) {
  const url = `${siteUrl()}${IDEA_BANK_PATH}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': url, url, name: SEO.title, description: SEO.description },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
      ...onSale.map((product) => ({
        '@type': 'Product',
        name: product.name,
        description: 'A downloadable PDF of 100 venture ideas for India across ten verticals.',
        image: `${url}/opengraph-image`,
        brand: { '@type': 'Brand', name: 'Incubator.in' },
        offers: {
          '@type': 'Offer',
          url: `${url}#buy`,
          price: (product.amount / 100).toFixed(2),
          priceCurrency: product.currency,
          availability: 'https://schema.org/InStock',
        },
      })),
    ],
  };
}

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
const h2 = 'font-wide text-3xl leading-tight font-bold text-balance sm:text-4xl';
const list = 'mt-5 list-disc space-y-1.5 pl-5 marker:text-brand';
const outline =
  'inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-brand px-6 text-lg font-semibold text-brand-ink hover:bg-mist';

export default async function IdeaBankPage() {
  const uploaded = await Promise.all(SERIES.map((s) => productIsUploaded(s.product.productCode)));
  const onSale: Product[] = features().sales
    ? SERIES.filter((_, i) => uploaded[i]).map((s) => s.product)
    : [];
  const [first, ...others] = onSale;

  return (
    <>
      <PageView />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData(onSale)) }}
      />

      <section className="bg-night text-white">
        <div className={`${wrap} pt-12 pb-14 sm:pt-20 sm:pb-20`}>
          <p className="font-wide text-xl font-semibold text-marigold">Idea Bank</p>
          <h1 className="font-wide mt-3 max-w-4xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
            200 problems worth solving. Find yours.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/90 sm:text-xl">
            Problems and opportunities to work on, across ten verticals and twenty levels, from a
            composting service on your street to a voice tutor in 22 Indian languages. Ten are free
            to read now.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#free"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-marigold px-6 text-lg font-semibold text-ink hover:bg-[#ffc95c]"
            >
              Read the ten free ideas
            </a>
            <a
              href="#series"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-white/60 px-6 text-lg font-semibold hover:bg-white/10"
            >
              Compare the series
            </a>
          </div>
          <div className="mt-12">
            <IdeaGrid linked />
          </div>
        </div>
      </section>

      <section id="series" aria-labelledby="series-title" className="scroll-mt-4">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 id="series-title" className={`${h2} max-w-3xl`}>
            Think of it as a seed catalogue
          </h2>
          <p className="mt-5 max-w-prose text-lg">
            Every seed can grow, but not in every soil. Try ten for free, then choose the series
            that matches your money, skills and appetite for risk.
          </p>
          <ul className="mt-10 grid gap-5 lg:grid-cols-3">
            <li className="flex flex-col rounded-2xl border border-line border-t-8 border-t-marigold p-6">
              <h3 className="font-wide text-2xl font-bold">The free ten</h3>
              <p className="mt-1 text-muted">From level 1 to level 20</p>
              <p className="font-wide mt-5 text-5xl font-bold">Free</p>
              <p className="mt-5">For anyone curious. No sign-up, no email address.</p>
              <ul className={list}>
                <li>10 ideas, one from each vertical</li>
                <li>Small, medium and very large ideas side by side</li>
                <li>A PDF copy with a shortlist worksheet</li>
              </ul>
              <div className="mt-auto pt-7">
                <a href="#free" className={`${outline} w-full`}>
                  Read them now
                </a>
              </div>
            </li>
            {SERIES.map((s) => (
              <li
                key={s.name}
                className={`flex flex-col rounded-2xl border border-line border-t-8 p-6 ${s.top}`}
              >
                <h3 className="font-wide text-2xl font-bold">{s.name}</h3>
                <p className="mt-1 text-muted">{s.levels}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-wide text-5xl font-bold">{s.product.priceLabel}</span>
                  <span className="text-muted">one-time payment</span>
                </p>
                <p className="mt-5">{s.lead}</p>
                <ul className={list}>
                  {s.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <div className="mt-auto pt-7">
                  {onSale.includes(s.product) ? (
                    <BuyLink product={s.product.productCode}>
                      {`Get ${s.name.split(':')[0]} — ${s.product.priceLabel}`}
                    </BuyLink>
                  ) : (
                    <p className="flex min-h-12 items-center justify-center rounded-lg bg-mist px-6 text-lg font-semibold">
                      On sale soon
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="free" aria-labelledby="free-title" className="scroll-mt-4 bg-mist">
        <div className={`${wrap} py-16 sm:py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="free-title" className={h2}>
                Ten free ideas, small to very big
              </h2>
              <p className="mt-4 max-w-prose text-lg">
                One from each vertical. The number is the idea’s place in the bank of 200.
              </p>
            </div>
            <a href={FREE_PDF} download className={`${outline} bg-white`}>
              Download as PDF
            </a>
          </div>
          <ol className="mt-10 grid gap-5 lg:grid-cols-2">
            {FREE_IDEAS.map((idea) => {
              const level = levelOf(idea);
              const rows = [
                ['Problem', idea.problem],
                ['Who pays', idea.payer],
                ['First test', idea.test],
                ...(idea.example ? [['Study this', idea.example]] : []),
                ['Reach', idea.reach],
              ];
              return (
                <li
                  key={idea.number}
                  id={`idea-${idea.number}`}
                  className="flex scroll-mt-4 gap-4 rounded-2xl bg-white p-5 target:outline-3 target:outline-brand sm:gap-5 sm:p-7"
                >
                  <span className="font-wide w-12 shrink-0 text-2xl leading-tight font-bold text-brand">
                    {idea.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-wide text-xl leading-tight font-bold sm:text-2xl">
                      {idea.title}
                    </h3>
                    <p className="mt-1.5 text-muted">
                      {verticalOf(idea)}. Level {level}: {LEVELS[level - 1]![0]}
                    </p>
                    <p className="mt-3 text-lg">{idea.what}</p>
                    <dl className="mt-4 space-y-2.5">
                      {rows.map(([term, text]) => (
                        <div key={term} className="sm:grid sm:grid-cols-[6rem_1fr] sm:gap-3">
                          <dt className="font-semibold">{term}</dt>
                          <dd>{text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-8 max-w-prose text-muted">
            Companies are named as examples to study. They are not connected with Incubator.in and
            have not endorsed this page. Check licences and local rules before you start.
          </p>
        </div>
      </section>

      <section aria-labelledby="verticals-title">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 id="verticals-title" className={h2}>
            The ten verticals
          </h2>
          <p className="mt-5 max-w-prose text-lg">
            Almost every rupee a family earns or spends falls into one of these. Each series has ten
            ideas in every vertical.
          </p>
          <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
            {VERTICALS.map(([name, text]) => (
              <li key={name} className="border-b border-line py-4">
                <h3 className="text-xl leading-snug font-bold">{name}</h3>
                <p className="text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="levels-title" className="border-t border-line">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 id="levels-title" className={h2}>
            Twenty levels, easy to tough
          </h2>
          <p className="mt-5 max-w-prose text-lg">
            Each step up asks for more money, time and risk, and can pay back more. Every level is a
            chapter with one idea for each vertical.
          </p>
          <div className="mt-10 grid gap-12 lg:grid-cols-2">
            {SERIES.map((s) => (
              <div key={s.name}>
                <h3 className={`font-wide border-b-4 pb-3 text-2xl font-bold ${s.bar}`}>
                  {s.name}
                </h3>
                <ol start={s.start}>
                  {s.types.map(([name, text], i) => (
                    <li key={name} className="flex gap-4 border-b border-line py-3">
                      <span
                        aria-hidden="true"
                        className="font-wide w-8 shrink-0 text-lg font-bold text-brand"
                      >
                        {s.start + i}
                      </span>
                      <span>
                        <strong className="block text-lg leading-snug">{name}</strong>
                        <span className="text-muted">{text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="buy" aria-labelledby="buy-title" className="scroll-mt-4 bg-night text-white">
        <div className={`${wrap} grid gap-12 py-16 sm:py-24 lg:grid-cols-2 lg:items-start`}>
          <div>
            <h2 id="buy-title" className={h2}>
              100 ideas in one PDF, yours to keep
            </h2>
            <p className="mt-5 max-w-prose text-lg text-white/90">
              Series A and Series B are separate PDFs at {IDEA_BANK_A.priceLabel} each. Pay once,
              download straight away and keep the file.
            </p>
            <ul className="mt-6 max-w-prose list-disc space-y-2 pl-5 text-lg text-white/90 marker:text-marigold">
              <li>The problem, who pays and a first test for every idea</li>
              <li>A clickable index by vertical</li>
              <li>Named examples to study, where a good model exists</li>
              <li>A worksheet to score your shortlist and plan your first test</li>
            </ul>
            <p className="mt-6 max-w-prose text-white/80">
              These are starting points, not tested business plans, and we do not promise any
              income. Some ideas need a licence or a regulated partner.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 text-ink sm:p-8">
            {first ? (
              <BuyForm products={[first, ...others]} />
            ) : (
              <>
                <h3 className="text-2xl font-bold">Series A and Series B go on sale soon</h3>
                <p className="mt-2 text-muted">
                  We are finishing the payment set-up. Until then, pick one of the ten free ideas
                  and run its first test.
                </p>
                <a href="#free" className={`${outline} mt-6`}>
                  Read the ten free ideas
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-title">
        <div className={`${wrap} grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_2fr]`}>
          <h2 id="faq-title" className={h2}>
            Questions people ask
          </h2>
          <div>
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <span
                    aria-hidden="true"
                    className="text-2xl text-brand transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-prose pb-5 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="next-title" className="bg-mist">
        <div className={`${wrap} py-16 sm:py-20`}>
          <h2 id="next-title" className={`${h2} max-w-3xl`}>
            Picked one? Tell us about it.
          </h2>
          <p className="mt-4 max-w-prose text-lg">
            Share your idea with I2II, our pre-incubation programme. It is free, and you keep
            ownership of your idea.
          </p>
          <Link href="/i2ii#share" className={`${outline} mt-8 bg-white`}>
            Share your idea
          </Link>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {[
              ['/i2ii/privacy', 'Privacy Policy'],
              ['/i2ii/terms', 'Terms'],
              ['/i2ii/refund-policy', 'Refund policy'],
              ['/i2ii/guide/recover', 'Get your download link again'],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href!} className="underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
