/**
 * Using items outside battle (REVIEW.md P4, P12; creatures-progression draft §3.5, §3.7):
 * healing, holding, manuals, catalysts and fossil revival. Each returns a new Kindrel and
 * inventory and never mutates its inputs. Item use outside battle follows the loadout's rule:
 * refused in battle (battle items go through the item command) and inside a championship
 * endurance stage, which allows no between-battle healing or reconfiguration (§5 v0.10).
 */
import type { ActiveTalent, BattleKindrel } from '../../../contracts/battle';
import type { ContentDb } from '../../../contracts/content';
import type { EvolutionEdge, FormDef } from '../../../contracts/form';
import {
  type AreaId,
  type ClassId,
  type FormId,
  type ItemId,
  type KindrelUid,
  type MoveId,
  type RegionId,
  type TrainerId,
  talentId,
} from '../../../contracts/ids';
import type { Inventory, ItemDef } from '../../../contracts/item';
import type { CaptureRecord, Kindrel } from '../../../contracts/kindrel';
import type { MoveDef } from '../../../contracts/move';
import type { LockReason, Result } from '../../../contracts/ui';
import { canUseMove, createKindrel, formOf, maxHpOf } from '../kindrel/create';
import { LEARN_TIER_FROM_LEVEL } from '../learnsets/tiers';
import { type LibraryContext, learnMove, libraryEntry } from '../library/library';
import { countOf, removeItem } from './inventory';

export type ItemContext = LibraryContext;

const refuse = <T>(code: LockReason['code'], text: string): Result<T, LockReason> => ({
  ok: false,
  error: { code, text },
});

/** The first lock that forbids using items outside battle now, or null. */
export function fieldItemLock(ctx: ItemContext): LockReason | null {
  if (ctx.inBattle) return { code: 'inBattle', text: 'Use battle items from the battle menu.' };
  if (ctx.stageLocked)
    return { code: 'championshipStage', text: 'No healing or changes until this stage is over.' };
  return null;
}

function itemOf(db: Pick<ContentDb, 'items'>, id: ItemId, inv: Inventory): ItemDef | LockReason {
  const def = db.items.get(id);
  if (!def) return { code: 'incompatible', text: `unknown item ${id}` };
  if (countOf(inv, id) < 1) return { code: 'insufficient', text: `no ${def.name} left` };
  return def;
}

const isReason = (x: unknown): x is LockReason =>
  typeof x === 'object' && x !== null && 'code' in x && 'text' in x;

export interface ItemUse {
  kindrel: Kindrel;
  inventory: Inventory;
}

// ---- healing ------------------------------------------------------------------------

/**
 * A healing item outside battle: `revive` brings a fainted Kindrel back, `heal` restores HP to
 * a standing one, `cure` clears its status. Refused when it would change nothing (stamina is a
 * battle resource, so a stamina-only item is refused here). The item is used up.
 */
export function useHealingItem(
  k: Kindrel,
  id: ItemId,
  inventory: Inventory,
  db: Pick<ContentDb, 'forms' | 'items'>,
  ctx: ItemContext,
): Result<ItemUse, LockReason> {
  const lock = fieldItemLock(ctx);
  if (lock) return { ok: false, error: lock };
  const def = itemOf(db, id, inventory);
  if (isReason(def)) return { ok: false, error: def };
  if (def.kind !== 'healing') return refuse('incompatible', `${def.name} is not a healing item`);
  const max = maxHpOf(formOf(db, k.formId), k.level);
  let hp = k.hp;
  let status = k.status;
  const fainted = k.hp <= 0;
  for (const e of def.effects) {
    const amount = (num: unknown, den: unknown) =>
      Math.max(1, Math.floor((max * (num as number)) / (den as number)));
    if (e.kind === 'revive' && fainted && hp <= 0) hp = Math.min(max, amount(e.num, e.den));
    else if (e.kind === 'heal' && !fainted && hp < max) hp = Math.min(max, hp + amount(e.num, e.den));
    else if (e.kind === 'cure' && !fainted) status = null;
  }
  if (hp === k.hp && status === k.status)
    return refuse('incompatible', `${def.name} would have no effect on this Kindrel now`);
  return {
    ok: true,
    value: { kindrel: { ...k, hp, status }, inventory: removeItem(inventory, id) },
  };
}

