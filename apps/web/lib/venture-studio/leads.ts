import 'server-only';
import {
  studioSubmissionMessage,
  studioSubmissionType,
  type StudioSubmission,
} from '@incubator/core';

/**
 * Saves Venture SaSarjan Studio form answers as rows in the shared Notion database
 * "10xGrowth Website Submissions", the same way itvidya.com and 10xgrowth.com do.
 *
 * Uses its own integration (NOTION_LEADS_TOKEN), because NOTION_TOKEN is read-only and
 * shared only with the Incubator.in directory.
 */

/** Where `pnpm test:e2e` runs its stand-in for Notion. Used in demo mode only. */
const DEMO_SERVICES = 'http://127.0.0.1:3101/notion';
const NOTION_API = 'https://api.notion.com/v1';
const WEBSITE = 'incubator.in';
/** Notion allows at most 2000 characters per rich text item. */
const CHUNK = 2000;

function leadsConfig() {
  const env = process.env;
  if (env.DEMO_DATA === '1' && env.VERCEL_ENV !== 'production') {
    return { api: DEMO_SERVICES, token: 'demo', databaseId: 'demo-database' };
  }
  const token = env.NOTION_LEADS_TOKEN?.trim();
  const databaseId = env.NOTION_LEADS_DATABASE_ID?.trim();
  return token && databaseId ? { api: NOTION_API, token, databaseId } : null;
}

export function leadsOpen(): boolean {
  return leadsConfig() !== null;
}

function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + CHUNK, text.length);
    // Never cut an emoji or other surrogate pair in half.
    if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1] ?? '')) end -= 1;
    chunks.push(text.slice(start, end));
    start = end;
  }
  return chunks;
}

/** True only if Notion accepted the row. */
export async function saveStudioLead(submission: StudioSubmission): Promise<boolean> {
  const config = leadsConfig();
  if (!config) {
    console.error('[venture-studio] NOTION_LEADS_TOKEN or NOTION_LEADS_DATABASE_ID is not set.');
    return false;
  }
  const message = studioSubmissionMessage(submission);
  try {
    const res = await fetch(`${config.api}/pages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        parent: { database_id: config.databaseId },
        properties: {
          Name: { title: [{ text: { content: submission.name } }] },
          Email: { email: submission.email },
          ...(submission.phone ? { Phone: { phone_number: submission.phone } } : {}),
          Type: { select: { name: studioSubmissionType(submission) } },
          Website: { select: { name: WEBSITE } },
          Message: { rich_text: chunkText(message).map((content) => ({ text: { content } })) },
        },
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) return true;
    console.error(`[venture-studio] Notion returned ${res.status}: ${await res.text()}`);
  } catch (error) {
    console.error(
      '[venture-studio] could not reach Notion:',
      error instanceof Error ? error.message : 'unknown error',
    );
  }
  return false;
}
