import { readConfig } from '@/lib/i2ii/config';

/** "write to x@y" when a contact address is set, otherwise a route that always exists. */
export function Contact() {
  const { contactEmail } = readConfig();
  return contactEmail ? (
    <>
      write to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
    </>
  ) : (
    <>reply to any email you have received from us</>
  );
}
