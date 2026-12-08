/**
 * Combo numbers (owner answer M1b; combat draft §3.2, §3.9): pure functions shared by the
 * engine, the views and the agents, so all of them price and order a combo the same way.
 *
 * Components are priced like moves (tier, mastery, talents) but without the guard and heal
 * escalation, which tracks repeated moves; the repeat rule does that job for combos.
 */
import type { BattleData } from '../../../contracts/battle';
import type { ComboId } from '../../../contracts/ids';
import type { EquippedMove, MoveDef, PlayerCombo } from '../../../contracts/move';
import { comboOrder, comboPairProblem } from '../../progression/combos/rules';
import { comboMasteryCostMul } from '../../progression/library/mastery';
import { comboStaminaCost } from '../core/stamina';
import type { KindrelState } from '../core/state';
import type { EffectRegistry } from '../effects/registry';
import { comboCostAfterPassives, type PassiveHolder, staminaCostOf, talentMoveSum } from '../effects/talents';
import { REACTIVE_COMBO_COST_MUL } from './rules';
import { comboModeOf } from './triggers';

type Holder = PassiveHolder;

/** The combo a Kindrel owns, by id. */
export function ownedCombo(holder: Holder, comboId: ComboId): PlayerCombo | undefined {
  return holder.k.combos.find((c) => c.comboId === comboId);
}

/** The component definitions in recipe order, or null when one is missing from the catalog. */
export function comboMoves(data: BattleData, combo: PlayerCombo): [MoveDef, MoveDef] | null {
  const a = data.moves.get(combo.components[0]);
  const b = data.moves.get(combo.components[1]);
  return a && b ? [a, b] : null;
}

/** The components in the order they resolve: a support move first, else recipe order. */
export function comboResolveOrder(data: BattleData, combo: PlayerCombo): [MoveDef, MoveDef] | null {
  const moves = comboMoves(data, combo);
  return moves ? comboOrder(moves[0], moves[1]) : null;
}

/** Whether the pair follows the owner's pairing limits (M1b); a broken pair cannot be used. */
export function comboPairAllowed(data: BattleData, combo: PlayerCombo): boolean {
  const moves = comboMoves(data, combo);
  return moves !== null && comboPairProblem(moves[0], moves[1]) === null;
}

/** True when a component is a charge move, so the combo charges for its extra turn. */
export function comboCharges(data: BattleData, combo: PlayerCombo): boolean {
  return comboMoves(data, combo)?.some((m) => m.tags.includes('charge')) ?? false;
}

function equippedOf(holder: Holder, def: MoveDef): EquippedMove {
  return holder.k.moves.find((m) => m.moveId === def.id) ?? { moveId: def.id };
}

/**
 * The combo's stamina cost: the sum of both components' costs, then the holder's combo-cost
 * passives (the Combat Specialist's ×0.8); a reactive combo then ×`REACTIVE_COMBO_COST_MUL`.
 * A conditional combo's discount depends on its condition, so the runtime applies it.
 */
export function comboCost(
  registry: EffectRegistry,
  holder: Holder,
  combo: PlayerCombo,
  data: BattleData,
): number | null {
  const cost = comboFullCost(registry, holder, combo, data);
  if (cost === null) return null;
  return comboModeOf(combo) === 'reactive' ? Math.round(cost * REACTIVE_COMBO_COST_MUL) : cost;
}

/**
 * The cost before the reactive discount: what a reactive combo pays when its trigger never
 * came and it resolves at the end of the turn instead (owner decision P7, track T25b).
 */
export function comboFullCost(
  registry: EffectRegistry,
  holder: Holder,
  combo: PlayerCombo,
  data: BattleData,
): number | null {
  const moves = comboMoves(data, combo);
  if (!moves) return null;
  const [a, b] = moves.map((def) =>
    staminaCostOf(registry, { ...holder, guardChain: 0, healUses: 0 }, def, equippedOf(holder, def)),
  ) as [number, number];
  // The combo's own mastery (track gap-combos v2), then the holder's combo-cost passives.
  const sum = Math.round(comboStaminaCost(a, b) * comboMasteryCostMul(combo.masteryPts));
  return comboCostAfterPassives(registry, holder, sum);
}

/** The higher of the components' priorities (talents included). */
export function comboPriority(
  registry: EffectRegistry,
  holder: Holder,
  combo: PlayerCombo,
  data: BattleData,
): number {
  const moves = comboMoves(data, combo);
  if (!moves) return 0;
  const p = moves.map((def) => def.priority + talentMoveSum(registry, holder, def, 'modifyPriority'));
  return Math.max(...p);
}

/** Whether the combo can be started: owned, an allowed pair, affordable, not provoked into it. */
export function comboUsable(
  registry: EffectRegistry,
  holder: Holder & { volatiles?: KindrelState['volatiles'] },
  combo: PlayerCombo,
  data: BattleData,
  provoked: boolean,
): boolean {
  const moves = comboMoves(data, combo);
  if (!moves || comboPairProblem(moves[0], moves[1]) !== null) return false;
  if (provoked && moves.some((m) => m.category === 'status')) return false;
  const cost = comboCost(registry, holder, combo, data);
  return cost !== null && cost <= holder.k.stamina;
}
