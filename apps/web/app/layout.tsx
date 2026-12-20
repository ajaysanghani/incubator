import type { Metadata, Viewport } from 'next';
import '@sasarjan/web-core/styles.css';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { getRepo } from '@/lib/repo';
import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Incubator.in — India’s virtual incubator',
    template: '%s · Incubator.in',
  },
  description:
    'A virtual incubator for early-stage founders across India. Share your idea, prepare with practical guidance, and build a venture that creates income and impact.',
  alternates: { canonical: '/', languages: { 'en-IN': '/' } },
  openGraph: { type: 'website', siteName: 'Incubator.in', locale: 'en_IN' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b5cad' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const demo = getRepo().isDemo;
  return (
    <html lang="en-IN">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <SiteHeader demo={demo} />
        {/* <main> and the footer come from the route layouts: app/(site) and app/ecosystem. */}
        {children}
      </body>
    </html>
  );
}