// ---- held items ---------------------------------------------------------------------

/** Gives a held item; the one already held goes back to the inventory. */
export function giveHeldItem(
  k: Kindrel,
  id: ItemId,
  inventory: Inventory,
  db: Pick<ContentDb, 'items'>,
  ctx: ItemContext,
): Result<ItemUse, LockReason> {
  const lock = fieldItemLock(ctx);
  if (lock) return { ok: false, error: lock };
  const def = itemOf(db, id, inventory);
  if (isReason(def)) return { ok: false, error: def };
  if (def.kind !== 'held') return refuse('incompatible', `${def.name} cannot be held`);
  let inv = removeItem(inventory, id);
  if (k.heldItem !== undefined) inv = { ...inv, [k.heldItem]: countOf(inv, k.heldItem) + 1 };
  return { ok: true, value: { kindrel: { ...k, heldItem: id }, inventory: inv } };
}

/** Takes the held item back into the inventory. */
export function takeHeldItem(
  k: Kindrel,
  inventory: Inventory,
  ctx: ItemContext,
): Result<ItemUse, LockReason> {
  const lock = fieldItemLock(ctx);
  if (lock) return { ok: false, error: lock };
  if (k.heldItem === undefined) return refuse('incompatible', 'nothing is held');
  const { heldItem, ...rest } = k;
  return {
    ok: true,
    value: { kindrel: rest, inventory: { ...inventory, [heldItem]: countOf(inventory, heldItem) + 1 } },
  };
}

/** The talent id a held item takes in the battle copy (`held-<item id>`). */
export function heldTalentId(id: ItemId) {
  return talentId(`held-${id}`);
}

/** A held item as the battle sees it: an always-on talent with the item's effects. */
export function heldItemTalent(def: ItemDef): ActiveTalent {
  return { id: heldTalentId(def.id), effects: structuredClone(def.effects) };
}

/**
 * The battle copy with the held item's effects added as a talent. `toBattleKindrel` (track T8)
 * leaves held items out; the launcher applies this until the contract carries held items.
 */
export function withHeldItem(
  bk: BattleKindrel,
  heldItem: ItemId | undefined,
  items: ReadonlyMap<ItemId, ItemDef>,
): BattleKindrel {
  const def = heldItem === undefined ? undefined : items.get(heldItem);
  if (def?.kind !== 'held') return bk;
  return { ...bk, talents: [...bk.talents, heldItemTalent(def)] };
}

// ---- manuals ------------------------------------------------------------------------

/** The move a manual teaches, or null. */
export function manualMove(def: ItemDef | undefined): MoveId | null {
  if (def?.kind !== 'manual') return null;
  const t = def.effects.find((e) => e.kind === 'teachMove');
  return typeof t?.moveId === 'string' ? (t.moveId as MoveId) : null;
}

/** The first level of a learn tier: a taught move needs it (§3.7). */
export function teachLevel(move: Pick<MoveDef, 'learnTier'>): number {
  return LEARN_TIER_FROM_LEVEL[move.learnTier - 1] ?? Number.POSITIVE_INFINITY;
}

/** Why this form at this level cannot be taught the move, or null when it can. */
export function teachProblem(form: FormDef, level: number, move: MoveDef): LockReason | null {
  if (!move.tags.some((t) => form.teachable.includes(t)))
    return { code: 'incompatible', text: `${form.name} cannot be taught ${move.name}` };
  if (!canUseMove(form, move))
    return { code: 'incompatible', text: `${form.name} lacks the anatomy for ${move.name}` };
  const need = teachLevel(move);
  if (level < need) return { code: 'insufficient', text: `${move.name} needs level ${need}` };
  return null;
}

