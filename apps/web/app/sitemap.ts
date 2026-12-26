import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/seo';
import { COHORT_SLUGS, STUDIO_PATH } from '@/lib/venture-studio/content';

/**
 * The directory (/discover, /organizations) launches later, so it is left out for now. To bring it
 * back, list /organizations, the sector pages and the profiles from getRepo() here.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/i2ii`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/ideabank`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/ecosystem`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}${STUDIO_PATH}`, changeFrequency: 'weekly', priority: 0.8 },
    ...COHORT_SLUGS.map((slug) => ({
      url: `${base}${STUDIO_PATH}/${slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...['apply', 'webinar', 'join'].map((form) => ({
      url: `${base}${STUDIO_PATH}/${form}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
