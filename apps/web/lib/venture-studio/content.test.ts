import { describe, expect, it } from 'vitest';
import { COHORTS, COHORT_SLUGS, PANEL_SIZE, TIMELINE, VENTURE_LEVELS, cohortSlug } from './content';

describe('Venture SaSarjan Studio content', () => {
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
    expect(cohortSlug.safeParse('logistics').success).toBe(true);
    expect(cohortSlug.safeParse('../admin').success).toBe(false);
  });

  it('keeps the timeline inside January to June', () => {
    for (const row of TIMELINE) expect(row.start + row.span).toBeLessThanOrEqual(6);
    expect(PANEL_SIZE).toBe(5);
  });
});
