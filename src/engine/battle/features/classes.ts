/**
 * Trainer classes in battle (trainers-competition draft §3.3; track T13b): a side's class
 * passive and its changes to Calls. Pure functions over the setup, shared by the feature
 * runtime and the views.
 *
 * - The passive (primary plus the secondary's, already at half strength) is read like a talent
 *   on every Kindrel of the side (`KindrelState.classFx`), so the Warden's cheaper defensive
 *   moves and the Combat Specialist's cheaper combos price the same way everywhere.
 * - Side-wide passives (`withdrawFollowUp`, `fieldTurnsAdd`, `itemUsesAdd`) are read per side.
 * - Call changes merge into the Call's effects (`mergeCallEffects`); `cpCostSet` changes its cost.
 */
import type { BattleClass, CallDef, SideSetup } from '../../../contracts/battle';
import type { CallId } from '../../../contracts/ids';
import type { EffectSpec } from '../../../contracts/move';
import { CP_COST_SET_KIND } from './classKinds';

/** The side's classes, primary first. */
export function classesOf(side: SideSetup): BattleClass[] {
  const out: BattleClass[] = [];
  if (side.trainerClass) out.push(side.trainerClass);
  if (side.secondaryClass) out.push(side.secondaryClass);
  return out;
}

/** The side's passive effects: the primary's, then the secondary's. */
export function classPassive(side: SideSetup): EffectSpec[] {
  return classesOf(side).flatMap((c) => c.passive);
}

/** Every change the side's classes make to one Call, primary first. */
export function callModsOf(side: SideSetup, callId: CallId): EffectSpec[] {
  return classesOf(side).flatMap((c) => c.callMods[callId] ?? []);
}

/** The sum of one numeric parameter over the side's passive specs of one kind. */
export function passiveSum(passive: readonly EffectSpec[], kind: string, param: string): number {
  let sum = 0;
  for (const spec of passive) if (spec.kind === kind && typeof spec[param] === 'number') sum += spec[param];
  return sum;
}

/** The highest value of one numeric parameter over the passive specs of one kind (0 when none). */
export function passiveMax(passive: readonly EffectSpec[], kind: string, param: string): number {
  let max = 0;
  for (const spec of passive)
    if (spec.kind === kind && typeof spec[param] === 'number') max = Math.max(max, spec[param]);
  return max;
}

/**
 * A Call's effects with a class's changes merged in, in order: a change of a kind the Call
 * already has replaces that effect, except that an `amount` adds to the base amount (Rally
 * +15 stamina); a change of a new kind is added; `cpCostSet` is a cost rule, not an effect.
 */
export function mergeCallEffects(base: readonly EffectSpec[], mods: readonly EffectSpec[]): EffectSpec[] {
  const out = base.map((e) => ({ ...e }) as EffectSpec);
  for (const mod of mods) {
    if (mod.kind === CP_COST_SET_KIND) continue;
    const i = out.findIndex((e) => e.kind === mod.kind);
    if (i < 0) {
      out.push({ ...mod });
      continue;
    }
    const cur = out[i] as EffectSpec;
    if (typeof cur.amount === 'number' && typeof mod.amount === 'number')
      out[i] = { ...cur, ...mod, amount: cur.amount + mod.amount };
    else out[i] = { ...mod };
  }
  return out;
}

/**
 * What a Call costs the side now: the lowest `cpCostSet` among its classes' changes that is
 * still within its `usesPerBattle` (counted over the side's earlier uses of that Call), else
 * the catalog cost.
 */
export function callCostFor(def: CallDef, mods: readonly EffectSpec[], usesSoFar: number): number {
  let cost = def.cpCost;
  for (const m of mods) {
    if (m.kind !== CP_COST_SET_KIND || typeof m.cp !== 'number') continue;
    const cap = typeof m.usesPerBattle === 'number' ? m.usesPerBattle : Number.POSITIVE_INFINITY;
    if (usesSoFar < cap) cost = Math.min(cost, m.cp);
  }
  return cost;
}
