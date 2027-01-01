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
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-4">
        <Link href="/" className="shrink-0">
          <Image
            src="/brand/incubator-in.svg"
            alt="Incubator.in"
            width={406}
            height={100}
            priority
            // 52px on phones, or as tall as fits beside the menu
            className="h-[min(52px,calc((100vw-164px)/4.06))] w-auto sm:h-[60px]"
          />
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-1 text-sm font-medium">
            <li>
              <Link
                href="/i2ii"
                className="whitespace-nowrap rounded-md px-2 py-2 sm:px-3 text-muted hover:bg-canvas hover:text-ink"
              >
                I2II<span className="max-sm:sr-only">: Idea to Income &amp; Impact</span>
              </Link>
            </li>
            <li>
              <Link
                href="/ideabank"
                className="whitespace-nowrap rounded-md px-2 py-2 sm:px-3 text-muted hover:bg-canvas hover:text-ink"
              >
                Idea Bank
              </Link>
            </li>
            {/* No room beside the logo on phones, where the home page and footer link to it. */}
            <li className="max-md:hidden">
              <Link
                href="/bharat-sasarjan"
                className="whitespace-nowrap rounded-md px-2 py-2 sm:px-3 text-muted hover:bg-canvas hover:text-ink"
              >
                Bharat SaSarjan
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
