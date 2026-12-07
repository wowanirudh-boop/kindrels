/**
 * Items and the inventory (REVIEW.md P4, P12; owner: creatures-progression). Effects use
 * the shared `EffectSpec`. Money and shops wait for an economy design (§19: no grindable
 * currencies).
 */

import type { FormId, ItemId } from './ids';
import type { EffectSpec } from './move';
import type { Capability } from './world';

export const ITEM_KINDS = [
  'orb',
  'healing',
  'held',
  'catalyst',
  'manual',
  'fossil',
  'mineral',
  'traversal',
  'key',
] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

export interface ItemDef {
  id: ItemId;
  name: string;
  kind: ItemKind;
  description: string;
  effects: EffectSpec[];
  /** Key and traversal items are never consumed. */
  consumable: boolean;
  /** For traversal items: the capability granted. */
  capability?: Capability;
  /** For fossils: the form revived. */
  revivesTo?: FormId;
}

/** The `inventory` save slice: item counts. */
export type Inventory = Partial<Record<ItemId, number>>;
