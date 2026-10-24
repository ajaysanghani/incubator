import { toPublicOrganization, type PublicOrganization, type TaxonomyNode } from '@incubator/core';
import type { NotionClient } from './client';
import { mapOrganization, mapTaxonomyNode } from './mappers';
import { ORGANIZATION_PROPERTIES as O, type NotionDataSources } from './schema-map';

export interface DirectoryIssue {
  notionPageId: string;
  message: string;
}

export interface DirectorySnapshot {
  organizations: PublicOrganization[];
  taxonomy: TaxonomyNode[];
  issues: DirectoryIssue[];
  loadedAt: string;
}

function message(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}

/**
 * Reads everything the public site needs straight from Notion. The query asks Notion for
 * published + consented rows only, and every row is re-checked by `toPublicOrganization`,
 * so a misconfigured filter can never leak an unpublished record.
 */
export async function loadDirectory(
  client: NotionClient,
  ds: NotionDataSources,
): Promise<DirectorySnapshot> {
  const issues: DirectoryIssue[] = [];

  const taxonomy: TaxonomyNode[] = [];
  for await (const page of client.queryAll(ds.taxonomy)) {
    const node = mapTaxonomyNode(page);
    if (node?.active) taxonomy.push(node);
    else if (!node)
      issues.push({
        notionPageId: page.id,
        message: 'Taxonomy node missing Stable Key, Name, Slug or Facet',
      });
  }
  const sectorKeyByPageId = new Map(taxonomy.map((n) => [n.notionPageId, n.stableKey]));

  const organizations: PublicOrganization[] = [];
  const slugOwner = new Map<string, string>();
  const filter = {
    and: [
      { property: O.listingStatus, status: { equals: 'Published' } },
      { property: O.publicListingConsent, checkbox: { equals: true } },
    ],
  };
  for await (const page of client.queryAll(ds.organizations, {
    filter,
    sorts: [{ property: O.name, direction: 'ascending' }],
  })) {
    try {
      const pub = toPublicOrganization(await mapOrganization(page, client), sectorKeyByPageId);
      if (!pub) continue;
      if (slugOwner.has(pub.slug)) pub.slug = `${pub.slug}-${pub.orgNumber ?? page.id.slice(0, 6)}`;
      slugOwner.set(pub.slug, page.id);
      organizations.push(pub);
    } catch (err) {
      issues.push({ notionPageId: page.id, message: message(err) });
    }
  }

  return { organizations, taxonomy, issues, loadedAt: new Date().toISOString() };
}
