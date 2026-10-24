import { describe, expect, it, vi } from 'vitest';
import { NotionApiError, NotionClient } from './client';

function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers });
}

function client(fetchImpl: typeof fetch) {
  const sleeps: number[] = [];
  const c = new NotionClient({
    token: 'secret',
    fetch: fetchImpl,
    minIntervalMs: 0,
    sleep: async (ms) => {
      sleeps.push(ms);
    },
  });
  return { c, sleeps };
}

describe('NotionClient', () => {
  it('honours Retry-After on 429, then succeeds', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({ code: 'rate_limited' }, 429, { 'retry-after': '2' }))
      .mockResolvedValueOnce(json({ results: [], has_more: false, next_cursor: null }));
    const { c, sleeps } = client(fetchImpl);
    await c.queryDataSource('ds');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(sleeps).toContain(2000);
  });

  it('does not retry client errors', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(json({ code: 'validation_error', message: 'bad' }, 400));
    const { c } = client(fetchImpl);
    await expect(c.queryDataSource('ds')).rejects.toBeInstanceOf(NotionApiError);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('gives up after maxRetries on persistent 5xx', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockImplementation(async () => json({}, 503));
    const c = new NotionClient({
      token: 't',
      fetch: fetchImpl,
      minIntervalMs: 0,
      maxRetries: 2,
      sleep: async () => {},
    });
    await expect(c.queryDataSource('ds')).rejects.toMatchObject({ status: 503 });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('paginates through every page of results', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        json({ results: [{ id: 1 }, { id: 2 }], has_more: true, next_cursor: 'c2' }),
      )
      .mockResolvedValueOnce(json({ results: [{ id: 3 }], has_more: false, next_cursor: null }));
    const { c } = client(fetchImpl);
    const ids: unknown[] = [];
    for await (const row of c.queryAll<{ id: number }>('ds')) ids.push(row.id);
    expect(ids).toEqual([1, 2, 3]);
    const secondBody = JSON.parse(String(fetchImpl.mock.calls[1]?.[1]?.body));
    expect(secondBody.start_cursor).toBe('c2');
  });

  it('sends auth and version headers', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(json({ results: [], has_more: false, next_cursor: null }));
    const { c } = client(fetchImpl);
    await c.queryDataSource('ds');
    const headers = fetchImpl.mock.calls[0]?.[1]?.headers as Record<string, string>;
    expect(headers.Authorization).toBe('Bearer secret');
    expect(headers['Notion-Version']).toBeTruthy();
  });
});
