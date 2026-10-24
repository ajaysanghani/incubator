import type { NotionPage } from '../client';

const rt = (s: string) => [{ plain_text: s }];

/** Shape mirrors a real Notion page object; values are fictional. */
export const organizationPage: NotionPage = {
  object: 'page',
  id: 'org-page-1',
  last_edited_time: '2026-10-24T09:00:00.000Z',
  in_trash: false,
  properties: {
    Organization: { id: 'title', type: 'title', title: rt('Konkan Climate Labs') },
    'Organization ID': { id: 'a', type: 'unique_id', unique_id: { prefix: null, number: 12 } },
    Slug: { id: 'b', type: 'rich_text', rich_text: [] },
    Aliases: { id: 'c', type: 'rich_text', rich_text: rt('KCL') },
    'Organization Type': { id: 'd', type: 'multi_select', multi_select: [{ name: 'Accelerator' }] },
    Description: { id: 'e', type: 'rich_text', rich_text: rt('Climate accelerator (fictional).') },
    Website: { id: 'f', type: 'url', url: 'https://kcl.example' },
    Logo: {
      id: 'g',
      type: 'files',
      files: [{ type: 'file', file: { url: 'https://s3/expiring' } }],
    },
    Sectors: { id: 'h', type: 'relation', relation: [{ id: 'tax-climate' }], has_more: false },
    City: { id: 'i', type: 'rich_text', rich_text: rt('Ratnagiri') },
    'State / Region': { id: 'j', type: 'rich_text', rich_text: rt('Maharashtra') },
    Country: { id: 'k', type: 'rich_text', rich_text: rt('India') },
    'Operating Regions': { id: 'l', type: 'rich_text', rich_text: [] },
    'Public Contact URL': { id: 'm', type: 'url', url: null },
    'Listing Status': { id: 'n', type: 'status', status: { name: 'Published' } },
    'Public Listing Consent': { id: 'o', type: 'checkbox', checkbox: true },
    'Verification Status': { id: 'p', type: 'select', select: { name: 'Verified' } },
    'Last Verified': { id: 'q', type: 'date', date: { start: '2026-10-01' } },
    // CRM-only fields present on the real page; the mapper must ignore them.
    'Internal Notes': { id: 'r', type: 'rich_text', rich_text: rt('Board is unhappy with CEO') },
    'CRM Tags': { id: 's', type: 'multi_select', multi_select: [{ name: 'High Priority' }] },
  },
};
