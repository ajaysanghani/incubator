import type { TaxonomyNode } from '@incubator/core';
import type {
  ExistingOrganization,
  ProjectedOrganization,
  ProjectionStore,
  RunStats,
  SyncEntity,
  SyncMode,
} from './store';

/** In-memory ProjectionStore for tests and local demos. */
export class MemoryStore implements ProjectionStore {
  cursors = new Map<SyncEntity, string>();
  taxonomy = new Map<string, TaxonomyNode>();
  organizations = new Map<string, ProjectedOrganization>();
  runs: {
    id: string;
    entity: SyncEntity;
    mode: SyncMode;
    status?: string;
    stats?: RunStats;
    message?: string;
  }[] = [];
  errors: { runId: string; notionPageId: string | null; message: string }[] = [];
  upsertCalls = 0;

  async getCursor(entity: SyncEntity) {
    return this.cursors.get(entity) ?? null;
  }
  async setCursor(entity: SyncEntity, cursor: string) {
    this.cursors.set(entity, cursor);
  }
  async upsertTaxonomy(nodes: TaxonomyNode[]) {
    for (const n of nodes) this.taxonomy.set(n.notionPageId, n);
  }
  async listOrganizations(): Promise<ExistingOrganization[]> {
    return [...this.organizations.values()].map((o) => ({
      notionPageId: o.notionPageId,
      slug: o.slug,
      contentHash: o.contentHash,
    }));
  }
  async upsertOrganizations(rows: ProjectedOrganization[]) {
    this.upsertCalls++;
    for (const r of rows) this.organizations.set(r.notionPageId, r);
  }
  async removeOrganizations(ids: string[]) {
    for (const id of ids) this.organizations.delete(id);
  }
  async startRun(entity: SyncEntity, mode: SyncMode) {
    const id = String(this.runs.length + 1);
    this.runs.push({ id, entity, mode });
    return id;
  }
  async finishRun(
    runId: string,
    status: 'succeeded' | 'failed',
    stats: RunStats,
    message?: string,
  ) {
    Object.assign(this.runs.find((r) => r.id === runId) ?? {}, { status, stats, message });
  }
  async recordError(runId: string, notionPageId: string | null, message: string) {
    this.errors.push({ runId, notionPageId, message });
  }
}
