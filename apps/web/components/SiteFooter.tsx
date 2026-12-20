import Link from 'next/link';
import { SharedFooter } from '@sasarjan/web-core';
import { site } from '@/site.config';

const links = site.footer?.siteLinks?.flatMap((group) => group.links) ?? [];

/**
 * Incubator.in's own footer (consent statement, site links, copyright) with the shared SaSarjan
 * ecosystem band inside it, the same pattern the other ecosystem sites use.
 */
export function SiteFooter({ condensed = false }: { condensed?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-start sm:justify-between">
        <section aria-label="About Incubator.in" className="max-w-2xl">
          <p className="text-sm text-muted">
            Incubator.in is a virtual incubator for early-stage founders across India. Its ecosystem
            listings are reviewed and published only with the listed organization&apos;s consent.
          </p>
          <p className="mt-2 text-sm text-muted">© {year} Incubator.in</p>
        </section>
        <nav aria-label="Incubator.in">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <SharedFooter site={site} variant="band" linkComponent={Link} condensed={condensed} />
    </footer>
  );
}
