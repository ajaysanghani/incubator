import type { PublicOrganization, TaxonomyNode } from '@incubator/core';

export type SyncEntity = 'organizations' | 'taxonomy';
export type SyncMode = 'incremental' | 'full';

export interface ProjectedOrganization extends PublicOrganization {
  contentHash: string;
}

export interface ExistingOrganization {
  notionPageId: string;
  slug: string;
  contentHash: string;
}

export interface RunStats {
  fetched: number;
  upserted: number;
  removed: number;
  errors: number;
}

/** Everything the sync needs from the read-model database. */
export interface ProjectionStore {
  getCursor(entity: SyncEntity): Promise<string | null>;
  setCursor(entity: SyncEntity, cursor: string): Promise<void>;
  upsertTaxonomy(nodes: TaxonomyNode[]): Promise<void>;
  listOrganizations(): Promise<ExistingOrganization[]>;
  upsertOrganizations(rows: ProjectedOrganization[]): Promise<void>;
  removeOrganizations(notionPageIds: string[]): Promise<void>;
  startRun(entity: SyncEntity, mode: SyncMode): Promise<string>;
  finishRun(
    runId: string,
    status: 'succeeded' | 'failed',
    stats: RunStats,
    message?: string,
  ): Promise<void>;
  recordError(runId: string, notionPageId: string | null, message: string): Promise<void>;
}
