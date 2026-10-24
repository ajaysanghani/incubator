import { z } from 'zod';
import { OrganizationType } from './organization';

export const PAGE_SIZE = 24;

const optionalTrimmed = z
  .string()
  .trim()
  .max(120)
  .optional()
  .transform((v) => (v ? v : undefined));

/** Validates untrusted query-string input for the public directory. */
export const DirectoryQuery = z.object({
  q: optionalTrimmed,
  type: OrganizationType.optional().catch(undefined),
  sector: z
    .string()
    .regex(/^[a-z0-9.-]{1,80}$/)
    .optional()
    .catch(undefined),
  state: optionalTrimmed,
  page: z.coerce.number().int().min(1).max(500).catch(1).default(1),
});
export type DirectoryQuery = z.infer<typeof DirectoryQuery>;

export function parseDirectoryQuery(
  params: Record<string, string | string[] | undefined>,
): DirectoryQuery {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return DirectoryQuery.parse({
    q: first(params.q),
    type: first(params.type),
    sector: first(params.sector),
    state: first(params.state),
    page: first(params.page),
  });
}
