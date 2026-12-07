/**
 * Helpers for item content (REVIEW.md P4, P12; creatures-progression draft §3.5–3.7;
 * world-regions draft §3.5, §3.7). No prices or shop stock: the economy is an open owner
 * question (M6), so items come from the world, rewards, excavation and crafting.
 */

import type { ItemDef, ItemKind } from '../../src/contracts/item';
import type { EffectSpec } from '../../src/contracts/move';
import type { Raw } from '../_lib';

export const ITEM_PROVENANCE = {
  method: 'hand-written',
  author: 'assistant',
  brief:
    'planning/tracks/T14.md; planning/creatures-progression.md §3.5–3.7; planning/world-regions.md §3.5, §3.7',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
} as const;

/** Kinds that are never used up (§3.7: manuals are reusable key items; traversal items stay). */
const KEPT: readonly ItemKind[] = ['held', 'manual', 'traversal', 'key'];

export function item(
  kind: ItemKind,
  id: string,
  name: string,
  description: string,
  effects: EffectSpec[] = [],
  more: Partial<Pick<Raw<ItemDef>, 'capability' | 'revivesTo'>> = {},
): Raw<ItemDef> {
  return { id, name, kind, description, effects, consumable: !KEPT.includes(kind), ...more };
}
