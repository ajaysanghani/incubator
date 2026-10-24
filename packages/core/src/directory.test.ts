import { describe, expect, it } from 'vitest';
import { parseDirectoryQuery } from './directory';

describe('parseDirectoryQuery', () => {
  it('accepts valid filters', () => {
    expect(
      parseDirectoryQuery({
        q: ' climate ',
        type: 'Incubator',
        sector: 'sector.climate',
        page: '2',
      }),
    ).toEqual({
      q: 'climate',
      type: 'Incubator',
      sector: 'sector.climate',
      state: undefined,
      page: 2,
    });
  });

  it('neutralises hostile or malformed input', () => {
    const parsed = parseDirectoryQuery({
      type: 'Robber Baron',
      sector: "x'; drop table--",
      page: '-4',
    });
    expect(parsed.type).toBeUndefined();
    expect(parsed.sector).toBeUndefined();
    expect(parsed.page).toBe(1);
  });

  it('takes the first value of repeated params', () => {
    expect(parseDirectoryQuery({ q: ['a', 'b'] }).q).toBe('a');
  });
});
