import { SiteFooter } from '@/components/SiteFooter';

/**
 * Main landmark plus footer. Rendered from route layouts (not the root layout) so that
 * `/ecosystem` can ask for the condensed shared footer.
 */
export function SiteShell({
  children,
  condensedFooter = false,
}: {
  children: React.ReactNode;
  condensedFooter?: boolean;
}) {
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {children}
      </main>
      <SiteFooter condensed={condensedFooter} />
    </>
  );
}
