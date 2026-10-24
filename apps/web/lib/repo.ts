import 'server-only';
import { unstable_cache } from 'next/cache';
import { dataSourcesFromEnv, loadDirectory, NotionClient } from '@incubator/notion';
import { DEMO_ORGANIZATIONS, DEMO_SECTORS } from './demo-data';
import { SnapshotRepo, toProfile, toSectorOptions, type Snapshot } from './snapshot-repo';
import type { DirectoryRepo } from './types';

export const DIRECTORY_TAG = 'directory';
/** How stale the public site may be relative to Notion. Edits appear within this window. */
export const DIRECTORY_REVALIDATE_SECONDS = 300;

let cached: DirectoryRepo | undefined;

function notionSnapshotLoader(env: Record<string, string | undefined>) {
  const token = env.NOTION_TOKEN!;
  const dataSources = dataSourcesFromEnv(env);
  return unstable_cache(
    async (): Promise<Snapshot> => {
      const snap = await loadDirectory(new NotionClient({ token }), dataSources);
      for (const issue of snap.issues) console.warn('[directory] skipped record', issue);
      return {
        organizations: snap.organizations.map(toProfile),
        sectors: toSectorOptions(snap.taxonomy),
      };
    },
    ['directory-snapshot-v1'],
    { revalidate: DIRECTORY_REVALIDATE_SECONDS, tags: [DIRECTORY_TAG] },
  );
}

/**
 * Production reads Notion (cached). Demo data is used only when explicitly requested
 * (DEMO_DATA=1) or in local development without a Notion token.
 */
export function getRepo(env: Record<string, string | undefined> = process.env): DirectoryRepo {
  if (cached) return cached;
  if (env.DEMO_DATA === '1' || (!env.NOTION_TOKEN && env.NODE_ENV !== 'production')) {
    cached = new SnapshotRepo(
      async () => ({ organizations: DEMO_ORGANIZATIONS, sectors: DEMO_SECTORS }),
      true,
    );
  } else if (env.NOTION_TOKEN) {
    cached = new SnapshotRepo(notionSnapshotLoader(env), false);
  } else {
    throw new Error(
      'NOTION_TOKEN, NOTION_DS_ORGANIZATIONS and NOTION_DS_TAXONOMY are required in production',
    );
  }
  return cached;
}
