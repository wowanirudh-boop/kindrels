/**
 * Storage keys of the save slots. The storage port itself (`SaveStorage`) is the contract's
 * (src/contracts/save.ts); `src/platform/storage` provides the backends.
 */
/** Moved to the contracts (track I2); re-exported for existing callers. */
export type { SaveStorage } from '../../contracts/save';

/** The storage key of a slot's current save. */
export function slotKey(slot: number): string {
  if (!Number.isSafeInteger(slot) || slot < 0) throw new RangeError(`save slot must be a whole number >= 0`);
  return `slot:${slot}`;
}

/** The storage key of a slot's previous save. */
export function backupKey(slot: number): string {
  return `${slotKey(slot)}.backup`;
}
