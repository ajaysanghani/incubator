import type { SectorOption } from './types';

/** A sector filter also matches organizations tagged only with one of its subsectors. */
export function expandSectorKey(key: string, sectors: SectorOption[]): string[] {
  return [key, ...sectors.filter((s) => s.parentKey === key).map((s) => s.key)];
}

export function sectorNames(keys: string[], sectors: SectorOption[]): string[] {
  const byKey = new Map(sectors.map((s) => [s.key, s.name]));
  return keys.map((k) => byKey.get(k)).filter((n): n is string => Boolean(n));
}
