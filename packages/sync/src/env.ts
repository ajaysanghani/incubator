import { createClient } from '@supabase/supabase-js';
import { dataSourcesFromEnv, NotionClient } from '@incubator/notion';
import { SupabaseStore } from './supabase-store';
import type { SyncContext } from './sync';

export function syncContextFromEnv(
  env: Record<string, string | undefined> = process.env,
): SyncContext {
  const token = env.NOTION_TOKEN;
  const url = env.SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!token || !url || !serviceKey) {
    throw new Error('Sync needs NOTION_TOKEN, SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  }
  return {
    client: new NotionClient({ token }),
    dataSources: dataSourcesFromEnv(env),
    store: new SupabaseStore(createClient(url, serviceKey, { auth: { persistSession: false } })),
  };
}
