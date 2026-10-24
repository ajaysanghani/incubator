import { describe, expect, it } from 'vitest';
import { resolveSlug, slugify } from './slug';

describe('slugify', () => {
  it('handles accents, ampersands and punctuation', () => {
    expect(slugify('Café & Co. — Pune!')).toBe('cafe-and-co-pune');
  });
  it('falls back when the name has no slug-able characters', () => {
    expect(resolveSlug(null, '###', 3)).toBe('organization-3');
  });
});
