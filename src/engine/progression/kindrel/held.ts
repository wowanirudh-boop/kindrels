/**
 * A held item in battle (REVIEW.md P4; track T13b): an always-on talent carrying the item's
 * effects, with id `held-<item id>`. `toBattleKindrel` adds it; progression's items module
 * (`withHeldItem`) builds the same talent for callers that start from a battle copy.
 */
import type { ActiveTalent } from '../../../contracts/battle';
import { type ItemId, talentId } from '../../../contracts/ids';
import type { ItemDef } from '../../../contracts/item';

/** The talent id a held item takes in the battle copy. */
export function heldItemTalentId(id: ItemId) {
  return talentId(`held-${id}`);
}

/** The held item's battle talent, or null when the item is unknown or not a held item. */
export function heldItemBattleTalent(
  heldItem: ItemId | undefined,
  items: ReadonlyMap<ItemId, ItemDef> | undefined,
): ActiveTalent | null {
  const def = heldItem === undefined ? undefined : items?.get(heldItem);
  if (def?.kind !== 'held') return null;
  return { id: heldItemTalentId(def.id), effects: structuredClone(def.effects) };
}
