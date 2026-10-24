import { toPublicOrganization, type TaxonomyNode } from '@incubator/core';
import {
  mapOrganization,
  mapTaxonomyNode,
  type NotionClient,
  type NotionDataSources,
} from '@incubator/notion';
import { contentHash } from './hash';
import type { ProjectedOrganization, ProjectionStore, RunStats, SyncMode } from './store';

/** Re-read a small window before the cursor: Notion's edit timestamps are minute-granular. */
const CURSOR_OVERLAP_MS = 2 * 60 * 1000;
const BATCH = 100;

export interface SyncContext {
  client: NotionClient;
  dataSources: NotionDataSources;
  store: ProjectionStore;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export async function syncTaxonomy(ctx: SyncContext): Promise<Map<string, string>> {
  const runId = await ctx.store.startRun('taxonomy', 'full');
  const stats: RunStats = { fetched: 0, upserted: 0, removed: 0, errors: 0 };
  const nodes: TaxonomyNode[] = [];
  try {
    for await (const page of ctx.client.queryAll(ctx.dataSources.taxonomy)) {
      stats.fetched++;
      const node = mapTaxonomyNode(page);
      if (node) nodes.push(node);
      else {
        stats.errors++;
        await ctx.store.recordError(
          runId,
          page.id,
          'Taxonomy node missing Stable Key, Name, Slug or Facet',
        );
      }
    }
    await ctx.store.upsertTaxonomy(nodes);
    stats.upserted = nodes.length;
    await ctx.store.finishRun(runId, 'succeeded', stats);
  } catch (err) {
    await ctx.store.finishRun(runId, 'failed', stats, errorMessage(err));
    throw err;
  }
  return new Map(nodes.filter((n) => n.active).map((n) => [n.notionPageId, n.stableKey]));
}

export async function syncOrganizations(
  ctx: SyncContext,
  sectorKeyByPageId: ReadonlyMap<string, string>,
  mode: SyncMode,
): Promise<RunStats> {
  const runId = await ctx.store.startRun('organizations', mode);
  const stats: RunStats = { fetched: 0, upserted: 0, removed: 0, errors: 0 };

  try {
    const existing = new Map((await ctx.store.listOrganizations()).map((o) => [o.notionPageId, o]));
    const slugOwner = new Map([...existing.values()].map((o) => [o.slug, o.notionPageId]));
    const cursor = mode === 'incremental' ? await ctx.store.getCursor('organizations') : null;

    const body: Record<string, unknown> = {
      sorts: [{ timestamp: 'last_edited_time', direction: 'ascending' }],
    };
    if (cursor) {
      const since = new Date(new Date(cursor).getTime() - CURSOR_OVERLAP_MS).toISOString();
      body.filter = { timestamp: 'last_edited_time', last_edited_time: { on_or_after: since } };
    }

    const toUpsert: ProjectedOrganization[] = [];
    const toRemove: string[] = [];
    const listable = new Set<string>();
    let maxEdited = cursor;

    for await (const page of ctx.client.queryAll(ctx.dataSources.organizations, body)) {
      stats.fetched++;
      if (!maxEdited || page.last_edited_time > maxEdited) maxEdited = page.last_edited_time;
      try {
        const source = await mapOrganization(page, ctx.client);
        const pub = toPublicOrganization(source, sectorKeyByPageId);
        if (!pub) {
          if (existing.has(page.id)) toRemove.push(page.id);
          continue;
        }
        const owner = slugOwner.get(pub.slug);
        if (owner && owner !== page.id)
          pub.slug = `${pub.slug}-${pub.orgNumber ?? page.id.slice(0, 6)}`;
        slugOwner.set(pub.slug, page.id);
        listable.add(page.id);

        const hash = contentHash(pub);
        if (existing.get(page.id)?.contentHash !== hash)
          toUpsert.push({ ...pub, contentHash: hash });
      } catch (err) {
        stats.errors++;
        await ctx.store.recordError(runId, page.id, errorMessage(err));
      }
    }

    if (mode === 'full') {
      for (const id of existing.keys())
        if (!listable.has(id) && !toRemove.includes(id)) toRemove.push(id);
    }

    for (let i = 0; i < toUpsert.length; i += BATCH) {
      await ctx.store.upsertOrganizations(toUpsert.slice(i, i + BATCH));
    }
    if (toRemove.length) await ctx.store.removeOrganizations(toRemove);
    stats.upserted = toUpsert.length;
    stats.removed = toRemove.length;

    if (maxEdited) await ctx.store.setCursor('organizations', maxEdited);
    await ctx.store.finishRun(runId, 'succeeded', stats);
    return stats;
  } catch (err) {
    await ctx.store.finishRun(runId, 'failed', stats, errorMessage(err));
    throw err;
  }
}

export async function runSync(ctx: SyncContext, mode: SyncMode) {
  const sectors = await syncTaxonomy(ctx);
  return syncOrganizations(ctx, sectors, mode);
}
