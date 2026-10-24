export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Prefer the curated Slug. Otherwise derive one and suffix the stable numeric ID so that
 * two organizations with the same name never collide.
 */
export function resolveSlug(
  explicit: string | null | undefined,
  name: string,
  id: number | null,
): string {
  const curated = explicit ? slugify(explicit) : '';
  if (curated) return curated;
  const base = slugify(name) || 'organization';
  return id === null ? base : `${base}-${id}`;
}
