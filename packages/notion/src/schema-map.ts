/**
 * Logical field → Notion property name. Property names can be renamed in Notion without
 * code changes by editing this map; anything not listed here is never read.
 */
export const ORGANIZATION_PROPERTIES = {
  name: 'Organization',
  orgNumber: 'Organization ID',
  slug: 'Slug',
  aliases: 'Aliases',
  types: 'Organization Type',
  description: 'Description',
  website: 'Website',
  logo: 'Logo',
  sectors: 'Sectors',
  city: 'City',
  state: 'State / Region',
  country: 'Country',
  operatingRegions: 'Operating Regions',
  publicContactUrl: 'Public Contact URL',
  listingStatus: 'Listing Status',
  publicListingConsent: 'Public Listing Consent',
  verificationStatus: 'Verification Status',
  lastVerified: 'Last Verified',
} as const;

export const TAXONOMY_PROPERTIES = {
  name: 'Category Node',
  stableKey: 'Stable Key',
  facet: 'Facet',
  level: 'Level',
  parentKey: 'Parent Key',
  slug: 'Slug',
  sortOrder: 'Sort Order',
  status: 'Status',
} as const;

export interface NotionDataSources {
  organizations: string;
  taxonomy: string;
}

export function dataSourcesFromEnv(
  env: Record<string, string | undefined> = process.env,
): NotionDataSources {
  const organizations = env.NOTION_DS_ORGANIZATIONS;
  const taxonomy = env.NOTION_DS_TAXONOMY;
  if (!organizations || !taxonomy) {
    throw new Error('Missing NOTION_DS_ORGANIZATIONS / NOTION_DS_TAXONOMY');
  }
  return { organizations, taxonomy };
}
