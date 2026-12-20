import 'server-only';
import { readConfig } from './config';
import { supabaseAdmin } from './db';
import { placeholderPdf } from './placeholder-pdf';

const ATTACHMENTS = 'i2ii-attachments';
const GUIDE_BUCKET = 'i2ii-guide';
const GUIDE_OBJECT = 'pre-incubation-guide.pdf';
const GUIDE_FILENAME = 'I2II Pre-Incubation Knowledge and Checklist.pdf';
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

/** Null until the guide PDF has been uploaded. Demo mode serves a one-page placeholder. */
export async function guideDelivery(): Promise<Delivery | null> {
  if (readConfig().demo) return { bytes: placeholderPdf(), filename: GUIDE_FILENAME };
  const { data } = await supabaseAdmin()
    .storage.from(GUIDE_BUCKET)
    .createSignedUrl(GUIDE_OBJECT, SIGNED_URL_SECONDS, { download: GUIDE_FILENAME });
  return data ? { url: data.signedUrl } : null;
}

export async function guideIsUploaded(): Promise<boolean> {
  const config = readConfig();
  if (config.demo) return true;
  if (!config.supabase) return false;
  try {
    const { data } = await supabaseAdmin()
      .storage.from(GUIDE_BUCKET)
      .list('', { search: GUIDE_OBJECT });
    return Boolean(data?.some((file) => file.name === GUIDE_OBJECT));
  } catch {
    return false;
  }
}
