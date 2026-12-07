/** Inventory counts (the `inventory` save slice). Every function returns a new inventory. */
import type { ItemId } from '../../../contracts/ids';
import type { Inventory } from '../../../contracts/item';

export function countOf(inv: Inventory, id: ItemId): number {
  return inv[id] ?? 0;
}

export function hasItem(inv: Inventory, id: ItemId, n = 1): boolean {
  return countOf(inv, id) >= n;
}

/** Adds `n` (≥ 1) of an item. */
export function addItem(inv: Inventory, id: ItemId, n = 1): Inventory {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`bad item count ${n}`);
  return { ...inv, [id]: countOf(inv, id) + n };
}

/** Removes `n` of an item; throws when fewer are held. A count that reaches 0 is deleted. */
export function removeItem(inv: Inventory, id: ItemId, n = 1): Inventory {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`bad item count ${n}`);
  const left = countOf(inv, id) - n;
  if (left < 0) throw new RangeError(`only ${countOf(inv, id)} of ${id} held, ${n} needed`);
  const out = { ...inv };
  if (left > 0) out[id] = left;
  else delete out[id];
  return out;
}
