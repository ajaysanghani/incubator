/**
 * Autosave. Idea answers stay on this device for 7 days; personal details last only until the tab
 * closes, because many applicants use shared computers.
 */
const IDEA_KEY = 'i2ii-idea-draft';
const PERSON_KEY = 'i2ii-person';
const MAX_AGE = 7 * 86_400_000;
export const CONTACT_EVENT = 'i2ii-contact';

type Values = Record<string, unknown>;

function read(storage: () => Storage, key: string): Values {
  try {
    const saved = JSON.parse(storage().getItem(key) ?? 'null');
    if (saved && typeof saved === 'object' && Date.now() - saved.at < MAX_AGE) return saved.values;
  } catch {
    // Storage is blocked or holds something unreadable: carry on without a draft.
  }
  return {};
}
function write(storage: () => Storage, key: string, values: Values | null) {
  try {
    if (values) storage().setItem(key, JSON.stringify({ at: Date.now(), values }));
    else storage().removeItem(key);
  } catch {
    // As above.
  }
}

export const readIdeaDraft = () => read(() => localStorage, IDEA_KEY);
export const writeIdeaDraft = (v: Values | null) => write(() => localStorage, IDEA_KEY, v);
export const readPerson = () => read(() => sessionStorage, PERSON_KEY);
export const writePerson = (v: Values | null) => write(() => sessionStorage, PERSON_KEY, v);
