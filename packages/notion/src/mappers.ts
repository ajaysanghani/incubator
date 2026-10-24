import {
  LISTING_STATUSES,
  OrganizationSource,
  TaxonomyFacet,
  TaxonomyNode,
  type ListingStatus,
} from '@incubator/core';
import type { NotionClient, NotionPage } from './client';
import {
  checkbox,
  dateStart,
  externalFileUrl,
  multiSelectNames,
  number,
  relation,
  selectName,
  text,
  url,
} from './properties';
import { ORGANIZATION_PROPERTIES as O, TAXONOMY_PROPERTIES as T } from './schema-map';

function listingStatus(value: string | null): ListingStatus | null {
  return value && (LISTING_STATUSES as readonly string[]).includes(value)
    ? (value as ListingStatus)
    : null;
}

export async function mapOrganization(
  page: NotionPage,
  client?: NotionClient,
): Promise<OrganizationSource> {
  const sectors = relation(page, O.sectors);
  const sectorPageIds =
    sectors.hasMore && client && sectors.propertyId
      ? await client.relationIds(page.id, sectors.propertyId)
      : sectors.ids;

  return OrganizationSource.parse({
    notionPageId: page.id,
    orgNumber: number(page, O.orgNumber),
    name: text(page, O.name) ?? '',
    slug: text(page, O.slug),
    aliases: text(page, O.aliases),
    types: multiSelectNames(page, O.types),
    description: text(page, O.description),
    website: url(page, O.website),
    logoUrl: externalFileUrl(page, O.logo),
    sectorPageIds,
    city: text(page, O.city),
    state: text(page, O.state),
    country: text(page, O.country),
    operatingRegions: text(page, O.operatingRegions),
    publicContactUrl: url(page, O.publicContactUrl),
    listingStatus: listingStatus(selectName(page, O.listingStatus)),
    publicListingConsent: checkbox(page, O.publicListingConsent),
    verificationStatus: selectName(page, O.verificationStatus),
    lastVerified: dateStart(page, O.lastVerified),
    updatedAt: page.last_edited_time,
    inTrash: page.in_trash === true || page.archived === true,
  });
}

/** Returns null for nodes that are incomplete; the sync records them as errors for review. */
export function mapTaxonomyNode(page: NotionPage): TaxonomyNode | null {
  const facet = TaxonomyFacet.safeParse(selectName(page, T.facet));
  const parsed = TaxonomyNode.safeParse({
    notionPageId: page.id,
    stableKey: text(page, T.stableKey),
    name: text(page, T.name),
    facet: facet.success ? facet.data : undefined,
    level: number(page, T.level) ?? 1,
    parentKey: text(page, T.parentKey),
    slug: text(page, T.slug),
    sortOrder: number(page, T.sortOrder),
    active: selectName(page, T.status) === 'Active' && !(page.in_trash || page.archived),
  });
  return parsed.success ? parsed.data : null;
}
