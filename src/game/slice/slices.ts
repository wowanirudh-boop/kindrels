/**
 * Save slices the playable slice needs that no track has built yet (track I4): `party` and
 * `inventory` (owner: creatures-progression). STAND-IN shapes, version 1, kept small so the
 * owning track can replace them with a migration: the party keeps each Kindrel as the same
 * compact record text the real `storage` slice uses (`writeStoredKindrel`).
 */
import type { ItemId } from '../../contracts/ids';
import type { Inventory } from '../../contracts/item';
import type { Kindrel } from '../../contracts/kindrel';
import type { SaveSlice } from '../../contracts/save';
import { readStoredKindrel, writeStoredKindrel } from '../../engine/progression/kindrel';

/** Kindrels carried at once (§3). */
export const PARTY_MAX = 6;

export interface PartyState {
  /** Compact Kindrel records (JSON text), in party order. */
  kindrels: string[];
}

export const PARTY_SLICE: SaveSlice<PartyState> = {
  key: 'party',
  version: 1,
  init: () => ({ kindrels: [] }),
  migrations: [],
  validate: (x: unknown): x is PartyState => {
    const k = (x as PartyState | null)?.kindrels;
    return Array.isArray(k) && k.length <= PARTY_MAX && k.every((s) => typeof s === 'string');
  },
};

export interface InventoryState {
  items: Inventory;
  /** Items switched on (the Hush Charm). */
  active: ItemId[];
}

export const INVENTORY_SLICE: SaveSlice<InventoryState> = {
  key: 'inventory',
  version: 1,
  init: () => ({ items: {}, active: [] }),
  migrations: [],
  validate: (x: unknown): x is InventoryState => {
    const s = x as InventoryState | null;
    if (!s || typeof s.items !== 'object' || s.items === null || !Array.isArray(s.active)) return false;
    return Object.values(s.items).every((n) => Number.isInteger(n) && (n as number) >= 0);
  },
};

export const encodeParty = (party: readonly Kindrel[]): PartyState => ({
  kindrels: party.map(writeStoredKindrel),
});
export const decodeParty = (s: PartyState): Kindrel[] => s.kindrels.map(readStoredKindrel);
