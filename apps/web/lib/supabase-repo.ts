import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PAGE_SIZE, type OrganizationType } from '@incubator/core';
import { expandSectorKey } from './sectors';
import type {
  DirectoryPage,
  DirectoryQuery,
  DirectoryRepo,
  OrganizationProfile,
  OrganizationSummary,
  SectorOption,
} from './types';

const SUMMARY_COLUMNS =
  'slug, name, types, description, city, state, sector_keys, verified, logo_url';

type Row = Record<string, unknown>;

function toSummary(r: Row): OrganizationSummary {
  return {
    slug: r.slug as string,
    name: r.name as string,
    types: (r.types as OrganizationType[]) ?? [],
    description: (r.description as string | null) ?? null,
    city: (r.city as string | null) ?? null,
    state: (r.state as string | null) ?? null,
    sectorKeys: (r.sector_keys as string[]) ?? [],
    verified: r.verified === true,
    logoUrl: (r.logo_url as string | null) ?? null,
  };
}

function unwrap<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Directory query failed: ${res.error.message}`);
  return res.data;
}

/** Uses the anon key: RLS limits it to the public projection even if this code were misused. */
export class SupabaseRepo implements DirectoryRepo {
  readonly isDemo = false;
  private readonly db: SupabaseClient;

  constructor(url: string, anonKey: string) {
    this.db = createClient(url, anonKey, { auth: { persistSession: false } });
  }

  async listOrganizations(query: DirectoryQuery): Promise<DirectoryPage> {
    let q = this.db.from('organizations').select(SUMMARY_COLUMNS, { count: 'exact' });
    if (query.q) q = q.textSearch('search', query.q, { type: 'websearch', config: 'simple' });
    if (query.type) q = q.contains('types', [query.type]);
    if (query.state) q = q.eq('state', query.state);
    if (query.sector)
      q = q.overlaps('sector_keys', expandSectorKey(query.sector, await this.listSectors()));
    const from = (query.page - 1) * PAGE_SIZE;
    const res = await q
      .order('verified', { ascending: false })
      .order('name', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    const rows = unwrap(res) ?? [];
    const total = res.count ?? rows.length;
    return {
      items: rows.map(toSummary),
      total,
      page: query.page,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  }

  async getOrganization(slug: string): Promise<OrganizationProfile | null> {
    const rows = unwrap(
      await this.db
        .from('organizations')
        .select(
          `${SUMMARY_COLUMNS}, aliases, website, country, operating_regions, public_contact_url, last_verified, source_updated_at`,
        )
        .eq('slug', slug)
        .limit(1),
    );
    const r = rows?.[0] as Row | undefined;
    if (!r) return null;
    return {
      ...toSummary(r),
      aliases: (r.aliases as string[]) ?? [],
      website: (r.website as string | null) ?? null,
      country: (r.country as string | null) ?? null,
      operatingRegions: (r.operating_regions as string | null) ?? null,
      publicContactUrl: (r.public_contact_url as string | null) ?? null,
      lastVerified: (r.last_verified as string | null) ?? null,
      updatedAt: r.source_updated_at as string,
    };
  }

  async listSectors(): Promise<SectorOption[]> {
    const rows = unwrap(
      await this.db
        .from('taxonomy_nodes')
        .select('stable_key, name, slug, facet, parent_key')
        .in('facet', ['Sector', 'Subsector'])
        .order('sort_order', { ascending: true }),
    );
    return (rows ?? []).map((r) => ({
      key: r.stable_key as string,
      name: r.name as string,
      slug: r.slug as string,
      facet: r.facet as 'Sector' | 'Subsector',
      parentKey: (r.parent_key as string | null) ?? null,
    }));
  }

  async listStates(): Promise<string[]> {
    const rows = unwrap(
      await this.db.from('organizations').select('state').not('state', 'is', null),
    );
    return [...new Set((rows ?? []).map((r) => r.state as string))].sort();
  }

  async listAllSlugs() {
    const rows = unwrap(await this.db.from('organizations').select('slug, source_updated_at'));
    return (rows ?? []).map((r) => ({
      slug: r.slug as string,
      updatedAt: r.source_updated_at as string,
    }));
  }
}
