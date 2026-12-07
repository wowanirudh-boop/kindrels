/**
 * Combo numbers (combat draft §3.2, §3.9; REVIEW.md N3; gate M1b): pure functions shared by
 * the engine, the views and the agents, so all of them price a combo the same way.
 *
 * Components are priced like moves (tier, mastery, talents) but without the guard and heal
 * escalation, which tracks repeated moves; the combo's own floor of 50 and its recovery turn
 * do that job for combos.
 */
import type { BattleData } from '../../../contracts/battle';
import type { ComboId } from '../../../contracts/ids';
import type { EquippedMove, MoveDef, PlayerCombo } from '../../../contracts/move';
import { comboStaminaCost } from '../core/stamina';
import type { KindrelState } from '../core/state';
import type { EffectRegistry } from '../effects/registry';
import { comboCostAfterPassives, type PassiveHolder, staminaCostOf, talentMoveSum } from '../effects/talents';
import { COMBO_POWER_MUL, COMBO_PRIORITY_PENALTY } from './rules';

type Holder = PassiveHolder;

/** The combo a Kindrel owns, by id. */
export function ownedCombo(holder: Holder, comboId: ComboId): PlayerCombo | undefined {
  return holder.k.combos.find((c) => c.comboId === comboId);
}

/** The component definitions, or null when one is missing from the catalog. */
export function comboMoves(data: BattleData, combo: PlayerCombo): [MoveDef, MoveDef] | null {
  const a = data.moves.get(combo.components[0]);
  const b = data.moves.get(combo.components[1]);
  return a && b ? [a, b] : null;
}

function equippedOf(holder: Holder, def: MoveDef): EquippedMove {
  return holder.k.moves.find((m) => m.moveId === def.id) ?? { moveId: def.id };
}

/**
 * The combo's stamina cost: max(50, round(0.8 × (a + b))), or 75 for a signature combo, then
 * the holder's combo-cost passives (the Combat Specialist's ×0.8).
 */
export function comboCost(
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
  const cost = comboStaminaCost(a, b, combo.tier === 4);
  return comboCostAfterPassives(registry, holder, cost);
}

/** The lower of the components' priorities (talents included), minus one. */
export function comboPriority(
  registry: EffectRegistry,
  holder: Holder,
  combo: PlayerCombo,
  data: BattleData,
): number {
  const moves = comboMoves(data, combo);
  if (!moves) return 0;
  const p = moves.map((def) => def.priority + talentMoveSum(registry, holder, def, 'modifyPriority'));
  return Math.min(...p) - COMBO_PRIORITY_PENALTY;
}

/** Each component's power multiplier: the catalog recipe's, else ×0.7. */
export function comboPowerMul(data: BattleData, combo: PlayerCombo): number {
  return data.combos.get(combo.comboId)?.powerMul ?? COMBO_POWER_MUL;
}

/** Whether the combo can be started: owned, both parts known, affordable, not provoked into it. */
export function comboUsable(
  registry: EffectRegistry,
  holder: Holder & { volatiles?: KindrelState['volatiles'] },
  combo: PlayerCombo,
  data: BattleData,
  provoked: boolean,
): boolean {
  const moves = comboMoves(data, combo);
  if (!moves) return false;
  if (provoked && moves.some((m) => m.category === 'status')) return false;
  const cost = comboCost(registry, holder, combo, data);
  return cost !== null && cost <= holder.k.stamina;
}
