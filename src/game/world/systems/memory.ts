/**
 * In-memory stand-ins for state other tracks own, used by the fixture scene and the tests:
 * a slice handle and an inventory. The real game passes save-backed handles and the
 * `inventory` slice (creatures-progression).
 */
import type { ItemId } from '../../../contracts/ids';
import type { SliceHandle } from '../../../contracts/save';
import type { WorldInventory } from './WorldSystems';

export function memoryHandle<T>(initial: T): SliceHandle<T> & { value: T } {
  const h = {
    value: initial,
    get: () => h.value,
    set: (v: T) => {
      h.value = v;
    },
  };
  return h;
}

export function memoryInventory(
  start: Iterable<string> = [],
): WorldInventory & { items: Map<ItemId, number> } {
  const items = new Map<ItemId, number>();
  for (const id of start) items.set(id as ItemId, (items.get(id as ItemId) ?? 0) + 1);
  const active = new Set<ItemId>();
  return {
    items,
    count: (id) => items.get(id) ?? 0,
    add: (id, n) => void items.set(id, (items.get(id) ?? 0) + n),
    remove: (id, n) => {
      const have = items.get(id) ?? 0;
      if (have < n) return false;
      items.set(id, have - n);
      return true;
    },
    active: () => active,
  };
}
