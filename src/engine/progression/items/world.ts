/**
 * Items in the world (world-regions draft §3.4, §3.5, §3.7): traversal capabilities, the Hush
 * Charm's encounter modifier, excavation tables and Artificer crafting.
 */
import type { ClassId, ItemId } from '../../../contracts/ids';
import type { Inventory, ItemDef, ItemKind } from '../../../contracts/item';
import type { LockReason, Result } from '../../../contracts/ui';
import type { Capability } from '../../../contracts/world';
import { addItem, countOf, removeItem } from './inventory';

/** Every capability whose traversal item the inventory holds. */
export function capabilitiesOf(inv: Inventory, items: ReadonlyMap<ItemId, ItemDef>): Set<Capability> {
  const out = new Set<Capability>();
  for (const [id, def] of items)
    if (def.kind === 'traversal' && def.capability !== undefined && countOf(inv, id) > 0)
      out.add(def.capability);
  return out;
}

/** The traversal item that grants a capability, if the catalog has one. */
export function travelItemFor(cap: Capability, items: ReadonlyMap<ItemId, ItemDef>): ItemId | null {
  for (const [id, def] of items) if (def.kind === 'traversal' && def.capability === cap) return id;
  return null;
}

/**
 * The encounter-rate modifier of the items switched on (the world's `itemMod`): the product of
 * their `encounterRateMul`. The Hush Charm makes it 0.
 */
export function encounterItemMul(active: Iterable<ItemId>, items: ReadonlyMap<ItemId, ItemDef>): number {
  let mul = 1;
  for (const id of active)
    for (const e of items.get(id)?.effects ?? []) if (e.kind === 'encounterRateMul') mul *= e.mul as number;
  return mul;
}

// ---- excavation ---------------------------------------------------------------------

/** One excavation table entry, in the world track's `DigTable` shape (track T16). */
export interface ExcavationEntryLike {
  readonly kind: string;
  readonly weight: number;
  readonly itemIds?: readonly string[];
}

/** The item kind each dig result kind must name. */
export const DIG_ITEM_KINDS: Readonly<Record<string, ItemKind | null>> = Object.freeze({
  mineral: 'mineral',
  catalyst: 'catalyst',
  fossil: 'fossil',
  astra: 'catalyst',
  encounter: null,
});

/** Problems with a table: known kinds, positive weights, items that exist and are of the right kind. */
export function excavationTableProblems(
  table: readonly ExcavationEntryLike[],
  items: ReadonlyMap<ItemId, ItemDef>,
): string[] {
  const out: string[] = [];
  if (table.reduce((s, e) => s + e.weight, 0) <= 0) out.push('the table has no positive weight');
  const kinds = new Set<string>();
  for (const e of table) {
    if (!(e.kind in DIG_ITEM_KINDS)) {
      out.push(`unknown dig kind ${e.kind}`);
      continue;
    }
    if (kinds.has(e.kind)) out.push(`dig kind ${e.kind} appears twice`);
    kinds.add(e.kind);
    if (!Number.isInteger(e.weight) || e.weight < 0) out.push(`${e.kind}: weight must be a whole number ≥ 0`);
    const want = DIG_ITEM_KINDS[e.kind];
    const ids = e.itemIds ?? [];
    if (want === null && ids.length > 0) out.push(`${e.kind}: names items`);
    if (want !== null && ids.length === 0) out.push(`${e.kind}: names no items`);
    for (const id of ids) {
      const def = items.get(id as ItemId);
      if (!def) out.push(`${e.kind}: unknown item ${id}`);
      else if (def.kind !== want) out.push(`${e.kind}: ${id} is a ${def.kind}, not a ${want}`);
    }
  }
  return out;
}

/** Expected finds of each kind per dig cycle of `spots` digs. */
export function expectedFinds(table: readonly ExcavationEntryLike[], spots: number): Record<string, number> {
  const total = table.reduce((s, e) => s + e.weight, 0);
  const out: Record<string, number> = {};
  for (const e of table) out[e.kind] = total > 0 ? (spots * e.weight) / total : 0;
  return out;
}

/** Adds a dig result's item to the inventory (a result without an item changes nothing). */
export function collectDig(inv: Inventory, result: { itemId?: ItemId }): Inventory {
  return result.itemId === undefined ? inv : addItem(inv, result.itemId);
}

// ---- crafting -----------------------------------------------------------------------

/** A recipe (content `content/items/recipes.ts`). */
export interface CraftRecipe {
  readonly id: string;
  readonly inputs: Readonly<Record<string, number>>;
  readonly output: { readonly itemId: string; readonly count: number };
}

/**
 * Crafts once: the inputs are used up and the output added. Only the crafting class (the
 * Artificer), as primary or secondary class, may craft; refused in battle.
 */
export function craft(
  recipe: CraftRecipe,
  inventory: Inventory,
  classes: readonly ClassId[],
  craftingClass: string,
  inBattle = false,
): Result<Inventory, LockReason> {
  if (inBattle) return { ok: false, error: { code: 'inBattle', text: 'Nothing can be crafted in battle.' } };
  if (!classes.some((c) => c === craftingClass))
    return { ok: false, error: { code: 'incompatible', text: 'Only an Artificer can craft.' } };
  let inv = inventory;
  for (const [id, n] of Object.entries(recipe.inputs)) {
    if (countOf(inv, id as ItemId) < n)
      return { ok: false, error: { code: 'insufficient', text: `needs ${n} ${id}` } };
    inv = removeItem(inv, id as ItemId, n);
  }
  return { ok: true, value: addItem(inv, recipe.output.itemId as ItemId, recipe.output.count) };
}
