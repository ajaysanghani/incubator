import { z } from 'zod';
import { isPubliclyListable, ListingStatus } from './listing';
import { resolveSlug } from './slug';

export const ORGANIZATION_TYPES = [
  'Startup',
  'Incubator',
  'Accelerator',
  'Investor',
  'Venture Capital Firm',
  'Angel Network',
  'University',
  'Educational Institution',
  'Institution',
  'Government',
  'Corporate',
  'Nonprofit',
  'Industry Association',
  'Service Provider',
  'Community',
  'Other',
] as const;
export const OrganizationType = z.enum(ORGANIZATION_TYPES);
export type OrganizationType = z.infer<typeof OrganizationType>;

const httpUrl = z.url({ protocol: /^https?$/ });

/**
 * The subset of an Organizations row that the sync is allowed to read.
 * CRM-only properties (internal notes, owner, tags, prospects, interactions, contacts)
 * are deliberately absent: they are never fetched into the public pipeline.
 */
export const OrganizationSource = z.object({
  notionPageId: z.string().min(1),
  orgNumber: z.number().int().nullable(),
  name: z.string().trim().min(1),
  slug: z.string().nullable(),
  aliases: z.string().nullable(),
  types: z.array(z.string()),
  description: z.string().nullable(),
  website: z.string().nullable(),
  logoUrl: z.string().nullable(),
  sectorPageIds: z.array(z.string()),
  city: z.string().nullable(),
  state: z.string().nullable(),
  country: z.string().nullable(),
  operatingRegions: z.string().nullable(),
  publicContactUrl: z.string().nullable(),
  listingStatus: ListingStatus.nullable(),
  publicListingConsent: z.boolean(),
  verificationStatus: z.string().nullable(),
  lastVerified: z.string().nullable(),
  updatedAt: z.string(),
  inTrash: z.boolean(),
});
export type OrganizationSource = z.infer<typeof OrganizationSource>;

export const PublicOrganization = z.object({
  notionPageId: z.string(),
  orgNumber: z.number().int().nullable(),
  slug: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  types: z.array(OrganizationType),
  description: z.string().nullable(),
  website: httpUrl.nullable(),
  logoUrl: httpUrl.nullable(),
  sectorKeys: z.array(z.string()),
  city: z.string().nullable(),
  state: z.string().nullable(),
  country: z.string().nullable(),
  operatingRegions: z.string().nullable(),
  publicContactUrl: httpUrl.nullable(),
  verified: z.boolean(),
  lastVerified: z.string().nullable(),
  sourceUpdatedAt: z.string(),
});
export type PublicOrganization = z.infer<typeof PublicOrganization>;

function safeUrl(value: string | null): string | null {
  if (!value) return null;
  return httpUrl.safeParse(value.trim()).success ? value.trim() : null;
}

function splitAliases(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);
}

/**
 * Returns the public projection, or null when the record must not be public.
 * `sectorKeyByPageId` resolves taxonomy relations to stable keys; unknown or inactive
 * nodes are dropped rather than leaked as raw Notion IDs.
 */
export function toPublicOrganization(
  source: OrganizationSource,
  sectorKeyByPageId: ReadonlyMap<string, string>,
): PublicOrganization | null {
  if (
    !isPubliclyListable({
      listingStatus: source.listingStatus,
      consentToPublish: source.publicListingConsent,
      inTrash: source.inTrash,
    })
  ) {
    return null;
  }

  const types = source.types.filter((t): t is OrganizationType =>
    (ORGANIZATION_TYPES as readonly string[]).includes(t),
  );

  return PublicOrganization.parse({
    notionPageId: source.notionPageId,
    orgNumber: source.orgNumber,
    slug: resolveSlug(source.slug, source.name, source.orgNumber),
    name: source.name.trim(),
    aliases: splitAliases(source.aliases),
    types,
    description: source.description?.trim() || null,
    website: safeUrl(source.website),
    logoUrl: safeUrl(source.logoUrl),
    sectorKeys: source.sectorPageIds
      .map((id) => sectorKeyByPageId.get(id))
      .filter((k): k is string => Boolean(k)),
    city: source.city?.trim() || null,
    state: source.state?.trim() || null,
    country: source.country?.trim() || null,
    operatingRegions: source.operatingRegions?.trim() || null,
    publicContactUrl: safeUrl(source.publicContactUrl),
    verified: source.verificationStatus === 'Verified',
    lastVerified: source.lastVerified,
    sourceUpdatedAt: source.updatedAt,
  });
}
