import type { MetadataRoute } from 'next';
import { getRepo } from '@/lib/repo';
import { siteUrl } from '@/lib/seo';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const repo = getRepo();
  if (repo.isDemo)
    return [{ url: `${base}/` }, { url: `${base}/ecosystem` }, { url: `${base}/i2ii` }];
  const [orgs, sectors] = await Promise.all([repo.listAllSlugs(), repo.listSectors()]);
  return [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/organizations`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/i2ii`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/ecosystem`, changeFrequency: 'monthly', priority: 0.5 },
    ...sectors
      .filter((s) => s.facet === 'Sector')
      .map((s) => ({
        url: `${base}/organizations?sector=${encodeURIComponent(s.key)}`,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
    ...orgs.map((o) => ({
      url: `${base}/organizations/${o.slug}`,
      lastModified: o.updatedAt,
      priority: 0.7,
    })),
  ];
}
