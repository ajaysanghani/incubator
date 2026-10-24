import { PAGE_SIZE } from '@incubator/core';
import { DEMO_ORGANIZATIONS, DEMO_SECTORS } from './demo-data';
import { expandSectorKey } from './sectors';
import type {
  DirectoryPage,
  DirectoryQuery,
  DirectoryRepo,
  OrganizationProfile,
  OrganizationSummary,
} from './types';

function summary(o: OrganizationProfile): OrganizationSummary {
  const { slug, name, types, description, city, state, sectorKeys, verified, logoUrl } = o;
  return { slug, name, types, description, city, state, sectorKeys, verified, logoUrl };
}

export class DemoRepo implements DirectoryRepo {
  readonly isDemo = true;

  constructor(
    private readonly orgs = DEMO_ORGANIZATIONS,
    private readonly sectors = DEMO_SECTORS,
  ) {}

  async listOrganizations(query: DirectoryQuery): Promise<DirectoryPage> {
    const needle = query.q?.toLowerCase();
    const sectorKeys = query.sector ? expandSectorKey(query.sector, this.sectors) : null;
    const matches = this.orgs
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
    return this.orgs.find((o) => o.slug === slug) ?? null;
  }

  async listSectors() {
    return this.sectors;
  }

  async listStates() {
    return [
      ...new Set(this.orgs.map((o) => o.state).filter((s): s is string => Boolean(s))),
    ].sort();
  }

  async listAllSlugs() {
    return this.orgs.map((o) => ({ slug: o.slug, updatedAt: o.updatedAt }));
  }
}
