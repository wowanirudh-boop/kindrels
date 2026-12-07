/** `t(id, params)`: the only way player-facing text is made. */
import { EN } from './en';
import { formatEntry, type ParamsOfEntry, type StringTable } from './format';

export { formatEntry, formatNumber, placeholdersOf, type StringTable } from './format';
export { EN };

export type StringId = keyof typeof EN;
export type StringParams<K extends StringId> = ParamsOfEntry<(typeof EN)[K]>;
type Args<K extends StringId> = [keyof StringParams<K>] extends [never] ? [] : [StringParams<K>];

let active: StringTable = EN;

/** Swaps the table (a future locale). Every table must have the same keys as EN. */
export function setStringTable(table: Readonly<Record<StringId, StringTable[string]>>): void {
  active = table;
}

export function t<K extends StringId>(id: K, ...args: Args<K>): string {
  const entry = active[id] ?? EN[id];
  return formatEntry(entry, args[0] as Record<string, string | number> | undefined);
}
