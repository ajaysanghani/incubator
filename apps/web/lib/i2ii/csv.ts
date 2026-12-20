/**
 * Cells starting with = + - @ (or tab/CR) can run as formulas when a spreadsheet opens the file,
 * and this data comes from the public, so those cells get a leading apostrophe.
 */
function cell(value: unknown): string {
  const text = Array.isArray(value) ? value.join('; ') : String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** The byte order mark makes Excel read Indian names and ₹ correctly. */
export function toCsv<T extends object>(rows: T[], columns: readonly (keyof T & string)[]): string {
  const lines = rows.map((row) => columns.map((c) => cell(row[c])).join(','));
  return `\uFEFF${[columns.join(','), ...lines].join('\r\n')}\r\n`;
}
