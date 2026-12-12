/**
 * Creating persistent Kindrels and deriving their battle copy (REVIEW.md C4;
 * creatures-progression draft §3.7–3.11).
 */

import type { ActiveTalent, BattleKindrel } from '../../../contracts/battle';
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { FormId, ItemId, KindrelUid, MoveId, TalentId } from '../../../contracts/ids';
import type { CaptureRecord, Kindrel, SeedNpcExpertise } from '../../../contracts/kindrel';
import type { EquippedMove, MoveDef, PlayerCombo } from '../../../contracts/move';
import type { TalentNodeDef } from '../../../contracts/talent';
import { STAMINA_POOL } from '../../battle/core/constants';
import { abilityOf } from '../ability';
import { expertiseFractions, seedExpertisePoints } from '../expertise/expertise';
import { emptyHistory } from '../history/history';
import { canUse, equippedMoves } from '../library/library';
import { LOADOUT_SLOTS } from '../library/loadout';
import { statsAt } from '../stats/stats';
import { heldItemBattleTalent } from './held';

/** Equipped slots (owner answer M1a: 4 + 2): one definition, `LOADOUT_SLOTS`. */
export const LOADOUT_MOVE_SLOTS = LOADOUT_SLOTS.moves;
export const LOADOUT_COMBO_SLOTS = LOADOUT_SLOTS.combos;

export function formOf(db: Pick<ContentDb, 'forms'>, id: FormId): FormDef {
  const form = db.forms.get(id);
  if (!form) throw new Error(`unknown form "${id}"`);
  return form;
}

/** Max HP of a Kindrel at its form and level. */
export function maxHpOf(form: FormDef, level: number): number {
  return statsAt(form.base, level).hp;
}

/** The distinct learnset moves of a form at or below a level, in learn order. */
export function learnsetUpTo(form: FormDef, level: number, above = 0): MoveId[] {
  const out: MoveId[] = [];
  const sorted = [...form.learnset].sort((a, b) => a.level - b.level);
  for (const e of sorted)
    if (e.level > above && e.level <= level && !out.includes(e.moveId)) out.push(e.moveId);
  return out;
}

/** True when a form's anatomy allows a move (C21; empty `requires` = any). */
export function canUseMove(
  form: Pick<FormDef, 'anatomy'> & Partial<Pick<FormDef, 'types' | 'familyId'>>,
  move: Pick<MoveDef, 'requires'> & Partial<Pick<MoveDef, 'type'>>,
): boolean {
  return canUse(form, move);
}

/** Every talent node a form offers: its three archetype paths plus its family nodes. */
export function formTalentNodes(
  db: Pick<ContentDb, 'archetypes'>,
  form: FormDef,
): Map<TalentId, TalentNodeDef> {
  const out = new Map<TalentId, TalentNodeDef>();
  for (const a of form.talentPaths) for (const n of db.archetypes.get(a)?.nodes ?? []) out.set(n.id, n);
  for (const n of form.talentExtras) out.set(n.id, n);
  return out;
}

export interface NewKindrel {
  uid: KindrelUid;
  formId: FormId;
  level: number;
  capture: CaptureRecord;
  nickname?: string;
  heldItem?: ItemId;
}

/**
 * A new Kindrel at full HP with no EP, no expertise (v0.19, v0.22) and no talents owned. It
 * knows its form's learnset up to its level; the latest ones fill the move slots.
 */
export function createKindrel(input: NewKindrel, db: Pick<ContentDb, 'forms'>): Kindrel {
  const form = formOf(db, input.formId);
  if (!Number.isInteger(input.level) || input.level < 1) throw new RangeError(`bad level ${input.level}`);
  const known = learnsetUpTo(form, input.level);
  const equipped: (MoveId | null)[] = known.slice(-LOADOUT_MOVE_SLOTS);
  while (equipped.length < LOADOUT_MOVE_SLOTS) equipped.push(null);
  const k: Kindrel = {
    uid: input.uid,
    formId: input.formId,
    level: input.level,
    xpInLevel: 0,
    ep: 0,
    hp: maxHpOf(form, input.level),
    status: null,
    expertise: {},
    talents: [],
    library: known.map((moveId) => ({ moveId, masteryPts: 0 })),
    ready: [],
    combos: [],
    loadout: { moves: equipped, combos: Array.from({ length: LOADOUT_COMBO_SLOTS }, () => null) },
    capture: { ...input.capture },
    history: emptyHistory(),
  };
  if (input.nickname !== undefined) k.nickname = input.nickname;
  if (input.heldItem !== undefined) k.heldItem = input.heldItem;
  return k;
}

/**
 * The battle copy (contract `ToBattleKindrel`): raw stats at the level, expertise as
 * fractions, the usable equipped moves as `equippedMoves` gives them (mastery and variant), the equipped combos
 * whose two moves are usable, and the owned talents as active talents, plus the held item's
 * effects as one more talent (`held-<item id>`). Moves this form
 * cannot use stay in the library but are left out here (v0.27).
 */
export function toBattleKindrel(k: Kindrel, db: ContentDb): BattleKindrel {
  const form = formOf(db, k.formId);
  const stats = statsAt(form.base, k.level);
  const usable = (id: MoveId) => {
    const def = db.moves.get(id);
    return def !== undefined && canUseMove(form, def);
  };
  // The library's view of the loadout (mastery track and variant applied, T9), once per move.
  const moves: EquippedMove[] = [];
  for (const em of equippedMoves(k, db)) if (!moves.some((m) => m.moveId === em.moveId)) moves.push(em);
  const combos: PlayerCombo[] = [];
  for (const id of k.loadout.combos) {
    const c = id === null ? undefined : k.combos.find((x) => x.comboId === id);
    if (c?.components.every(usable)) combos.push(structuredClone(c));
  }
  const nodes = formTalentNodes(db, form);
  const talents: ActiveTalent[] = [];
  for (const id of k.talents) {
    const node = nodes.get(id);
    if (node) talents.push({ id, effects: structuredClone(node.effects) });
  }
  // The held item acts as one more always-on talent (track T13b).
  const held = heldItemBattleTalent(k.heldItem, db.items);
  if (held) talents.push(held);
  return {
    uid: k.uid,
    formId: k.formId,
    level: k.level,
    types: [...form.types],
    ability: abilityOf(form),
    stats,
    hp: Math.max(0, Math.min(stats.hp, k.hp)),
    status: k.status,
    stamina: STAMINA_POOL,
    staminaMax: STAMINA_POOL,
    moves,
    combos,
    talents,
    expertise: expertiseFractions(k.expertise),
  };
}

/** Contract `SeedNpcExpertise`: raises the given types to at least `points` (cap 100). */
export const seedNpcExpertise: SeedNpcExpertise = (k, types, points) => ({
  ...k,
  expertise: seedExpertisePoints(k.expertise, types, points),
});