/** Teaches a manual's move through the library. The manual is a key item and stays. */
export function teachFromManual(
  k: Kindrel,
  id: ItemId,
  inventory: Inventory,
  db: Pick<ContentDb, 'forms' | 'items' | 'moves'>,
  ctx: ItemContext,
): Result<Kindrel, LockReason> {
  if (ctx.inBattle) return refuse('inBattle', 'Moves cannot be learned during a battle.');
  const def = itemOf(db, id, inventory);
  if (isReason(def)) return { ok: false, error: def };
  const moveId = manualMove(def);
  const move = moveId === null ? undefined : db.moves.get(moveId);
  if (!move) return refuse('incompatible', `${def.name} is not a manual`);
  if (libraryEntry(k, move.id)) return refuse('incompatible', `${move.name} is already known`);
  const problem = teachProblem(formOf(db, k.formId), k.level, move);
  if (problem) return { ok: false, error: problem };
  return learnMove(k, move.id, ctx);
}

// ---- catalysts ----------------------------------------------------------------------

/** The evolution edges of the Kindrel's form that use this catalyst (evolve them with `evolve`). */
export function catalystEdges(
  k: Pick<Kindrel, 'formId'>,
  id: ItemId,
  db: Pick<ContentDb, 'forms'>,
): EvolutionEdge[] {
  return formOf(db, k.formId).evolutions.filter((e) =>
    e.conditions.some((c) => c.kind === 'catalyst' && c.itemId === id),
  );
}

/** Every (from, to) pair a catalyst opens in the catalog, for the item's description screen. */
export function catalystUses(id: ItemId, db: Pick<ContentDb, 'forms'>): { from: FormId; to: FormId }[] {
  const out: { from: FormId; to: FormId }[] = [];
  for (const f of db.forms.values())
    for (const e of f.evolutions)
      if (e.conditions.some((c) => c.kind === 'catalyst' && c.itemId === id))
        out.push({ from: f.id, to: e.to });
  return out;
}

// ---- fossils ------------------------------------------------------------------------

/** A revived fossil starts at this level (P12). */
export const FOSSIL_REVIVAL_LEVEL = 1;

/** Who revives the fossil and where, for the capture record. */
export interface RevivalBy {
  uid: KindrelUid;
  regionId: RegionId;
  areaId?: AreaId;
  gameDay: number;
  /** Wall-clock milliseconds, passed in by the game layer. */
  realTime: number;
  originalTrainer: TrainerId;
  classId?: ClassId;
}

/**
 * Revives a fossil into a level-1 Kindrel of its form with an excavation capture record
 * (its region is the reviving region, which decides hall eligibility). The fossil is used up.
 */
export function reviveFossil(
  id: ItemId,
  inventory: Inventory,
  db: Pick<ContentDb, 'forms' | 'items'>,
  by: RevivalBy,
  ctx: ItemContext,
): Result<ItemUse, LockReason> {
  if (ctx.inBattle) return refuse('inBattle', 'Fossils are revived at a lab, not in battle.');
  const def = itemOf(db, id, inventory);
  if (isReason(def)) return { ok: false, error: def };
  if (def.kind !== 'fossil') return refuse('incompatible', `${def.name} is not a fossil`);
  if (def.revivesTo === undefined || !db.forms.has(def.revivesTo))
    return refuse('incompatible', `${def.name} cannot be revived yet`);
  const capture: CaptureRecord = {
    method: 'excavation',
    regionId: by.regionId,
    gameDay: by.gameDay,
    realTime: by.realTime,
    level: FOSSIL_REVIVAL_LEVEL,
    formId: def.revivesTo,
    originalTrainer: by.originalTrainer,
  };
  if (by.areaId !== undefined) capture.areaId = by.areaId;
  if (by.classId !== undefined) capture.classId = by.classId;
  const kindrel = createKindrel(
    { uid: by.uid, formId: def.revivesTo, level: FOSSIL_REVIVAL_LEVEL, capture },
    db,
  );
  return { ok: true, value: { kindrel, inventory: removeItem(inventory, id) } };
}
