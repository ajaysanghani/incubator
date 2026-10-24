import Link from 'next/link';
import type { DirectoryQuery } from '@incubator/core';

function href(query: DirectoryQuery, page: number) {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.type) params.set('type', query.type);
  if (query.sector) params.set('sector', query.sector);
  if (query.state) params.set('state', query.state);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return `/organizations${qs ? `?${qs}` : ''}`;
}

export function Pagination({ query, pageCount }: { query: DirectoryQuery; pageCount: number }) {
  if (pageCount <= 1) return null;
  const linkClass =
    'rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium hover:border-brand';
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
      {query.page > 1 ? (
        <Link href={href(query, query.page - 1)} rel="prev" className={linkClass}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted">
        Page {query.page} of {pageCount}
      </p>
      {query.page < pageCount ? (
        <Link href={href(query, query.page + 1)} rel="next" className={linkClass}>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
