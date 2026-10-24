import { describe, expect, it } from 'vitest';
import { OrganizationSource, toPublicOrganization } from './organization';

const base: OrganizationSource = {
  notionPageId: 'page-1',
  orgNumber: 7,
  name: 'Sahyadri Innovation Foundation',
  slug: null,
  aliases: 'SIF, Sahyadri Incubator',
  types: ['Incubator', 'Nonprofit'],
  description: 'A fictional incubator used in tests.',
  website: 'https://example.org',
  logoUrl: null,
  sectorPageIds: ['tax-agri', 'tax-unknown'],
  city: 'Pune',
  state: 'Maharashtra',
  country: 'India',
  operatingRegions: null,
  publicContactUrl: 'https://example.org/contact',
  listingStatus: 'Published',
  publicListingConsent: true,
  verificationStatus: 'Verified',
  lastVerified: '2026-10-01',
  updatedAt: '2026-10-20T10:00:00.000Z',
  inTrash: false,
};

const sectors = new Map([['tax-agri', 'sector.agri-food']]);

describe('toPublicOrganization', () => {
  it('projects a published, consented record', () => {
    const pub = toPublicOrganization(base, sectors);
    expect(pub).not.toBeNull();
    expect(pub?.slug).toBe('sahyadri-innovation-foundation-7');
    expect(pub?.aliases).toEqual(['SIF', 'Sahyadri Incubator']);
    expect(pub?.verified).toBe(true);
  });

  it.each([
    ['not published', { listingStatus: 'Approved' as const }],
    ['no consent', { publicListingConsent: false }],
    ['in trash', { inTrash: true }],
    ['no status', { listingStatus: null }],
  ])('hides a record that is %s', (_label, patch) => {
    expect(toPublicOrganization({ ...base, ...patch }, sectors)).toBeNull();
  });

  it('drops unresolved taxonomy relations instead of leaking Notion IDs', () => {
    expect(toPublicOrganization(base, sectors)?.sectorKeys).toEqual(['sector.agri-food']);
  });

  it('drops non-http URLs', () => {
    const pub = toPublicOrganization(
      { ...base, website: 'javascript:alert(1)', publicContactUrl: 'mailto:a@b.c' },
      sectors,
    );
    expect(pub?.website).toBeNull();
    expect(pub?.publicContactUrl).toBeNull();
  });

  it('prefers a curated slug', () => {
    expect(toPublicOrganization({ ...base, slug: 'SIF Pune' }, sectors)?.slug).toBe('sif-pune');
  });

  it('ignores unknown organization types', () => {
    expect(
      toPublicOrganization({ ...base, types: ['Incubator', 'Bogus'] }, sectors)?.types,
    ).toEqual(['Incubator']);
  });

  it('never carries CRM-only fields', () => {
    const pub = toPublicOrganization(base, sectors) as Record<string, unknown>;
    for (const key of [
      'internalNotes',
      'owner',
      'crmTags',
      'relationshipStatus',
      'primaryContact',
    ]) {
      expect(pub).not.toHaveProperty(key);
    }
  });
});
