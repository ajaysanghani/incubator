export const NOTION_API = 'https://api.notion.com/v1';
export const NOTION_VERSION = '2025-09-03';

export class NotionApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string | undefined,
  ) {
    super(message);
    this.name = 'NotionApiError';
  }
}

export interface NotionClientOptions {
  token: string;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  /** Notion allows ~3 requests/second on average per integration. */
  minIntervalMs?: number;
  maxRetries?: number;
}

export interface QueryResponse<T> {
  results: T[];
  has_more: boolean;
  next_cursor: string | null;
}

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

/**
 * Minimal Notion REST client. Every call is serialised through one queue so the whole
 * process stays under the rate limit, and transient failures are retried with backoff
 * (honouring Retry-After on 429).
 */
export class NotionClient {
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly minIntervalMs: number;
  private readonly maxRetries: number;
  private queue: Promise<unknown> = Promise.resolve();
  private lastRequestAt = 0;

  constructor(private readonly options: NotionClientOptions) {
    if (!options.token) throw new Error('NotionClient: token is required');
    this.fetchImpl = options.fetch ?? fetch;
    this.sleep = options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.minIntervalMs = options.minIntervalMs ?? 350;
    this.maxRetries = options.maxRetries ?? 5;
  }

  request<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
    const run = this.queue.then(() => this.send<T>(method, path, body));
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async send<T>(method: string, path: string, body: unknown): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      const wait = this.lastRequestAt + this.minIntervalMs - Date.now();
      if (wait > 0) await this.sleep(wait);
      this.lastRequestAt = Date.now();

      let res: Response;
      try {
        res = await this.fetchImpl(`${NOTION_API}${path}`, {
          method,
          headers: {
            Authorization: `Bearer ${this.options.token}`,
            'Notion-Version': NOTION_VERSION,
            'Content-Type': 'application/json',
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        });
      } catch (err) {
        if (attempt >= this.maxRetries) throw err;
        await this.sleep(backoff(attempt));
        continue;
      }

      if (res.ok) return (await res.json()) as T;

      if (RETRYABLE.has(res.status) && attempt < this.maxRetries) {
        const retryAfter = Number(res.headers.get('retry-after'));
        await this.sleep(
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : backoff(attempt),
        );
        continue;
      }

      const payload = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
      throw new NotionApiError(payload.message ?? `Notion ${res.status}`, res.status, payload.code);
    }
  }

  queryDataSource<T = NotionPage>(dataSourceId: string, body: Record<string, unknown> = {}) {
    return this.request<QueryResponse<T>>('POST', `/data_sources/${dataSourceId}/query`, body);
  }

  async *queryAll<T = NotionPage>(dataSourceId: string, body: Record<string, unknown> = {}) {
    let cursor: string | undefined;
    do {
      const page = await this.queryDataSource<T>(dataSourceId, {
        ...body,
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {}),
      });
      yield* page.results;
      cursor = page.has_more && page.next_cursor ? page.next_cursor : undefined;
    } while (cursor);
  }

  /** Relations with more than 25 items are truncated on the page object; this fetches them all. */
  async relationIds(pageId: string, propertyId: string): Promise<string[]> {
    const ids: string[] = [];
    let cursor: string | undefined;
    do {
      const qs = cursor ? `?start_cursor=${encodeURIComponent(cursor)}` : '';
      const res = await this.request<{
        results: { relation?: { id: string } }[];
        has_more: boolean;
        next_cursor: string | null;
      }>('GET', `/pages/${pageId}/properties/${encodeURIComponent(propertyId)}${qs}`);
      for (const item of res.results) if (item.relation?.id) ids.push(item.relation.id);
      cursor = res.has_more && res.next_cursor ? res.next_cursor : undefined;
    } while (cursor);
    return ids;
  }
}

function backoff(attempt: number): number {
  return Math.min(30_000, 500 * 2 ** attempt) + Math.floor(Math.random() * 250);
}

export interface NotionPage {
  object: 'page';
  id: string;
  last_edited_time: string;
  in_trash?: boolean;
  archived?: boolean;
  properties: Record<string, NotionProperty>;
}

export type NotionProperty = { id: string; type: string } & Record<string, unknown>;
