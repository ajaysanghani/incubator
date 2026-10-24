import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';

const migrationsDir = join(import.meta.dirname, '../../../supabase/migrations');

/** Recreates the Supabase roles and default grants so policies behave as they do in production. */
const SUPABASE_BOOTSTRAP = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`;

let db: PGlite;

async function as<T>(role: string, sql: string): Promise<T[]> {
  await db.exec(`set role ${role}`);
  try {
    return (await db.query<T>(sql)).rows;
  } finally {
    await db.exec('reset role');
  }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_BOOTSTRAP);
  for (const file of readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    await db.exec(readFileSync(join(migrationsDir, file), 'utf8'));
  }
  await db.exec(`
    insert into public.taxonomy_nodes (notion_page_id, stable_key, name, facet, slug, active)
      values ('t1', 'sector.climate', 'Climate', 'Sector', 'climate', true),
             ('t2', 'sector.old', 'Old', 'Sector', 'old', false);
    insert into public.organizations (notion_page_id, slug, name, aliases, source_updated_at, content_hash, description)
      values ('o1', 'alpha', 'Alpha Labs', '{AL}', now(), 'h', 'Climate accelerator in Pune');
    insert into public.sync_runs (entity, mode, status) values ('organizations', 'full', 'succeeded');
  `);
}, 60_000);

describe('RLS: anonymous visitors', () => {
  it('can read the public organization projection', async () => {
    expect(await as('anon', 'select slug from public.organizations')).toEqual([{ slug: 'alpha' }]);
  });

  it('sees only active taxonomy nodes', async () => {
    expect(await as('anon', 'select stable_key from public.taxonomy_nodes')).toEqual([
      { stable_key: 'sector.climate' },
    ]);
  });

  it('cannot write the projection', async () => {
    await expect(
      as(
        'anon',
        `insert into public.organizations (notion_page_id, slug, name, source_updated_at, content_hash)
                  values ('x', 'x', 'X', now(), 'h')`,
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(as('anon', `update public.organizations set name = 'pwned'`)).rejects.toThrow(
      /permission denied/,
    );
    await expect(as('anon', 'delete from public.organizations')).rejects.toThrow(
      /permission denied/,
    );
  });

  it.each(['sync_runs', 'sync_errors', 'sync_state'])('cannot read %s', async (table) => {
    await expect(as('anon', `select * from public.${table}`)).rejects.toThrow(/permission denied/);
  });
});

describe('RLS: authenticated users', () => {
  it('cannot read sync bookkeeping either', async () => {
    await expect(as('authenticated', 'select * from public.sync_runs')).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe('RLS: service role', () => {
  it('can write the projection and read sync runs', async () => {
    await as(
      'service_role',
      `update public.organizations set name = 'Alpha Labs' where notion_page_id = 'o1'`,
    );
    expect(
      (
        await as<{ n: number }>('service_role', 'select count(*)::int as n from public.sync_runs')
      )[0]?.n,
    ).toBe(1);
  });
});

describe('search trigger', () => {
  it('indexes name, aliases, place and description', async () => {
    const rows = await as(
      'anon',
      `select slug from public.organizations where search @@ websearch_to_tsquery('simple', 'pune')`,
    );
    expect(rows).toEqual([{ slug: 'alpha' }]);
    const byAlias = await as(
      'anon',
      `select slug from public.organizations where search @@ websearch_to_tsquery('simple', 'AL')`,
    );
    expect(byAlias).toEqual([{ slug: 'alpha' }]);
  });
});
