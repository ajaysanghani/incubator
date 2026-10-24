import { z } from 'zod';

export const LISTING_STATUSES = [
  'New',
  'Needs Clarification',
  'Reviewing',
  'Approved',
  'Published',
  'Rejected',
] as const;

export const ListingStatus = z.enum(LISTING_STATUSES);
export type ListingStatus = z.infer<typeof ListingStatus>;

/**
 * A record may appear on the public site only when a reviewer has published it
 * AND the listed party consented. Neither alone is enough.
 */
export function isPubliclyListable(input: {
  listingStatus: ListingStatus | null;
  consentToPublish: boolean;
  inTrash?: boolean;
}): boolean {
  return input.listingStatus === 'Published' && input.consentToPublish && !input.inTrash;
}
