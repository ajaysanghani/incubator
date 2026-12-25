import Link from 'next/link';
import { STUDIO_PATH } from '@/lib/venture-studio/content';
import { wrap } from './parts';

/** Frame for the Studio's form pages: a back link, the heading, a short intro and the form. */
export function FormPage({
  color,
  title,
  intro,
  aside,
  children,
}: {
  color: string;
  title: string;
  intro: React.ReactNode;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div style={{ '--c': color } as React.CSSProperties}>
      <section className="bg-canvas">
        <div className={`${wrap} py-10 sm:py-14`}>
          <p className="font-wide text-lg font-semibold">
            <Link href={STUDIO_PATH} className="underline">
              Venture SaSarjan Studio
            </Link>
          </p>
          <h1 className="font-wide mt-3 max-w-3xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <div className="mt-4 max-w-2xl text-lg text-muted">{intro}</div>
        </div>
      </section>
      <section>
        <div
          className={`${wrap} grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]`}
        >
          <div>{children}</div>
          <aside className="h-fit rounded-2xl border border-line p-6">{aside}</aside>
        </div>
      </section>
    </div>
  );
}
