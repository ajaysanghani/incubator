import { describe, expect, it } from 'vitest';
import { organizationPage } from './__fixtures__/organization-page';
import { mapOrganization, mapTaxonomyNode } from './mappers';

describe('mapOrganization', () => {
  it('maps allowlisted fields', async () => {
    const org = await mapOrganization(organizationPage);
    expect(org).toMatchObject({
      notionPageId: 'org-page-1',
      orgNumber: 12,
      name: 'Konkan Climate Labs',
      types: ['Accelerator'],
      sectorPageIds: ['tax-climate'],
      listingStatus: 'Published',
      publicListingConsent: true,
      verificationStatus: 'Verified',
    });
  });

  it('skips Notion-hosted (expiring) logo files', async () => {
    expect((await mapOrganization(organizationPage)).logoUrl).toBeNull();
  });

  it('never reads CRM-only properties', async () => {
    const serialised = JSON.stringify(await mapOrganization(organizationPage));
    expect(serialised).not.toContain('Board is unhappy');
    expect(serialised).not.toContain('High Priority');
  });
});

describe('mapTaxonomyNode', () => {
  it('returns null when required fields are missing', () => {
    expect(
      mapTaxonomyNode({ object: 'page', id: 'x', last_edited_time: '', properties: {} }),
    ).toBeNull();
  });
});
