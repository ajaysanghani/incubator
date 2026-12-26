import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FREE_IDEAS, FREE_PDF, LEVELS, VERTICALS, verticalOf } from './content';

describe('Idea Bank content', () => {
  it('gives away ten ideas: one per vertical, five from each series', () => {
    expect(FREE_IDEAS).toHaveLength(10);
    expect(new Set(FREE_IDEAS.map(verticalOf)).size).toBe(10);
    expect(FREE_IDEAS.filter((idea) => idea.number <= 100)).toHaveLength(5);
    expect(FREE_IDEAS.every((idea) => idea.number >= 1 && idea.number <= 200)).toBe(true);
  });
  it('names ten verticals and twenty levels', () => {
    expect(VERTICALS).toHaveLength(10);
    expect(LEVELS).toHaveLength(20);
  });
  it('ships the free PDF', () => {
    expect(existsSync(`public${FREE_PDF}`)).toBe(true);
  });
  it('keeps the paid PDFs out of this public repository', () => {
    expect(existsSync('public/idea-bank-series-a.pdf')).toBe(false);
    expect(existsSync('public/idea-bank-series-b.pdf')).toBe(false);
  });
});
