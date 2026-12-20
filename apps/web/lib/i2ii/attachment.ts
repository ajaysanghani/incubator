export const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024; // Vercel rejects bodies over 4.5 MB
export const ATTACHMENT_ACCEPT = '.pdf,.pptx,.docx,.png,.jpg,.jpeg';

const OFFICE = 'application/vnd.openxmlformats-officedocument';
const startsWith = (bytes: Uint8Array, signature: number[]) =>
  signature.every((byte, i) => bytes[i] === byte);

/** Decides the type from the file's first bytes, not from what the browser claims. */
export function detectAttachment(
  filename: string,
  bytes: Uint8Array,
): { extension: string; contentType: string } | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]))
    return { extension: 'pdf', contentType: 'application/pdf' };
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]))
    return { extension: 'png', contentType: 'image/png' };
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { extension: 'jpg', contentType: 'image/jpeg' };
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    if (/\.pptx$/i.test(filename))
      return { extension: 'pptx', contentType: `${OFFICE}.presentationml.presentation` };
    if (/\.docx$/i.test(filename))
      return { extension: 'docx', contentType: `${OFFICE}.wordprocessingml.document` };
  }
  return null;
}
