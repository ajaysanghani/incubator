import Image from 'next/image';
import Link from 'next/link';

export function SiteHeader({ demo }: { demo: boolean }) {
  return (
    <header className="border-b border-line bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      {demo && (
        <p className="bg-amber-100 px-4 py-1.5 text-center text-sm text-amber-950">
          Demo mode — every organization shown is fictional sample data.
        </p>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:py-3.5">
        <Link href="/" className="shrink-0">
          <Image
            src="/brand/incubator-in.svg"
            alt="Incubator.in"
            width={168}
            height={40}
            priority
            className="h-7 w-auto min-[360px]:h-8 sm:h-10"
          />
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-1 text-sm font-medium">
            <li>
              <Link
                href="/i2ii"
                className="rounded-md px-3 py-2 text-muted hover:bg-canvas hover:text-ink"
              >
                I2II<span className="max-sm:sr-only">: Idea to Income &amp; Impact</span>
              </Link>
            </li>
            <li>
              <Link
                href="/ideabank"
                className="rounded-md px-3 py-2 text-muted hover:bg-canvas hover:text-ink"
              >
                Idea Bank
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
