import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';

// Rendered inside the root layout only (above the route layouts), so it brings its own
// <main> and footer.
export default function NotFound() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-line">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-muted">
          The page may have moved, been unpublished or never existed.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to the home page
        </Link>
      </div>
    </SiteShell>
  );
}
