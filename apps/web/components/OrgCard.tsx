import Link from 'next/link';
import type { OrganizationSummary, SectorOption } from '@/lib/types';
import { sectorNames } from '@/lib/sectors';

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current">
        <path d="M8.6 13.4 5.2 10l1.2-1.2 2.2 2.2 5-5L14.8 7z" />
      </svg>
      Verified
    </span>
  );
}

export function OrgCard({ org, sectors }: { org: OrganizationSummary; sectors: SectorOption[] }) {
  const place = [org.city, org.state].filter(Boolean).join(', ');
  const tags = sectorNames(org.sectorKeys, sectors).slice(0, 3);
  return (
    <li className="group relative flex flex-col rounded-xl border border-line bg-white p-5 shadow-sm transition hover:border-brand/40 hover:shadow">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold leading-snug">
          <Link href={`/organizations/${org.slug}`} className="after:absolute after:inset-0">
            {org.name}
          </Link>
        </h3>
        {org.verified && <VerifiedBadge />}
      </div>
      <p className="mt-1 text-sm text-muted">
        {org.types.join(' · ')}
        {place && <> — {place}</>}
      </p>
      {org.description && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{org.description}</p>
      )}
      {tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Sectors">
          {tags.map((t) => (
            <li
              key={t}
              className="rounded-md bg-canvas px-2 py-0.5 text-xs text-muted ring-1 ring-line"
            >
              {t}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
