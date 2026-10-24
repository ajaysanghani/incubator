import { ORGANIZATION_TYPES, type DirectoryQuery } from '@incubator/core';
import type { SectorOption } from '@/lib/types';

const field =
  'mt-1 block w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink shadow-sm focus:border-brand';

/** Plain GET form: works without JavaScript and produces shareable, indexable URLs. */
export function FilterBar({
  query,
  sectors,
  states,
}: {
  query: DirectoryQuery;
  sectors: SectorOption[];
  states: string[];
}) {
  const topLevel = sectors.filter((s) => s.facet === 'Sector');
  return (
    <form
      method="get"
      action="/organizations"
      role="search"
      className="grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div className="sm:col-span-2">
        <label htmlFor="q" className="text-sm font-medium">
          Search
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query.q ?? ''}
          placeholder="Name, city, focus…"
          className={field}
        />
      </div>
      <div>
        <label htmlFor="type" className="text-sm font-medium">
          Type
        </label>
        <select id="type" name="type" defaultValue={query.type ?? ''} className={field}>
          <option value="">All types</option>
          {ORGANIZATION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sector" className="text-sm font-medium">
          Sector
        </label>
        <select id="sector" name="sector" defaultValue={query.sector ?? ''} className={field}>
          <option value="">All sectors</option>
          {topLevel.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="state" className="text-sm font-medium">
          State
        </label>
        <select id="state" name="state" defaultValue={query.state ?? ''} className={field}>
          <option value="">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5 lg:justify-end">
        <a
          href="/organizations"
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-muted hover:text-ink"
        >
          Clear
        </a>
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-ink"
        >
          Apply filters
        </button>
      </div>
    </form>
  );
}
