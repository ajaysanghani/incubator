import type { Metadata } from 'next';
import { GUIDE } from '@incubator/core';
import { GetGuideLink, PageView, ShareIdeaLink } from '@/components/i2ii/Actions';
import { BuyForm } from '@/components/i2ii/BuyForm';
import { IdeaForm } from '@/components/i2ii/IdeaForm';
import { Journey } from '@/components/i2ii/Journey';
import { UntangledLine } from '@/components/i2ii/UntangledLine';
import { features } from '@/lib/i2ii/config';
import { AUDIENCES, ENGAGEMENT, FAQS, MODULES, SEO } from '@/lib/i2ii/content';
import { productIsUploaded } from '@/lib/i2ii/storage';
import { jsonLdScript, siteUrl } from '@/lib/seo';

/** Picks up a newly uploaded guide within five minutes. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: SEO.title },
  description: SEO.description,
  alternates: { canonical: '/i2ii' },
  openGraph: {
    type: 'website',
    siteName: 'Incubator.in',
    locale: 'en_IN',
    url: '/i2ii',
    title: SEO.title,
    description: SEO.description,
  },
  twitter: { card: 'summary_large_image', title: SEO.title, description: SEO.description },
};

function structuredData(onSale: boolean) {
  const url = `${siteUrl()}/i2ii`;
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
      ...(onSale
        ? [
            {
              '@type': 'Product',
              name: GUIDE.name,
              description:
                'A downloadable PDF guide with checklists and worksheets for aspiring founders in India.',
              image: `${url}/opengraph-image`,
              brand: { '@type': 'Brand', name: 'I2II by Incubator.in' },
              offers: {
                '@type': 'Offer',
                url: `${url}#guide`,
                price: (GUIDE.amount / 100).toFixed(2),
                priceCurrency: GUIDE.currency,
                availability: 'https://schema.org/InStock',
              },
            },
          ]
        : []),
    ],
  };
}

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
const h2 = 'font-wide text-3xl leading-tight font-bold text-balance sm:text-4xl';

export default async function I2iiPage() {
  const ready = features();
  const onSale = ready.sales && (await productIsUploaded(GUIDE.productCode));

  return (
    <>
      <PageView />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData(onSale)) }}
      />

      <nav
        aria-label="I2II"
        className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur-sm"
      >
        <div className={`${wrap} flex items-center justify-between gap-2 py-2`}>
          <a href="#main" className="font-wide text-lg font-bold">
            I2II
          </a>
          <ul className="hidden gap-6 lg:flex">
            {[
              ['#journey', 'The journey'],
              ['#who', 'Who it’s for'],
              ['#contents', 'What’s in the guide'],
              ['#faq', 'Questions'],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="py-2 hover:text-brand hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <GetGuideLink size="small" />
            <ShareIdeaLink size="small" />
          </div>
        </div>
      </nav>

      <section className="overflow-hidden">
        <div className={`${wrap} pt-12 pb-10 sm:pt-20`}>
          <h1 className="font-wide max-w-4xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-6xl">
            Have an idea? Let’s turn it into income &amp; impact.
          </h1>
          <div className="mt-8 mb-10 sm:mt-10">
            <UntangledLine />
          </div>
          <div className="grid gap-8 md:grid-cols-[3fr_2fr] md:items-end">
            <div className="max-w-prose space-y-4 text-lg sm:text-xl">
              <p>
                Every meaningful venture starts with an idea. Turning it into a sustainable business
                or initiative takes more than enthusiasm.
              </p>
              <p>
                You need to understand the problem, test the opportunity, find the right team, meet
                legal requirements and build a model that pays its way. I2II helps you work through
                it, one stage at a time.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <ShareIdeaLink />
              <GetGuideLink />
            </div>
          </div>
          <p className="mt-8 max-w-prose text-muted">
            Whether you are a student, aspiring entrepreneur, working professional, researcher,
            innovator or an existing business owner exploring something new, your journey can start
            here.
          </p>
        </div>
      </section>

      <section id="journey" className="scroll-mt-15 bg-mist">
        <div className={`${wrap} py-16 sm:py-24`}>
          <div className="max-w-prose space-y-4">
            <h2 className={h2}>I2II stands for Idea to Income &amp; Impact</h2>
            <p className="text-lg">
              We believe ideas should not stay confined to notebooks, discussions or presentations.
              They deserve the chance to become useful solutions, sustainable ventures and sources
              of positive change.
            </p>
            <p className="text-lg">
              The journey has seven stages. You don’t have to begin at the first one: start where
              you are.
            </p>
          </div>
          <Journey />
        </div>
      </section>

      <section id="who" className="scroll-mt-15">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 className={h2}>Who should take part</h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map(([name, text]) => (
              <li key={name} className="rounded-xl border border-line p-5">
                <h3 className="text-xl leading-snug font-bold">{name}</h3>
                <p className="mt-2 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="guide" className="scroll-mt-15 bg-night text-white">
        <div
          className={`${wrap} grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-start`}
        >
          <div>
            <h2 className={h2}>Before you start a startup, get your foundations right</h2>
            <p className="mt-5 max-w-prose text-lg text-white/90">
              The <strong>{GUIDE.name}</strong> is a practical PDF guide that helps you move from an
              early idea to a well-prepared venture. It covers the questions, decisions and
              preparations to work through before you formally launch.
            </p>
            <ul className="mt-6 max-w-prose list-disc space-y-2 pl-5 text-lg text-white/90 marker:text-marigold">
              <li>12 modules in plain language, written for India</li>
              <li>Checklists, worksheets and templates you can fill in</li>
              <li>A team chapter on co-founders, equity and founder agreements</li>
              <li>A 90-day plan with a weekly tracker</li>
            </ul>
            <p className="mt-6 max-w-prose text-white/80">
              The guide is educational. It is not legal, tax or financial advice; confirm current
              requirements with a qualified professional.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-5 text-ink sm:p-8">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-wide text-5xl font-bold">{GUIDE.priceLabel}</span>
              <span className="text-muted">introductory price, one-time payment</span>
            </p>
            <div className="mt-6">
              {onSale ? (
                <BuyForm products={[GUIDE]} />
              ) : (
                <NotOpenYet title="The guide goes on sale soon">
                  We are finishing the last details. Please check back shortly.
                </NotOpenYet>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="contents" className="scroll-mt-15">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 className={h2}>What the guide covers</h2>
          <ol className="mt-10 grid gap-x-12 md:grid-cols-2">
            {MODULES.map(([title, includes], i) => (
              <li key={title} className="flex gap-4 border-b border-line py-4">
                <span className="font-wide w-8 shrink-0 text-xl font-bold text-brand">{i + 1}</span>
                <div>
                  <h3 className="text-xl leading-snug font-semibold">{title}</h3>
                  <p className="text-muted">{includes}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="share" className="relative scroll-mt-15 bg-mist">
        <div className={`${wrap} py-16 sm:py-24`}>
          <div className="mx-auto max-w-3xl">
            <h2 className={h2}>Tell us about your idea</h2>
            <p className="mt-4 mb-8 max-w-prose text-lg">
              You don’t need a fully developed business plan. We want to understand your idea, the
              problem you want to solve and what you hope to build.
            </p>
            {ready.submissions ? (
              <IdeaForm />
            ) : (
              <div className="rounded-2xl bg-white p-6 sm:p-10">
                <NotOpenYet title="Idea submissions open soon">
                  Until then, try writing down three things: the problem, who has it, and what they
                  do about it today. That is most of what the form asks.
                </NotOpenYet>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="how" className="scroll-mt-15">
        <div className={`${wrap} py-16 sm:py-24`}>
          <h2 className={h2}>What happens after you share</h2>
          <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {ENGAGEMENT.map(([title, text], i) => (
              <li key={title}>
                <h3 className="text-xl font-bold">
                  <span className="text-brand">{i + 1}.</span> {title}
                </h3>
                <p className="mt-1 max-w-prose text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="scroll-mt-15 border-t border-line">
        <div className={`${wrap} grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_2fr]`}>
          <h2 className={h2}>Questions people ask</h2>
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

      <section className="bg-night text-white">
        <div className={`${wrap} py-16 sm:py-20`}>
          <h2 className={`${h2} max-w-3xl`}>Every idea deserves an opportunity to create value</h2>
          <p className="mt-4 max-w-prose text-lg text-white/90">
            Start with an idea. Build with others. Create sustainable value. Generate meaningful
            impact.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ShareIdeaLink />
            <GetGuideLink dark />
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-white/90">
            {[
              ['/i2ii/privacy', 'Privacy Policy'],
              ['/i2ii/terms', 'Terms'],
              ['/i2ii/refund-policy', 'Refund policy'],
              ['/i2ii/guide/recover', 'Get your download link again'],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function NotOpenYet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-muted">{children}</p>
    </>
  );
}
