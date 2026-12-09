/**
 * The income simulation (track T28): what a player earns in region k at the expected trainer
 * counts, against the kit they are expected to buy there. The assumptions are
 * `content/economy/expected.ts`; tests/sim/economy checks the targets.
 *
 * Order inside a region: field trainers, halls and digs earn; hall losses cost; the kit is
 * bought; then the championship is won, with its expected losses. A balance never drops
 * below the floor, so the simulated losses never cost more than the player holds.
 */
import {
  CHAMPIONSHIP_BATTLES,
  EXPECTED_DIGS_PER_REGION,
  EXPECTED_LOSSES,
  FIELD_TRAINERS,
  HALLS_BY_K,
  JUNIORS_PER_HALL,
  KIT_BY_K,
} from '../../../content/economy/expected';
import { FIND_VALUES, SHOP_PRICES, STARTING_MARKS } from '../../../content/economy/prices';
import { HALL_GRADE_BONUS_PCT } from '../../../content/economy/prizes';
import { ADVANCED_EXCAVATION, STANDARD_EXCAVATION } from '../../../content/items/excavation';
import type { TrainerRole } from '../../contracts/trainer';
import { prizeFor } from './prizes';
import type { PriceTable } from './trade';
import { LOSS_FLOOR } from './wallet';

interface DigEntryLike {
  readonly kind: string;
  readonly weight: number;
  readonly itemIds?: readonly string[];
}

/** The mean sell value of one dig with this table (encounters and unpriced items count 0). */
export function expectedDigValue(table: readonly DigEntryLike[], values: PriceTable = FIND_VALUES): number {
  const total = table.reduce((s, e) => s + e.weight, 0);
  if (total <= 0) return 0;
  let v = 0;
  for (const e of table) {
    const ids = e.itemIds ?? [];
    if (ids.length === 0) continue;
    const mean = ids.reduce((s, id) => s + (values[id] ?? 0), 0) / ids.length;
    v += (e.weight / total) * mean;
  }
  return v;
}

export interface RegionIncome {
  readonly k: number;
  /** Route, story and faction trainers. */
  readonly field: number;
  /** Hall juniors and hall masters. */
  readonly halls: number;
  /** Sold finds from the expected digs. */
  readonly finds: number;
  /** The championship's prizes. */
  readonly championship: number;
  /** Expected loss penalties (hall losses before the kit, championship losses after). */
  readonly penalties: number;
  /** Earned before the championship, net of hall losses. */
  readonly beforeChampionship: number;
  /** All earned in the region, net of penalties. */
  readonly net: number;
  /** The region's target kit at shop prices. */
  readonly kitCost: number;
  /** The kit's share of what the region earned before its championship. */
  readonly kitShare: number;
  /** Balance once the kit is bought (before the championship); negative means it is not affordable. */
  readonly afterKit: number;
  /** Balance when the region ends. */
  readonly end: number;
  /** Net income from the new game to the end of this region (the starting marks excluded). */
  readonly cumulativeNet: number;
  /** Kit bought from the new game to the end of this region. */
  readonly cumulativeKit: number;
}

export function kitCost(kit: Readonly<Record<string, number>>, prices: PriceTable = SHOP_PRICES): number {
  let c = 0;
  for (const [id, n] of Object.entries(kit)) {
    const p = prices[id];
    if (p === undefined) throw new RangeError(`kit item ${id} has no shop price`);
    c += p * n;
  }
  return c;
}

/** The region-by-region curve for k = 0..8, starting from the new-game balance. */
export function incomeCurve(): RegionIncome[] {
  const out: RegionIncome[] = [];
  let balance = STARTING_MARKS;
  let cumulativeNet = 0;
  let cumulativeKit = 0;
  for (let k = 0; k < HALLS_BY_K.length; k++) {
    const prize = (role: TrainerRole) => prizeFor({ role }, { k });
    const halls = HALLS_BY_K[k] ?? 0;
    const hasField = halls > 0;
    let field = 0;
    if (hasField)
      for (const [role, n] of Object.entries(FIELD_TRAINERS)) field += prize(role as TrainerRole) * (n ?? 0);
    // Every hall won Masterful (v0.70), as natural play does: the bonus is an upper bound.
    const gradeBonus = Math.floor((prize('hallMaster') * HALL_GRADE_BONUS_PCT) / 100);
    const hallIncome = halls * (JUNIORS_PER_HALL * prize('route') + prize('hallMaster') + gradeBonus);
    const digs = hasField ? EXPECTED_DIGS_PER_REGION : 0;
    const finds = Math.round(digs * expectedDigValue(k < 5 ? STANDARD_EXCAVATION : ADVANCED_EXCAVATION));
    const hallLosses = halls > 0 ? (EXPECTED_LOSSES.hallMaster ?? 0) * prize('hallMaster') : 0;
    const beforeChampionship = field + hallIncome + finds - hallLosses;
    const kit = kitCost(KIT_BY_K[k] ?? {});
    const afterKit = balance + beforeChampionship - kit;

    const championship = CHAMPIONSHIP_BATTLES.reduce((s, r) => s + prize(r), 0);
    let champLosses = 0;
    for (const [role, n] of Object.entries(EXPECTED_LOSSES))
      if (role !== 'hallMaster') champLosses += prize(role as TrainerRole) * (n ?? 0);
    // Losses come before the wins they precede; the floor caps them at the balance held.
    const lossTaken = Math.min(champLosses, Math.max(LOSS_FLOOR, afterKit));
    const end = Math.max(LOSS_FLOOR, afterKit) - lossTaken + championship;

    const net = beforeChampionship + championship - champLosses;
    cumulativeNet += net;
    cumulativeKit += kit;
    out.push({
      k,
      field,
      halls: hallIncome,
      finds,
      championship,
      penalties: hallLosses + champLosses,
      beforeChampionship,
      net,
      kitCost: kit,
      kitShare: beforeChampionship > 0 ? kit / beforeChampionship : Number.POSITIVE_INFINITY,
      afterKit,
      end,
      cumulativeNet,
      cumulativeKit,
    });
    balance = end;
  }
  return out;
}
