import type { OrganizationProfile } from './types';

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
}

export function organizationJsonLd(org: OrganizationProfile, sectorNames: string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: org.name,
    alternateName: org.aliases.length ? org.aliases : undefined,
    url: `${siteUrl()}/organizations/${org.slug}`,
    sameAs: org.website ? [org.website] : undefined,
    description: org.description ?? undefined,
    logo: org.logoUrl ?? undefined,
    knowsAbout: sectorNames.length ? sectorNames : undefined,
    address:
      org.city || org.state
        ? {
            '@type': 'PostalAddress',
            addressLocality: org.city ?? undefined,
            addressRegion: org.state ?? undefined,
            addressCountry: org.country ?? 'IN',
          }
        : undefined,
  };
}

/** Serialises JSON-LD safely for inline <script> (prevents </script> breakout). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
