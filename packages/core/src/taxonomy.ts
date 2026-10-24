import { z } from 'zod';

export const TAXONOMY_FACETS = [
  'Sector',
  'Subsector',
  'Startup Category',
  'Expertise',
  'Skill',
  'Interest Area',
  'Impact Area',
] as const;

export const TaxonomyFacet = z.enum(TAXONOMY_FACETS);
export type TaxonomyFacet = z.infer<typeof TaxonomyFacet>;

export const TaxonomyNode = z.object({
  notionPageId: z.string().min(1),
  stableKey: z.string().min(1),
  name: z.string().min(1),
  facet: TaxonomyFacet,
  level: z.number().int().min(1),
  parentKey: z.string().nullable(),
  slug: z.string().min(1),
  sortOrder: z.number().int().nullable(),
  active: z.boolean(),
});
export type TaxonomyNode = z.infer<typeof TaxonomyNode>;
