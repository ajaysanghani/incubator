import Link from 'next/link';
import { SharedFooter } from '@sasarjan/web-core';
import { site } from '@/site.config';

export function SiteFooter({ condensed = false }: { condensed?: boolean }) {
  return (
    <div className="mt-16 border-t border-line bg-white">
      <section aria-label="About this directory" className="mx-auto max-w-6xl px-5 pt-8">
        <p className="text-sm text-muted">
          Incubator.in is a community-maintained directory of India&apos;s startup ecosystem.
          Listings are reviewed and published only with the listed organization&apos;s consent.
        </p>
      </section>
      <SharedFooter site={site} linkComponent={Link} condensed={condensed} />
    </div>
  );
}
