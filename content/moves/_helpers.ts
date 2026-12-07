/**
 * Helpers for the move catalog (track T9). One file per type defines its moves with `move`,
 * which fills the defaults and the standard mastery variants, so a row reads like a table.
 *
 * Standard variants (design document §14 v0.32: choose one, never stack):
 * - damaging moves: Keen (+10 accuracy; only when the move can miss), Fierce (×1.1 power),
 *   Thrifty (×0.85 stamina cost);
 * - status moves: Thrifty only.
 * A family batch can replace them with bespoke variants by passing `variants`.
 */
import type { AnatomyTag } from '../../src/contracts/art';
import type { TypeId } from '../../src/contracts/ids';
import type {
  ComboRole,
  EffectSpec,
  LearnTier,
  MasteryTrack,
  MoveCategory,
  MoveDef,
  MoveTag,
  MoveVariant,
  StaminaTier,
  Target,
} from '../../src/contracts/move';
import type { Provenance } from '../../src/contracts/provenance';
import type { Raw } from '../_lib';

/** Provenance shared by every catalog module. */
export const MOVE_PROVENANCE: Provenance = Object.freeze({
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/combat.md §3.2, §3.7; planning/creatures-progression.md §3.7–3.8; REVIEW.md C5, P3',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
});

/** The standard variant multipliers (named so balance work touches one place). */
export const KEEN_ACCURACY_ADD = 10;
export const FIERCE_POWER_MUL = 1.1;
export const THRIFTY_STAMINA_MUL = 0.85;

export interface MoveOpts {
  priority?: number;
  target?: Target;
  tags?: MoveTag[];
  effects?: EffectSpec[];
  requires?: AnatomyTag[];
  role?: ComboRole;
  track?: MasteryTrack;
  variants?: Raw<MoveVariant>[];
}

function standardVariants(id: string, category: MoveCategory, accuracy: number | null): Raw<MoveVariant>[] {
  const thrifty = { id: `${id}-thrifty`, name: 'Thrifty', staminaCostMul: THRIFTY_STAMINA_MUL };
  if (category === 'status') return [thrifty];
  const out: Raw<MoveVariant>[] = [];
  if (accuracy !== null && accuracy < 100)
    out.push({ id: `${id}-keen`, name: 'Keen', accuracyAdd: KEEN_ACCURACY_ADD });
  out.push({ id: `${id}-fierce`, name: 'Fierce', powerMul: FIERCE_POWER_MUL }, thrifty);
  return out;
}

/**
 * One move. `power` is 0 for status moves; `accuracy` null never misses. Defaults: priority 0,
 * target `foe` (status moves without effects on a foe should pass `target`), no tags, no
 * effects, any anatomy, role `attack` for damaging moves, track `power` for damaging moves
 * and `effect` for status moves.
 */
export function move(
  type: TypeId,
  id: string,
  name: string,
  learnTier: LearnTier,
  category: MoveCategory,
  power: number,
  accuracy: number | null,
  staminaTier: StaminaTier,
  description: string,
  o: MoveOpts = {},
): Raw<MoveDef> {
  return {
    id,
    name,
    type,
    category,
    power,
    accuracy,
    priority: o.priority ?? 0,
    target: o.target ?? 'foe',
    staminaTier,
    tags: o.tags ?? [],
    effects: o.effects ?? [],
    learnTier,
    requires: o.requires ?? [],
    comboRole: o.role ?? (category === 'status' ? 'prep' : 'attack'),
    masteryTrack: o.track ?? (category === 'status' ? 'effect' : 'power'),
    variants: o.variants ?? standardVariants(id, category, accuracy),
    description,
  };
}

// Effect specs. The kinds are listed with their parameters in
// src/engine/progression/library/effectKinds.ts; the battle effect registry (T7) implements them.

type StageStatName = 'atk' | 'def' | 'spa' | 'spd' | 'spe' | 'accuracy' | 'evasion';

/** A stat-stage change on the target, or on the user with `self`. `chance` is per cent. */
export const stages = (stat: StageStatName, by: number, chance?: number, self?: boolean): EffectSpec => ({
  kind: 'stages',
  stat,
  by,
  ...(chance !== undefined ? { chance } : {}),
  ...(self ? { self: true } : {}),
});
export const selfStages = (stat: StageStatName, by: number): EffectSpec => stages(stat, by, undefined, true);
export const status = (s: string, chance?: number): EffectSpec => ({
  kind: 'status',
  status: s,
  ...(chance !== undefined ? { chance } : {}),
});
export const volatile = (s: string, chance?: number, self?: boolean): EffectSpec => ({
  kind: 'volatile',
  status: s,
  ...(chance !== undefined ? { chance } : {}),
  ...(self ? { self: true } : {}),
});
export const heal = (fraction: number): EffectSpec => ({ kind: 'heal', fraction });
export const drain = (fraction: number): EffectSpec => ({ kind: 'drain', fraction });
export const recoil = (fraction: number): EffectSpec => ({ kind: 'recoil', fraction });
export const weather = (w: string): EffectSpec => ({ kind: 'weather', weather: w });
export const terrain = (t: string): EffectSpec => ({ kind: 'terrain', terrain: t });
export const sideCondition = (id: string): EffectSpec => ({ kind: 'sideCondition', id });
export const multiHit = (min: number, max: number): EffectSpec => ({ kind: 'multiHit', min, max });
export const critStage = (by: number): EffectSpec => ({ kind: 'critStage', by });
export const staminaDrain = (amount: number): EffectSpec => ({ kind: 'staminaDrain', amount });
export const restoreStamina = (amount: number): EffectSpec => ({ kind: 'restoreStamina', amount });
export const cure = (): EffectSpec => ({ kind: 'cure' });
