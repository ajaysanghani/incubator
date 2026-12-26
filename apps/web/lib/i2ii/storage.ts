import 'server-only';
import type { ProductCode } from '@incubator/core';
import { readConfig } from './config';
import { supabaseAdmin } from './db';
import { placeholderPdf } from './placeholder-pdf';

const ATTACHMENTS = 'i2ii-attachments';
/** Holds every paid PDF. The name dates from when the guide was the only one. */
const PRODUCT_BUCKET = 'i2ii-guide';
const FILES: Record<ProductCode, { object: string; filename: string }> = {
  'pre-incubation-guide': {
    object: 'pre-incubation-guide.pdf',
    filename: 'I2II Pre-Incubation Knowledge and Checklist.pdf',
  },
  'idea-bank-series-a': {
    object: 'idea-bank-series-a.pdf',
    filename: 'Idea Bank Series A - Start Small.pdf',
  },
  'idea-bank-series-b': {
    object: 'idea-bank-series-b.pdf',
    filename: 'Idea Bank Series B - Think Big.pdf',
  },
};
/** Long enough to start a download, too short to be worth sharing. */
const SIGNED_URL_SECONDS = 60;

const shared = globalThis as typeof globalThis & { __i2iiDemoFiles?: Map<string, Uint8Array> };
const demoFiles = () => (shared.__i2iiDemoFiles ??= new Map());

export type Delivery = { url: string } | { bytes: Uint8Array; filename: string };

export async function saveAttachment(
  name: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<string> {
  if (readConfig().demo) {
    demoFiles().set(name, bytes);
    return name;
  }
  const { error } = await supabaseAdmin()
    .storage.from(ATTACHMENTS)
    .upload(name, bytes, { contentType, upsert: true });
  if (error) throw new Error(`attachment upload: ${error.message}`);
  return name;
}

export async function attachmentDelivery(name: string): Promise<Delivery | null> {
  if (readConfig().demo) {
    const bytes = demoFiles().get(name);
    return bytes ? { bytes, filename: name } : null;
  }
  const { data } = await supabaseAdmin()
    .storage.from(ATTACHMENTS)
    .createSignedUrl(name, SIGNED_URL_SECONDS, { download: true });
  return data ? { url: data.signedUrl } : null;
}

/** Null until the product's PDF has been uploaded. Demo mode serves a one-page placeholder. */
export async function productDelivery(code: ProductCode): Promise<Delivery | null> {
  const { object, filename } = FILES[code];
  if (readConfig().demo) return { bytes: placeholderPdf(), filename };
  const { data } = await supabaseAdmin()
    .storage.from(PRODUCT_BUCKET)
    .createSignedUrl(object, SIGNED_URL_SECONDS, { download: filename });
  return data ? { url: data.signedUrl } : null;
}

export async function productIsUploaded(code: ProductCode): Promise<boolean> {
  const config = readConfig();
  if (config.demo) return true;
  if (!config.supabase) return false;
  const { object } = FILES[code];
  try {
    const { data } = await supabaseAdmin()
      .storage.from(PRODUCT_BUCKET)
      .list('', { search: object });
    return Boolean(data?.some((file) => file.name === object));
  } catch {
    return false;
  }
}
