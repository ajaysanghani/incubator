import 'server-only';
import { DemoRepo } from './demo-repo';
import { SupabaseRepo } from './supabase-repo';
import type { DirectoryRepo } from './types';

let cached: DirectoryRepo | undefined;

/**
 * Production must have a database. Demo data is used only when explicitly requested
 * (DEMO_DATA=1) or in local development without Supabase configured.
 */
export function getRepo(env: Record<string, string | undefined> = process.env): DirectoryRepo {
  if (cached) return cached;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (env.DEMO_DATA === '1' || (!url && env.NODE_ENV !== 'production')) {
    cached = new DemoRepo();
  } else if (url && anon) {
    cached = new SupabaseRepo(url, anon);
  } else {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required in production',
    );
  }
  return cached;
}
