import { describe, expect, it } from 'vitest';
import { NotionClient, type NotionPage } from '@incubator/notion';
import { MemoryStore } from './memory-store';
import { runSync, type SyncContext } from './sync';

const rt = (s: string) => [{ plain_text: s }];

function taxonomyPage(id: string, key: string, name: string): NotionPage {
  return {
    object: 'page',
    id,
    last_edited_time: '2026-10-01T00:00:00.000Z',
    properties: {
      'Category Node': { id: 't', type: 'title', title: rt(name) },
      'Stable Key': { id: 'k', type: 'rich_text', rich_text: rt(key) },
      Facet: { id: 'f', type: 'select', select: { name: 'Sector' } },
      Level: { id: 'l', type: 'number', number: 1 },
      Slug: { id: 's', type: 'rich_text', rich_text: rt(key.split('.')[1] ?? key) },
      Status: { id: 'st', type: 'select', select: { name: 'Active' } },
    },
  };
}

function orgPage(
  id: string,
  name: string,
  opts: {
    status?: string;
    consent?: boolean;
    edited?: string;
    number?: number;
    inTrash?: boolean;
  } = {},
): NotionPage {
  return {
    object: 'page',
    id,
    last_edited_time: opts.edited ?? '2026-10-20T10:00:00.000Z',
    in_trash: opts.inTrash ?? false,
    properties: {
      Organization: { id: 't', type: 'title', title: rt(name) },
      'Organization ID': { id: 'n', type: 'unique_id', unique_id: { number: opts.number ?? 1 } },
      'Organization Type': {
        id: 'ty',
        type: 'multi_select',
        multi_select: [{ name: 'Incubator' }],
      },
      Sectors: { id: 'se', type: 'relation', relation: [{ id: 'tax-1' }], has_more: false },
      'Listing Status': { id: 'ls', type: 'status', status: { name: opts.status ?? 'Published' } },
      'Public Listing Consent': { id: 'c', type: 'checkbox', checkbox: opts.consent ?? true },
    },
  };
}

/** Fake Notion API: serves pages per data source and applies the last_edited_time filter. */
function fakeNotion(pages: Record<string, NotionPage[]>) {
  const requests: { ds: string; body: Record<string, unknown> }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const ds = String(input).match(/data_sources\/([^/]+)\/query/)?.[1] ?? '';
    const body = JSON.parse(String(init?.body ?? '{}'));
    requests.push({ ds, body });
    const since = body.filter?.last_edited_time?.on_or_after as string | undefined;
    const results = (pages[ds] ?? []).filter((p) => !since || p.last_edited_time >= since);
    return new Response(JSON.stringify({ results, has_more: false, next_cursor: null }), {
      status: 200,
    });
  };
  const client = new NotionClient({
    token: 't',
    fetch: fetchImpl,
    minIntervalMs: 0,
    sleep: async () => {},
  });
  return { client, requests };
}

function ctx(pages: Record<string, NotionPage[]>, store = new MemoryStore()) {
  const { client, requests } = fakeNotion(pages);
  const c: SyncContext = { client, store, dataSources: { organizations: 'orgs', taxonomy: 'tax' } };
  return { c, store, requests };
}

const taxonomy = [taxonomyPage('tax-1', 'sector.climate', 'Climate & Clean Energy')];

describe('runSync', () => {
  it('projects only published + consented organizations', async () => {
    const { c, store } = ctx({
      tax: taxonomy,
      orgs: [
        orgPage('a', 'Alpha Labs', { number: 1 }),
        orgPage('b', 'Beta Hub', { number: 2, status: 'Reviewing' }),
        orgPage('c', 'Gamma Works', { number: 3, consent: false }),
      ],
    });
    const stats = await runSync(c, 'full');
    expect([...store.organizations.keys()]).toEqual(['a']);
    expect(store.organizations.get('a')?.sectorKeys).toEqual(['sector.climate']);
    expect(stats).toMatchObject({ fetched: 3, upserted: 1, errors: 0 });
  });

  it('is idempotent: re-running with unchanged data writes nothing', async () => {
    const pages = { tax: taxonomy, orgs: [orgPage('a', 'Alpha Labs')] };
    const { c, store } = ctx(pages);
    await runSync(c, 'full');
    const callsAfterFirst = store.upsertCalls;
    const stats = await runSync(c, 'full');
    expect(stats.upserted).toBe(0);
    expect(store.upsertCalls).toBe(callsAfterFirst);
  });

  it('removes a record when it is unpublished', async () => {
    const store = new MemoryStore();
    await runSync(ctx({ tax: taxonomy, orgs: [orgPage('a', 'Alpha Labs')] }, store).c, 'full');
    expect(store.organizations.has('a')).toBe(true);
    await runSync(
      ctx(
        {
          tax: taxonomy,
          orgs: [
            orgPage('a', 'Alpha Labs', { status: 'Rejected', edited: '2026-10-21T00:00:00.000Z' }),
          ],
        },
        store,
      ).c,
      'incremental',
    );
    expect(store.organizations.has('a')).toBe(false);
  });

  it('full reconcile removes records deleted from Notion', async () => {
    const store = new MemoryStore();
    await runSync(ctx({ tax: taxonomy, orgs: [orgPage('a', 'Alpha Labs')] }, store).c, 'full');
    await runSync(ctx({ tax: taxonomy, orgs: [] }, store).c, 'full');
    expect(store.organizations.size).toBe(0);
  });

  it('incremental runs query from the saved cursor (with overlap)', async () => {
    const store = new MemoryStore();
    store.cursors.set('organizations', '2026-10-20T10:00:00.000Z');
    const { c, requests } = ctx({ tax: taxonomy, orgs: [] }, store);
    await runSync(c, 'incremental');
    const orgReq = requests.find((r) => r.ds === 'orgs');
    expect(orgReq?.body.filter).toEqual({
      timestamp: 'last_edited_time',
      last_edited_time: { on_or_after: '2026-10-20T09:58:00.000Z' },
    });
  });

  it('records a bad page as an error and keeps going', async () => {
    const broken = orgPage('x', '');
    const { c, store } = ctx({ tax: taxonomy, orgs: [broken, orgPage('a', 'Alpha Labs')] });
    const stats = await runSync(c, 'full');
    expect(stats.errors).toBe(1);
    expect(store.errors[0]?.notionPageId).toBe('x');
    expect(store.organizations.has('a')).toBe(true);
    expect(store.runs.at(-1)?.status).toBe('succeeded');
  });

  it('de-duplicates colliding slugs', async () => {
    const pages = {
      tax: taxonomy,
      orgs: [orgPage('a', 'Same Name', { number: 1 }), orgPage('b', 'Same Name', { number: 2 })],
    };
    const { c, store } = ctx(pages);
    // Curate identical slugs to force a collision.
    for (const p of pages.orgs)
      p.properties.Slug = { id: 's', type: 'rich_text', rich_text: rt('same') };
    await runSync(c, 'full');
    const slugs = [...store.organizations.values()].map((o) => o.slug).sort();
    expect(slugs).toEqual(['same', 'same-2']);
  });
});
