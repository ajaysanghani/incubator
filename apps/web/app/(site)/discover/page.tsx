import type { Metadata } from 'next';
import Link from 'next/link';
import { getRepo } from '@/lib/repo';

export const revalidate = 300;

// The directory launches later: reachable, but not linked or indexed yet.
export const metadata: Metadata = {
  title: 'Discover India’s startup ecosystem',
  alternates: { canonical: '/discover' },
  robots: { index: false, follow: true },
};

export default async function DiscoverPage() {
  const repo = getRepo();
  const [sectors, { total }] = await Promise.all([
    repo.listSectors(),
    repo.listOrganizations({
      page: 1,
      q: undefined,
      type: undefined,
      sector: undefined,
      state: undefined,
    }),
  ]);
  const topLevel = sectors.filter((s) => s.facet === 'Sector');

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-line sm:px-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Find the people and places that help startups grow
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted">
          Incubators, accelerators, investors, institutions and ecosystem partners across India —
          reviewed by the community and listed with consent.
        </p>
        <form
          method="get"
          action="/organizations"
          role="search"
          className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="home-q" className="sr-only">
            Search organizations
          </label>
          <input
            id="home-q"
            name="q"
            type="search"
            placeholder="Try “climate”, “Pune” or “angel network”"
            className="min-h-11 flex-1 rounded-lg border border-line px-4 py-2.5 text-sm shadow-sm focus:border-brand"
          />
          <button
            type="submit"
            className="min-h-11 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-ink"
          >
            Search
          </button>
        </form>
        <p className="mt-4 text-sm text-muted">{total} organizations listed</p>
      </section>

      {topLevel.length > 0 && (
        <section aria-labelledby="browse-sectors">
          <h2 id="browse-sectors" className="text-xl font-semibold">
            Browse by sector
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {topLevel.map((s) => (
              <li key={s.key}>
                <Link
                  href={`/organizations?sector=${encodeURIComponent(s.key)}`}
                  className="block rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium hover:border-brand hover:text-brand"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
