/**
 * Traversal capabilities and their items (world-regions draft §3.5; no riding, design document
 * §26). The step rule (`engine/world/format/step.ts`) gates the tiles; this module says which
 * capabilities the player holds, from the travel items they own, and which tiles each opens.
 */
import { TILE_FLAGS } from '../../../contracts/area';
import type { ItemId } from '../../../contracts/ids';
import { CAPABILITIES, type Capability } from '../../../contracts/world';

/** The working names of the travel items (item ids are the items track's until it lands). */
export const DEFAULT_TRAVEL_ITEMS: Readonly<Record<Capability, ItemId>> = Object.freeze({
  water: 'reed-skiff' as ItemId,
  climb: 'grapple-line' as ItemId,
  light: 'glow-lantern' as ItemId,
  sand: 'dune-treads' as ItemId,
  dive: 'tide-lung' as ItemId,
  dig: 'survey-pick' as ItemId,
  skate: 'trail-skates' as ItemId,
});

/**
 * The tile flags each capability opens. `sand` removes the deep-sand slowdown, `dig` lets the
 * player dig at DIG spots (walking over them needs nothing), and `skate` opens no tile: it
 * only makes ground movement faster.
 */
export const CAPABILITY_TILES: Readonly<Record<Capability, number>> = Object.freeze({
  water: TILE_FLAGS.WATER,
  climb: TILE_FLAGS.CLIMB,
  light: TILE_FLAGS.DARK,
  sand: TILE_FLAGS.DEEP_SAND,
  dive: TILE_FLAGS.DIVE,
  dig: TILE_FLAGS.DIG,
  skate: 0,
});

export interface TravelItemRef {
  capability: Capability;
  itemId: ItemId;
}

/** Every capability whose item the player owns. `items` defaults to the working names. */
export function capabilitiesFrom(
  owns: (id: ItemId) => boolean,
  items: readonly TravelItemRef[] = CAPABILITIES.map((c) => ({
    capability: c,
    itemId: DEFAULT_TRAVEL_ITEMS[c],
  })),
): Set<Capability> {
  const caps = new Set<Capability>();
  for (const i of items) if (owns(i.itemId)) caps.add(i.capability);
  return caps;
}

/** The capability a travel item grants, if it is one. */
export function capabilityOfItem(
  itemId: string,
  items: readonly TravelItemRef[] = CAPABILITIES.map((c) => ({
    capability: c,
    itemId: DEFAULT_TRAVEL_ITEMS[c],
  })),
): Capability | null {
  return items.find((i) => i.itemId === itemId)?.capability ?? null;
}
