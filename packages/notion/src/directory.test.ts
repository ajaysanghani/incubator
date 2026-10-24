import { describe, expect, it } from 'vitest';
import { NotionClient, type NotionPage } from './client';
import { loadDirectory } from './directory';

const rt = (s: string) => [{ plain_text: s }];

const taxonomy: NotionPage = {
  object: 'page',
  id: 'tax-1',
  last_edited_time: '2026-10-01T00:00:00.000Z',
  properties: {
    'Category Node': { id: 't', type: 'title', title: rt('Climate & Clean Energy') },
    'Stable Key': { id: 'k', type: 'rich_text', rich_text: rt('sector.climate') },
    Facet: { id: 'f', type: 'select', select: { name: 'Sector' } },
    Level: { id: 'l', type: 'number', number: 1 },
    Slug: { id: 's', type: 'rich_text', rich_text: rt('climate') },
    Status: { id: 'st', type: 'select', select: { name: 'Active' } },
  },
};

function org(
  id: string,
  name: string,
  opts: { status?: string; consent?: boolean; slug?: string; number?: number } = {},
): NotionPage {
  return {
    object: 'page',
    id,
    last_edited_time: '2026-10-20T10:00:00.000Z',
    properties: {
      Organization: { id: 't', type: 'title', title: rt(name) },
      'Organization ID': { id: 'n', type: 'unique_id', unique_id: { number: opts.number ?? 1 } },
      Slug: { id: 's', type: 'rich_text', rich_text: opts.slug ? rt(opts.slug) : [] },
      'Organization Type': {
        id: 'ty',
        type: 'multi_select',
        multi_select: [{ name: 'Incubator' }],
      },
      Sectors: { id: 'se', type: 'relation', relation: [{ id: 'tax-1' }], has_more: false },
      'Listing Status': { id: 'ls', type: 'status', status: { name: opts.status ?? 'Published' } },
      'Public Listing Consent': { id: 'c', type: 'checkbox', checkbox: opts.consent ?? true },
      'Internal Notes': { id: 'x', type: 'rich_text', rich_text: rt('confidential') },
    },
  };
}

function fake(pages: Record<string, NotionPage[]>) {
  const bodies: Record<string, unknown>[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const ds = String(input).match(/data_sources\/([^/]+)\/query/)?.[1] ?? '';
    bodies.push(JSON.parse(String(init?.body ?? '{}')));
    return new Response(
      JSON.stringify({ results: pages[ds] ?? [], has_more: false, next_cursor: null }),
    );
  };
  return {
    client: new NotionClient({
      token: 't',
      fetch: fetchImpl,
      minIntervalMs: 0,
      sleep: async () => {},
    }),
    bodies,
  };
}

const ds = { organizations: 'orgs', taxonomy: 'tax' };

describe('loadDirectory', () => {
  it('asks Notion for published + consented rows only', async () => {
    const { client, bodies } = fake({ tax: [taxonomy], orgs: [] });
    await loadDirectory(client, ds);
    expect(JSON.stringify(bodies[1])).toContain('"Published"');
    expect(JSON.stringify(bodies[1])).toContain('"Public Listing Consent"');
  });

  it('re-checks every row even if the Notion filter is wrong', async () => {
    const { client } = fake({
      tax: [taxonomy],
      orgs: [
        org('a', 'Alpha'),
        org('b', 'Beta', { status: 'Reviewing' }),
        org('c', 'Gamma', { consent: false }),
      ],
    });
    const snap = await loadDirectory(client, ds);
    expect(snap.organizations.map((o) => o.notionPageId)).toEqual(['a']);
    expect(snap.organizations[0]?.sectorKeys).toEqual(['sector.climate']);
  });

  it('never exposes CRM-only fields', async () => {
    const { client } = fake({ tax: [taxonomy], orgs: [org('a', 'Alpha')] });
    expect(JSON.stringify(await loadDirectory(client, ds))).not.toContain('confidential');
  });

  it('de-duplicates colliding slugs', async () => {
    const { client } = fake({
      tax: [taxonomy],
      orgs: [
        org('a', 'Same', { slug: 'same', number: 1 }),
        org('b', 'Same', { slug: 'same', number: 2 }),
      ],
    });
    expect((await loadDirectory(client, ds)).organizations.map((o) => o.slug)).toEqual([
      'same',
      'same-2',
    ]);
  });

  it('reports a broken row as an issue and keeps the rest', async () => {
    const { client } = fake({ tax: [taxonomy], orgs: [org('x', ''), org('a', 'Alpha')] });
    const snap = await loadDirectory(client, ds);
    expect(snap.issues.map((i) => i.notionPageId)).toEqual(['x']);
    expect(snap.organizations).toHaveLength(1);
  });
});
