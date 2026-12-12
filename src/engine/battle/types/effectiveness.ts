/**
 * Type effectiveness (combat draft §3.5). The chart is content (`content/types`), passed in
 * through `BattleData.typeChart`; nothing here imports content.
 */
import type { Ability } from '../../../contracts/form';
import { TYPE_IDS, type TypeId } from '../../../contracts/ids';
import { matchup, type TypeChart } from '../../../contracts/typechart';

/**
 * The multiplier of an attacking type against a defender's types: the product of the
 * entries, so 0, ¼, ½, 1, 2 or 4 for a dual type. A typeless attack (`null`) is always 1×.
 */
export function effectiveness(
  chart: TypeChart,
  attack: TypeId | null,
  defender: readonly TypeId[],
  ability?: Ability,
): number {
  if (ability === 'Levitate' && attack === 'terra') return 0;
  if (attack === null) return 1;
  let mul = 1;
  for (const t of defender) mul *= matchup(chart, attack, t);
  return mul;
}

export interface ChartCounts {
  /** Entries that are not 1× (0, ½ or 2). */
  nonNeutral: number;
  /** Entries that are 0×. */
  immunities: number;
  superEffective: number;
  resisted: number;
}

/** Counts the chart's non-neutral entries over the nineteen types. */
export function chartCounts(chart: TypeChart): ChartCounts {
  const c: ChartCounts = { nonNeutral: 0, immunities: 0, superEffective: 0, resisted: 0 };
  for (const a of TYPE_IDS) {
    for (const d of TYPE_IDS) {
      const m = matchup(chart, a, d);
      if (m === 1) continue;
      c.nonNeutral++;
      if (m === 0) c.immunities++;
      else if (m === 2) c.superEffective++;
      else c.resisted++;
    }
  }
  return c;
}

/** Every 0× pair, as [attacker, defender], in chart order. */
export function immunities(chart: TypeChart): [TypeId, TypeId][] {
  const out: [TypeId, TypeId][] = [];
  for (const a of TYPE_IDS) for (const d of TYPE_IDS) if (matchup(chart, a, d) === 0) out.push([a, d]);
  return out;
}
