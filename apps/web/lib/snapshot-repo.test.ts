import { describe, expect, it } from 'vitest';
import { DEMO_ORGANIZATIONS, DEMO_SECTORS } from './demo-data';
import { SnapshotRepo } from './snapshot-repo';
import { jsonLdScript } from './seo';
import { getRepo } from './repo';

const repo = new SnapshotRepo(
  async () => ({ organizations: DEMO_ORGANIZATIONS, sectors: DEMO_SECTORS }),
  true,
);
const q = (patch: object) => ({
  page: 1,
  q: undefined,
  type: undefined,
  sector: undefined,
  state: undefined,
  ...patch,
});

describe('SnapshotRepo', () => {
  it('searches across name, alias, description and place', async () => {
    expect((await repo.listOrganizations(q({ q: 'DSI' }))).items.map((o) => o.slug)).toEqual([
      'deccan-seedworks',
    ]);
    expect((await repo.listOrganizations(q({ q: 'guwahati' }))).total).toBe(1);
  });

  it('a sector filter includes organizations tagged only with a subsector', async () => {
    const res = await repo.listOrganizations(q({ sector: 'sector.fintech' }));
    expect(res.items.map((o) => o.slug).sort()).toEqual(['ganga-payments-lab', 'kaveri-angels']);
  });

  it('filters by type and state', async () => {
    expect((await repo.listOrganizations(q({ type: 'Government' }))).total).toBe(1);
    expect((await repo.listOrganizations(q({ state: 'Kerala' }))).items[0]?.slug).toBe(
      'malabar-health-collective',
    );
  });

  it('lists verified organizations first', async () => {
    const { items } = await repo.listOrganizations(q({}));
    const firstUnverified = items.findIndex((o) => !o.verified);
    expect(items.slice(firstUnverified).every((o) => !o.verified)).toBe(true);
  });
});

describe('getRepo', () => {
  it('refuses to fall back to demo data in production', () => {
    expect(() => getRepo({ NODE_ENV: 'production' })).toThrow(/required in production/);
  });
});

describe('jsonLdScript', () => {
  it('escapes script breakouts', () => {
    expect(jsonLdScript({ name: '</script><script>alert(1)</script>' })).not.toContain('</script>');
  });
});
