import type { SupabaseClient } from '@supabase/supabase-js';
import type { TaxonomyNode } from '@incubator/core';
import type {
  ExistingOrganization,
  ProjectedOrganization,
  ProjectionStore,
  RunStats,
  SyncEntity,
  SyncMode,
} from './store';

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

/** Writes the public projection. Must be constructed with the service-role key (server only). */
export class SupabaseStore implements ProjectionStore {
  constructor(private readonly db: SupabaseClient) {}

  async getCursor(entity: SyncEntity) {
    const rows = check(
      await this.db.from('sync_state').select('cursor').eq('entity', entity).limit(1),
    );
    return (rows?.[0]?.cursor as string | null | undefined) ?? null;
  }

  async setCursor(entity: SyncEntity, cursor: string) {
    check(
      await this.db
        .from('sync_state')
        .upsert({ entity, cursor, updated_at: new Date().toISOString() }),
    );
  }

  async upsertTaxonomy(nodes: TaxonomyNode[]) {
    if (!nodes.length) return;
    check(
      await this.db.from('taxonomy_nodes').upsert(
        nodes.map((n) => ({
          notion_page_id: n.notionPageId,
          stable_key: n.stableKey,
          name: n.name,
          facet: n.facet,
          level: n.level,
          parent_key: n.parentKey,
          slug: n.slug,
          sort_order: n.sortOrder,
          active: n.active,
          synced_at: new Date().toISOString(),
        })),
        { onConflict: 'notion_page_id' },
      ),
    );
  }

  async listOrganizations(): Promise<ExistingOrganization[]> {
    const rows = check(
      await this.db.from('organizations').select('notion_page_id, slug, content_hash'),
    );
    return (rows ?? []).map((r) => ({
      notionPageId: r.notion_page_id as string,
      slug: r.slug as string,
      contentHash: r.content_hash as string,
    }));
  }

  async upsertOrganizations(rows: ProjectedOrganization[]) {
    check(
      await this.db.from('organizations').upsert(
        rows.map((o) => ({
          notion_page_id: o.notionPageId,
          org_number: o.orgNumber,
          slug: o.slug,
          name: o.name,
          aliases: o.aliases,
          types: o.types,
          description: o.description,
          website: o.website,
          logo_url: o.logoUrl,
          sector_keys: o.sectorKeys,
          city: o.city,
          state: o.state,
          country: o.country,
          operating_regions: o.operatingRegions,
          public_contact_url: o.publicContactUrl,
          verified: o.verified,
          last_verified: o.lastVerified,
          source_updated_at: o.sourceUpdatedAt,
          content_hash: o.contentHash,
          synced_at: new Date().toISOString(),
        })),
        { onConflict: 'notion_page_id' },
      ),
    );
  }

  async removeOrganizations(ids: string[]) {
    check(await this.db.from('organizations').delete().in('notion_page_id', ids));
  }

  async startRun(entity: SyncEntity, mode: SyncMode) {
    const rows = check(
      await this.db.from('sync_runs').insert({ entity, mode, status: 'running' }).select('id'),
    );
    return String(rows?.[0]?.id);
  }

  async finishRun(
    runId: string,
    status: 'succeeded' | 'failed',
    stats: RunStats,
    message?: string,
  ) {
    check(
      await this.db
        .from('sync_runs')
        .update({
          status,
          ...stats,
          message: message ?? null,
          finished_at: new Date().toISOString(),
        })
        .eq('id', runId),
    );
  }

  async recordError(runId: string, notionPageId: string | null, message: string) {
    check(
      await this.db.from('sync_errors').insert({
        run_id: Number(runId),
        notion_page_id: notionPageId,
        message: message.slice(0, 2000),
      }),
    );
  }
}
