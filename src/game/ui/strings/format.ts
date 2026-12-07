/**
 * Parameterised strings (ui-ux draft §3.8). Every player-facing text is a table entry with
 * named parameters, `'{user} used {move}.'`; plurals are entries with `one` and `other` forms
 * chosen by the `count` parameter. Call sites never concatenate.
 */

export interface PluralEntry {
  readonly one: string;
  readonly other: string;
}
export type StringEntry = string | PluralEntry;
export type StringTable = Readonly<Record<string, StringEntry>>;

/** The names inside `{…}` of a template string type. */
export type ParamNames<S extends string> = S extends `${string}{${infer P}}${infer Rest}`
  ? P | ParamNames<Rest>
  : never;
type EntryText<E> = E extends string ? E : E extends PluralEntry ? E['one'] | E['other'] : never;
type PluralCount<E> = E extends PluralEntry ? 'count' : never;
export type ParamsOfEntry<E> = {
  [P in ParamNames<EntryText<E>> | PluralCount<E>]: P extends 'count' ? number : string | number;
};

/** Numbers group digits from 10,000 ("9999", "12,400"), as the text style asks. */
export const GROUPING_FROM = 10_000;

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n) < GROUPING_FROM) return String(n);
  return new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n);
}

const PLURAL = new Intl.PluralRules('en-GB');
const PLACEHOLDER = /\{([A-Za-z][A-Za-z0-9]*)\}/g;

/** Fills an entry; a missing parameter is left visible as `{name}` so tests catch it. */
export function formatEntry(
  entry: StringEntry,
  params: Readonly<Record<string, string | number>> = {},
): string {
  let text: string;
  if (typeof entry === 'string') text = entry;
  else {
    const count = params.count;
    text = typeof count === 'number' && PLURAL.select(count) === 'one' ? entry.one : entry.other;
  }
  return text.replace(PLACEHOLDER, (whole, name: string) => {
    const v = params[name];
    if (v === undefined) return whole;
    return typeof v === 'number' ? formatNumber(v) : v;
  });
}

/** Every placeholder name used by an entry. */
export function placeholdersOf(entry: StringEntry): string[] {
  const texts = typeof entry === 'string' ? [entry] : [entry.one, entry.other];
  const names = new Set<string>();
  for (const s of texts) for (const m of s.matchAll(PLACEHOLDER)) names.add(m[1] as string);
  return [...names];
}
