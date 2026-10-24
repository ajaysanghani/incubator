import type { DirectoryQuery, OrganizationType } from '@incubator/core';

export interface OrganizationSummary {
  slug: string;
  name: string;
  types: OrganizationType[];
  description: string | null;
  city: string | null;
  state: string | null;
  sectorKeys: string[];
  verified: boolean;
  logoUrl: string | null;
}

export interface OrganizationProfile extends OrganizationSummary {
  aliases: string[];
  website: string | null;
  country: string | null;
  operatingRegions: string | null;
  publicContactUrl: string | null;
  lastVerified: string | null;
  updatedAt: string;
}

export interface SectorOption {
  key: string;
  name: string;
  slug: string;
  facet: 'Sector' | 'Subsector';
  parentKey: string | null;
}

export interface DirectoryPage {
  items: OrganizationSummary[];
  total: number;
  page: number;
  pageCount: number;
}

/** Read-only access to the public projection. Nothing here can reach CRM data. */
export interface DirectoryRepo {
  readonly isDemo: boolean;
  listOrganizations(query: DirectoryQuery): Promise<DirectoryPage>;
  getOrganization(slug: string): Promise<OrganizationProfile | null>;
  listSectors(): Promise<SectorOption[]>;
  listStates(): Promise<string[]>;
  listAllSlugs(): Promise<{ slug: string; updatedAt: string }[]>;
}

export type { DirectoryQuery };
