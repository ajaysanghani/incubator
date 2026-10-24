import { PAGE_SIZE, type PublicOrganization, type TaxonomyNode } from '@incubator/core';
import { expandSectorKey } from './sectors';
import type {
  DirectoryPage,
  DirectoryQuery,
  DirectoryRepo,
  OrganizationProfile,
  OrganizationSummary,
  SectorOption,
} from './types';

export interface Snapshot {
  organizations: OrganizationProfile[];
  sectors: SectorOption[];
}

export function toProfile(o: PublicOrganization): OrganizationProfile {
  return {
    slug: o.slug,
    name: o.name,
    types: o.types,
    description: o.description,
    city: o.city,
    state: o.state,
    sectorKeys: o.sectorKeys,
    verified: o.verified,
    logoUrl: o.logoUrl,
    aliases: o.aliases,
    website: o.website,
    country: o.country,
    operatingRegions: o.operatingRegions,
    publicContactUrl: o.publicContactUrl,
    lastVerified: o.lastVerified,
    updatedAt: o.sourceUpdatedAt,
  };
}

export function toSectorOptions(nodes: TaxonomyNode[]): SectorOption[] {
  return nodes
    .filter((n) => n.facet === 'Sector' || n.facet === 'Subsector')
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((n) => ({
      key: n.stableKey,
      name: n.name,
      slug: n.slug,
      facet: n.facet as 'Sector' | 'Subsector',
      parentKey: n.parentKey,
    }));
}

function summary(o: OrganizationProfile): OrganizationSummary {
  const { slug, name, types, description, city, state, sectorKeys, verified, logoUrl } = o;
  return { slug, name, types, description, city, state, sectorKeys, verified, logoUrl };
}

/** Search and filtering over an in-memory snapshot of the public directory. */
export class SnapshotRepo implements DirectoryRepo {
  constructor(
    private readonly load: () => Promise<Snapshot>,
    readonly isDemo: boolean,
  ) {}

  async listOrganizations(query: DirectoryQuery): Promise<DirectoryPage> {
    const { organizations, sectors } = await this.load();
    const needle = query.q?.toLowerCase();
    const sectorKeys = query.sector ? expandSectorKey(query.sector, sectors) : null;
    const matches = organizations
      .filter((o) =>
        needle
          ? [o.name, ...o.aliases, o.description ?? '', o.city ?? '', o.state ?? ''].some((f) =>
              f.toLowerCase().includes(needle),
            )
          : true,
      )
      .filter((o) => (query.type ? o.types.includes(query.type) : true))
      .filter((o) => (sectorKeys ? o.sectorKeys.some((k) => sectorKeys.includes(k)) : true))
      .filter((o) => (query.state ? o.state === query.state : true))
      .sort((a, b) => Number(b.verified) - Number(a.verified) || a.name.localeCompare(b.name));
    const start = (query.page - 1) * PAGE_SIZE;
    return {
      items: matches.slice(start, start + PAGE_SIZE).map(summary),
      total: matches.length,
      page: query.page,
      pageCount: Math.max(1, Math.ceil(matches.length / PAGE_SIZE)),
    };
  }

  async getOrganization(slug: string) {
    return (await this.load()).organizations.find((o) => o.slug === slug) ?? null;
  }

  async listSectors() {
    return (await this.load()).sectors;
  }

  async listStates() {
    const { organizations } = await this.load();
    return [
      ...new Set(organizations.map((o) => o.state).filter((s): s is string => Boolean(s))),
    ].sort();
  }

  async listAllSlugs() {
    return (await this.load()).organizations.map((o) => ({ slug: o.slug, updatedAt: o.updatedAt }));
  }
}
