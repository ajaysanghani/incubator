import { expect, it } from 'vitest';
import { detectAttachment } from './attachment';
import { toCsv } from './csv';

it('quotes, joins lists and defuses formulas', () => {
  const csv = toCsv(
    [
      {
        a: 'x, "y"',
        b: ['one', 'two'],
        c: '=HYPERLINK("http://evil")',
        d: '+919876543210',
        e: null,
      },
    ],
    ['a', 'b', 'c', 'd', 'e'],
  );
  expect(csv).toBe(
    '\uFEFFa,b,c,d,e\r\n"x, ""y""",one; two,"\'=HYPERLINK(""http://evil"")",\'+919876543210,\r\n',
  );
});

it('judges attachments by content, not name', () => {
  const pdf = new TextEncoder().encode('%PDF-1.7');
  const exe = new Uint8Array([0x4d, 0x5a, 0x90, 0]);
  const zip = new Uint8Array([0x50, 0x4b, 3, 4]);
  expect(detectAttachment('plan.exe', pdf)?.extension).toBe('pdf');
  expect(detectAttachment('plan.pdf', exe)).toBeNull();
  expect(detectAttachment('deck.PPTX', zip)?.extension).toBe('pptx');
  expect(detectAttachment('stuff.zip', zip)).toBeNull();
});
