import { describe, expect, it } from 'vitest';
import { STUDIO_COHORTS, VENTURE_TYPES } from '@incubator/core';
import {
  COHORTS,
  COHORT_SLUGS,
  FAQ,
  OLD_COHORT_SLUGS,
  PANEL_SIZE,
  TIMELINE,
  VENTURE_LEVELS,
  cohortSlug,
} from './content';

describe('Bharat SaSarjan content', () => {
  it('lists 20 distinct venture types in 4 levels of 5', () => {
    expect(VENTURE_LEVELS).toHaveLength(4);
    for (const level of VENTURE_LEVELS) expect(level.types).toHaveLength(5);
    const all = VENTURE_LEVELS.flatMap((l) => [...l.types]);
    expect(new Set(all).size).toBe(20);
  });

  it('has one entry per cohort slug, keyed by its own slug', () => {
    for (const slug of COHORT_SLUGS) expect(COHORTS[slug].slug).toBe(slug);
  });

  it('gives every "why now" fact a source link', () => {
    for (const slug of COHORT_SLUGS) {
      for (const fact of COHORTS[slug].why) expect(fact.url).toMatch(/^https:\/\//);
    }
  });

  it('accepts only known cohort slugs', () => {
    expect(cohortSlug.safeParse('xr-gaming').success).toBe(true);
    expect(cohortSlug.safeParse('logistics-tamil-rajan').success).toBe(false);
    expect(cohortSlug.safeParse('../admin').success).toBe(false);
  });

  it('sends every old cohort path to a current one', () => {
    for (const [old, slug] of Object.entries(OLD_COHORT_SLUGS)) {
      expect(cohortSlug.safeParse(old).success).toBe(false);
      expect(COHORT_SLUGS).toContain(slug);
    }
  });

  it('offers every cohort in the forms, in the same order', () => {
    expect(COHORT_SLUGS.map((slug) => COHORTS[slug].name)).toEqual(STUDIO_COHORTS.slice(0, -1));
  });

  it('never ranks panelists, and fits each panel in its seats', () => {
    for (const slug of COHORT_SLUGS) {
      expect(COHORTS[slug].panelists.length).toBeLessThanOrEqual(PANEL_SIZE);
    }
    expect(JSON.stringify([COHORTS, FAQ])).not.toMatch(/lead (expert|accelerator|panelist)/i);
  });

  it('gives every cohort page the same number of facts and challenges, phrased as outcomes', () => {
    for (const slug of COHORT_SLUGS) {
      const c = COHORTS[slug];
      expect(c.why).toHaveLength(3);
      expect(c.challenges).toHaveLength(6);
      for (const q of c.challenges) expect(q).toMatch(/^What can we .+\?$/);
    }
  });

  it('matches the venture types the forms accept', () => {
    expect(VENTURE_LEVELS.flatMap((l) => [...l.types])).toEqual([...VENTURE_TYPES]);
  });

  it('keeps the timeline inside January to June', () => {
    for (const row of TIMELINE) expect(row.start + row.span).toBeLessThanOrEqual(6);
    expect(PANEL_SIZE).toBe(5);
  });
});
