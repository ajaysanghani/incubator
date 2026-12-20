import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/seo';

/**
 * The directory (/discover, /organizations) launches later, so it is left out for now. To bring it
 * back, list /organizations, the sector pages and the profiles from getRepo() here.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/i2ii`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/ecosystem`, changeFrequency: 'monthly', priority: 0.5 },
  ];
}
