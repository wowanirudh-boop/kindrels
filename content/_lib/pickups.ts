/**
 * Item pickups (track NPC-CORE): items lying in the world, placed in an area file's `objects`.
 * Each is taken once (the game sets `item-<area>-<id>-taken`), then never comes back.
 *
 *   objects: [
 *     pickup(12, 7, 'mending-salve'),                    // a visible item: walk onto it or inspect it
 *     pickup(30, 4, 'field-orb', { qty: 3 }),            // three at once
 *     pickup(5, 18, 'keen-orb', { hidden: true }),        // hidden: inspect the tile to find a sparkle
 *   ]
 *
 * A hidden item is not drawn and is not picked up by walking over it; the player finds it by
 * facing its tile and pressing confirm. Place hidden items where a player would look: a dead end,
 * the foot of a statue, the end of a pier.
 */
import type { AreaObjectSource } from '../../src/contracts/area';

export type PickupSource = Extract<AreaObjectSource, { kind: 'item' }>;

export interface PickupOptions {
  /** The object id; default `<itemId>-<x>-<y>` (unique per tile). */
  id?: string;
  /** How many (default 1). */
  qty?: number;
  /** Not drawn; found by inspecting the tile. */
  hidden?: boolean;
  /** Only there while this flag expression holds (a side quest's find). */
  when?: string;
}

/** An item in the world at (x, y). */
export function pickup(x: number, y: number, itemId: string, o: PickupOptions = {}): PickupSource {
  if (o.qty !== undefined && (!Number.isSafeInteger(o.qty) || o.qty < 1))
    throw new Error(`pickup ${itemId}: qty must be a whole number ≥ 1`);
  return {
    kind: 'item',
    id: o.id ?? `${itemId}-${x}-${y}`,
    x,
    y,
    itemId,
    ...(o.qty !== undefined && o.qty !== 1 ? { qty: o.qty } : {}),
    ...(o.hidden ? { hidden: true } : {}),
    ...(o.when !== undefined ? { when: o.when } : {}),
  };
}

/** The flag set once the pickup `objectId` of `areaId` is taken (as the game's `pickupFlag`). */
export const pickupTaken = (areaId: string, objectId: string): string => `item-${areaId}-${objectId}-taken`;
