/**
 * The type chart's shape (design document §16; combat draft §3.5). The data is combat's
 * (`content/types`). Neutral (1×) is implicit; dual types multiply.
 */
import { TYPE_IDS, type TypeId } from './ids';

/** A non-neutral matchup multiplier. */
export type Matchup = 0 | 0.5 | 2;
export type Effectiveness = 0 | 0.5 | 1 | 2;

/** attacker → defender → multiplier; missing entries are 1×. */
export type TypeChart = Readonly<Partial<Record<TypeId, Readonly<Partial<Record<TypeId, Matchup>>>>>>;

/** One attacking type against one defending type. */
export function matchup(chart: TypeChart, attacker: TypeId, defender: TypeId): Effectiveness {
  return chart[attacker]?.[defender] ?? 1;
}

/**
 * Pairs of different types that are each 2× against the other. The design forbids any
 * (§16 v0.53); the content registry fails on a non-empty result.
 */
export function mutualSuperEffectivePairs(chart: TypeChart): [TypeId, TypeId][] {
  const pairs: [TypeId, TypeId][] = [];
  TYPE_IDS.forEach((a, i) => {
    for (const b of TYPE_IDS.slice(i + 1)) {
      if (matchup(chart, a, b) === 2 && matchup(chart, b, a) === 2) pairs.push([a, b]);
    }
  });
  return pairs;
}
