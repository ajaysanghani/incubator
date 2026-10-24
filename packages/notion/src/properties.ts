import type { NotionPage, NotionProperty } from './client';

type RichText = { plain_text?: string }[];

function prop(page: NotionPage, name: string): NotionProperty | undefined {
  return page.properties[name];
}

export function text(page: NotionPage, name: string): string | null {
  const p = prop(page, name);
  if (!p) return null;
  const parts = (p[p.type] as RichText | undefined) ?? [];
  if (!Array.isArray(parts)) return null;
  const value = parts
    .map((t) => t.plain_text ?? '')
    .join('')
    .trim();
  return value || null;
}

export function url(page: NotionPage, name: string): string | null {
  const p = prop(page, name);
  const v = p?.[p.type];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
}

export function selectName(page: NotionPage, name: string): string | null {
  const p = prop(page, name);
  const v = p?.[p.type] as { name?: string } | null | undefined;
  return v?.name ?? null;
}

export function multiSelectNames(page: NotionPage, name: string): string[] {
  const p = prop(page, name);
  const v = p?.[p.type] as { name?: string }[] | undefined;
  return Array.isArray(v) ? v.map((o) => o.name).filter((n): n is string => Boolean(n)) : [];
}

export function checkbox(page: NotionPage, name: string): boolean {
  return prop(page, name)?.checkbox === true;
}

export function number(page: NotionPage, name: string): number | null {
  const p = prop(page, name);
  if (!p) return null;
  if (p.type === 'unique_id') {
    const n = (p.unique_id as { number?: number } | undefined)?.number;
    return typeof n === 'number' ? n : null;
  }
  return typeof p.number === 'number' ? p.number : null;
}

export function dateStart(page: NotionPage, name: string): string | null {
  const v = prop(page, name)?.date as { start?: string } | null | undefined;
  return v?.start ?? null;
}

export function relation(
  page: NotionPage,
  name: string,
): { ids: string[]; hasMore: boolean; propertyId?: string } {
  const p = prop(page, name);
  const v = p?.relation as { id: string }[] | undefined;
  return {
    ids: Array.isArray(v) ? v.map((r) => r.id) : [],
    hasMore: p?.has_more === true,
    propertyId: p?.id,
  };
}

/**
 * Only externally hosted files are usable publicly: Notion-hosted file URLs expire within
 * an hour, so they must be copied to app storage before they can be shown.
 */
export function externalFileUrl(page: NotionPage, name: string): string | null {
  const files = prop(page, name)?.files as
    { type?: string; external?: { url?: string } }[] | undefined;
  const ext = Array.isArray(files) ? files.find((f) => f.type === 'external') : undefined;
  return ext?.external?.url ?? null;
}
