import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { VerifiedBadge } from '@/components/OrgCard';
import { getRepo } from '@/lib/repo';
import { sectorNames } from '@/lib/sectors';
import { jsonLdScript, organizationJsonLd } from '@/lib/seo';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

const SLUG = /^[a-z0-9-]{1,120}$/;

async function load(slug: string) {
  if (!SLUG.test(slug)) return null;
  return getRepo().getOrganization(slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const org = await load((await params).slug);
  if (!org) return { title: 'Organization not found', robots: { index: false } };
  const place = [org.city, org.state].filter(Boolean).join(', ');
  const description =
    org.description ?? `${org.name}${place ? ` in ${place}` : ''} on Incubator.in.`;
  return {
    title: org.name,
    description,
    alternates: { canonical: `/organizations/${org.slug}` },
    openGraph: { title: org.name, description, type: 'profile' },
  };
}

export default async function OrganizationPage({ params }: Props) {
  const org = await load((await params).slug);
  if (!org) notFound();
  const sectors = await getRepo().listSectors();
  const names = sectorNames(org.sectorKeys, sectors);
  const place = [org.city, org.state, org.country].filter(Boolean).join(', ');

  return (
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd(org, names)) }}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/organizations" className="hover:text-ink">
          Organizations
        </Link>{' '}
        / <span aria-current="page">{org.name}</span>
      </nav>
      <header className="mt-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-line">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight">{org.name}</h1>
          {org.verified && <VerifiedBadge />}
        </div>
        {org.aliases.length > 0 && (
          <p className="mt-1 text-sm text-muted">Also known as {org.aliases.join(', ')}</p>
        )}
        <p className="mt-2 text-sm text-muted">
          {org.types.join(' · ')}
          {place && <> — {place}</>}
        </p>
        {org.description && <p className="mt-4 leading-relaxed">{org.description}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {org.website && (
            <a
              href={org.website}
              rel="noopener noreferrer"
              target="_blank"
              className="min-h-11 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-ink"
            >
              Visit website<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {org.publicContactUrl && (
            <a
              href={org.publicContactUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="min-h-11 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold hover:border-brand"
            >
              Contact<span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </header>

      <dl className="mt-6 grid gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-line sm:grid-cols-2">
        {names.length > 0 && (
          <div>
            <dt className="text-sm font-medium text-muted">Sectors</dt>
            <dd className="mt-1">{names.join(', ')}</dd>
          </div>
        )}
        {org.operatingRegions && (
          <div>
            <dt className="text-sm font-medium text-muted">Operates in</dt>
            <dd className="mt-1">{org.operatingRegions}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm font-medium text-muted">Last verified</dt>
          <dd className="mt-1">
            {org.lastVerified
              ? new Date(org.lastVerified).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })
              : 'Not yet verified'}
          </dd>
        </div>
      </dl>

      <p className="mt-6 text-sm text-muted">
        Is something here out of date? Corrections from the community are reviewed before they are
        published.
      </p>
    </article>
  );
}
