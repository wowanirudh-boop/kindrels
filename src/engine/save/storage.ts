/**
 * What the save system needs from storage. `src/platform/storage` provides the browser
 * (IndexedDB) and in-memory backends; the game layer passes one in. The engine never
 * imports the platform, so the shape is declared here and matched structurally there.
 */
export interface SaveStorage {
  /** The stored text, or null when the key is absent. */
  get(key: string): Promise<string | null>;
  /**
   * One atomic step: the current value of `key`, if any, moves to `backupKey`, then `key`
   * becomes `value`. A crash part-way leaves either the old pair or the new pair.
   */
  rotate(key: string, backupKey: string, value: string): Promise<void>;
  /** Removes a key; absent keys are ignored. */
  delete(key: string): Promise<void>;
}

/** The storage key of a slot's current save. */
export function slotKey(slot: number): string {
  if (!Number.isSafeInteger(slot) || slot < 0) throw new RangeError(`save slot must be a whole number >= 0`);
  return `slot:${slot}`;
}

/** The storage key of a slot's previous save. */
export function backupKey(slot: number): string {
  return `${slotKey(slot)}.backup`;
}
