import 'server-only';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { PGlite } from '@electric-sql/pglite';

/** The parts of a Supabase project that the migrations rely on. */
const SUPABASE_STUB = `
  create role anon; create role authenticated; create role service_role bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
`;

/**
 * An in-memory Postgres running the real migrations, for tests and demo mode. The package is a
 * dev dependency and is loaded by a computed name so it never enters the production bundle.
 */
export async function createDemoDb(migrationsDir: string): Promise<PGlite> {
  const name = ['@electric-sql', 'pglite'].join('/');
  const { PGlite: Database } = (await import(
    /* webpackIgnore: true */ /* @vite-ignore */ name
  )) as typeof import('@electric-sql/pglite');
  const db = new Database();
  await db.exec(SUPABASE_STUB);
  const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) await db.exec(await readFile(path.join(migrationsDir, file), 'utf8'));
  return db;
}

export async function callFunction(
  db: PGlite,
  fn: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const names = Object.keys(args);
  const params = names.map((n, i) => `${n} => $${i + 1}`).join(', ');
  const { rows } = await db.query<{ result: unknown }>(
    `select public.${fn}(${params}) as result`,
    names.map((n) => args[n]),
  );
  return rows[0]?.result ?? null;
}
