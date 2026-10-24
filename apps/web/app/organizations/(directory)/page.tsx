import type { Metadata } from 'next';
import { parseDirectoryQuery } from '@incubator/core';
import { FilterBar } from '@/components/FilterBar';
import { OrgCard } from '@/components/OrgCard';
import { Pagination } from '@/components/Pagination';
import { getRepo } from '@/lib/repo';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = parseDirectoryQuery(await searchParams);
  const params = new URLSearchParams();
  if (query.type) params.set('type', query.type);
  if (query.sector) params.set('sector', query.sector);
  if (query.state) params.set('state', query.state);
  const qs = params.toString();
  return {
    title: 'Organizations',
    description:
      'Search India’s startup ecosystem: incubators, accelerators, investors, institutions and partners.',
    alternates: { canonical: `/organizations${qs ? `?${qs}` : ''}` },
    // Free-text result pages are useful to visitors but not to search engines.
    robots: query.q ? { index: false, follow: true } : undefined,
  };
}

export default async function OrganizationsPage({ searchParams }: Props) {
  const query = parseDirectoryQuery(await searchParams);
  const repo = getRepo();
  const [result, sectors, states] = await Promise.all([
    repo.listOrganizations(query),
    repo.listSectors(),
    repo.listStates(),
  ]);
  const filtered = Boolean(query.q || query.type || query.sector || query.state);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
        <p className="mt-1 text-muted">
          Incubators, accelerators, investors, institutions and ecosystem partners.
        </p>
      </div>
      <FilterBar query={query} sectors={sectors} states={states} />
      <p className="text-sm text-muted" aria-live="polite">
        {result.total} {result.total === 1 ? 'organization' : 'organizations'}
        {filtered ? ' match your filters' : ''}
      </p>
      {result.items.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((org) => (
            <OrgCard key={org.slug} org={org} sectors={sectors} />
          ))}
        </ul>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center">
          <h2 className="font-semibold">No organizations found</h2>
          <p className="mt-2 text-sm text-muted">
            Try a broader search or clear a filter. Know an organization that should be here? The
            directory grows through community submissions.
          </p>
        </div>
      )}
      <Pagination query={query} pageCount={result.pageCount} />
    </div>
  );
}
