import type { MetadataRoute } from 'next';
import { getRepo } from '@/lib/repo';
import { siteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  // Never let a demo or preview deployment be indexed.
  if (getRepo().isDemo || process.env.VERCEL_ENV === 'preview') {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/admin'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
