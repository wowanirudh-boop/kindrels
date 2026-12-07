/**
 * Item data checks beyond the content registry's (REVIEW.md P4, P12). Every effect must be a
 * registered kind allowed on items; each item kind has its own shape.
 */
import type { ItemDef, ItemKind } from '../../../contracts/item';
import { CAPABILITIES } from '../../../contracts/world';
import type { EffectRegistry } from '../../battle/effects/registry';

/** Kinds used up by use (catalysts on evolution, fossils on revival). */
export const CONSUMABLE_ITEM_KINDS: readonly ItemKind[] = ['orb', 'healing', 'catalyst', 'fossil', 'mineral'];

/** The effect kinds a healing item may carry (all usable through the battle item command). */
export const HEALING_EFFECT_KINDS: readonly string[] = ['heal', 'cure', 'revive', 'restoreStamina'];

/** Effect kinds per item kind; `null` means any registered kind with a passive hook (held items). */
const ALLOWED: Readonly<Record<ItemKind, readonly string[] | null>> = {
  orb: ['captureQuality', 'captureSpecialty'],
  healing: HEALING_EFFECT_KINDS,
  held: null,
  catalyst: [],
  manual: ['teachMove'],
  fossil: [],
  mineral: [],
  traversal: [],
  key: ['encounterRateMul'],
};

export function validateItem(item: ItemDef, effects: EffectRegistry): string[] {
  const at = `item ${item.id}`;
  const out: string[] = [];
  if (!item.name) out.push(`${at}: missing name`);
  if (!item.description) out.push(`${at}: missing description`);
  const consumable = CONSUMABLE_ITEM_KINDS.includes(item.kind);
  if (item.consumable !== consumable)
    out.push(`${at}: a ${item.kind} item must ${consumable ? '' : 'not '}be consumable`);
  out.push(...effects.validateAll(item.effects, 'item', at));
  const allowed = ALLOWED[item.kind];
  for (const e of item.effects) {
    if (allowed === null) {
      const def = effects.has(e.kind) ? effects.get(e.kind) : undefined;
      if (def && !def.hooks) out.push(`${at}: ${e.kind} has no passive hook, so a held item cannot use it`);
    } else if (!allowed.includes(e.kind)) out.push(`${at}: a ${item.kind} item cannot carry ${e.kind}`);
  }
  const count = (k: string) => item.effects.filter((e) => e.kind === k).length;
  switch (item.kind) {
    case 'orb':
      if (count('captureQuality') !== 1) out.push(`${at}: an orb needs exactly one captureQuality`);
      if (count('captureSpecialty') > 1) out.push(`${at}: an orb has at most one captureSpecialty`);
      break;
    case 'healing':
    case 'held':
      if (item.effects.length === 0) out.push(`${at}: a ${item.kind} item needs effects`);
      break;
    case 'manual':
      if (count('teachMove') !== 1) out.push(`${at}: a manual teaches exactly one move`);
      break;
    case 'traversal':
      if (item.capability === undefined || !(CAPABILITIES as readonly string[]).includes(item.capability))
        out.push(`${at}: a traversal item needs a capability`);
      break;
    default:
      break;
  }
  if (item.kind !== 'traversal' && item.capability !== undefined)
    out.push(`${at}: only traversal items grant a capability`);
  if (item.kind !== 'fossil' && item.revivesTo !== undefined) out.push(`${at}: only fossils revive`);
  return out;
}

/** Catalog-wide checks: one traversal item per capability at most. */
export function itemCatalogProblems(items: Iterable<ItemDef>): string[] {
  const out: string[] = [];
  const caps = new Map<string, string>();
  for (const i of items) {
    if (i.capability === undefined) continue;
    const prev = caps.get(i.capability);
    if (prev) out.push(`capability ${i.capability} is granted by ${prev} and ${i.id}`);
    caps.set(i.capability, i.id);
  }
  return out;
}
