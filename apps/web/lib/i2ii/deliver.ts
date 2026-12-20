import type { Delivery } from './storage';

/** Sends the visitor to a 60-second signed URL, or streams the file itself in demo mode. */
export function deliver(file: Delivery): Response {
  const headers = { 'cache-control': 'private, no-store', 'referrer-policy': 'no-referrer' };
  if ('url' in file) {
    return new Response(null, { status: 303, headers: { ...headers, location: file.url } });
  }
  return new Response(file.bytes.slice().buffer, {
    headers: {
      ...headers,
      'content-type': 'application/octet-stream',
      'content-disposition': `attachment; filename="${file.filename}"`,
    },
  });
}
