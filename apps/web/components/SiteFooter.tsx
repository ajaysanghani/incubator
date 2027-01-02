import Link from 'next/link';
import { SharedFooter } from '@sasarjan/web-core';
import { site } from '@/site.config';

/**
 * The shared SaSarjan footer with Incubator.in's logo, links and consent statement.
 * `condensed` is for /ecosystem: it leaves out the link to that same page.
 */
export function SiteFooter({ condensed = false }: { condensed?: boolean }) {
  return (
    <SharedFooter
      site={site}
      variant="lean"
      linkComponent={Link}
      condensed={condensed}
      className="mt-16"
      notice={
        <>
          Incubator.in is a virtual incubator for early-stage founders across India. Its ecosystem
          listings are reviewed and published only with the listed organization&apos;s consent.
        </>
      }
    />
  );
}
