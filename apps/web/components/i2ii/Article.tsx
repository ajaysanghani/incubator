import Link from 'next/link';

/** Plain reading layout for policies, the download page and other small I2II pages. */
export function Article({
  title,
  back = { href: '/i2ii', label: 'Back to I2II' },
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <p>
        <Link href={back.href} className="text-brand underline">
          {back.label}
        </Link>
      </p>
      <h1 className="font-wide mt-6 text-3xl leading-tight font-bold text-balance sm:text-4xl">
        {title}
      </h1>
      <div className="mt-6 space-y-4 [&_a:not([class])]:text-brand [&_a:not([class])]:underline [&_h2]:pt-4 [&_h2]:text-2xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}
