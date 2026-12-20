import 'server-only';
import { siteUrl } from '@/lib/seo';
import { signToken } from './tokens';

const LINK_MS = 30 * 86_400_000;

export function guardianUrl(submissionId: string): string {
  const token = signToken({ use: 'guardian', sub: submissionId, exp: Date.now() + LINK_MS });
  return `${siteUrl()}/i2ii/guardian/${token}`;
}
