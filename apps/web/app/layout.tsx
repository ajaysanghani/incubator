import type { Metadata, Viewport } from 'next';
import '@sasarjan/web-core/styles.css';
import './globals.css';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getRepo } from '@/lib/repo';
import { siteUrl } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Incubator.in — India’s startup ecosystem directory',
    template: '%s · Incubator.in',
  },
  description:
    'Discover incubators, accelerators, investors, institutions and ecosystem partners across India. Community-maintained and consent-based.',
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
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
