import type { BROWSER_EVENTS } from '@incubator/core';

/** Counts an event. Sends only its name; the browser is not identified and no cookie is set. */
export function track(name: (typeof BROWSER_EVENTS)[number]) {
  void fetch('/api/i2ii/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name }),
    keepalive: true,
  }).catch(() => {});
}
