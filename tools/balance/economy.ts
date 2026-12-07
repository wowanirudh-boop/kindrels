/**
 * Income against prices with simulated losses (track T25 goal 5): T28's region curve
 * (`incomeCurve`, content/economy/expected.ts) with its planned loss counts replaced by the
 * losses the difficulty simulation predicts. A battle won with chance p costs 1/p − 1 expected
 * losses, each paying that battle's prize; p is floored at `MIN_WIN_RATE`, standing in for the
 * player levelling up or changing the team after repeated losses.
 */
import {
  CHAMPIONSHIP_BATTLES,
  EXPECTED_DIGS_PER_REGION,
  EXPECTED_LOSSES,
  FIELD_TRAINERS,
  HALLS_BY_K,
  JUNIORS_PER_HALL,
  KIT_BY_K,
} from '../../content/economy/expected';
import { STARTING_MARKS } from '../../content/economy/prices';
import { ADVANCED_EXCAVATION, STANDARD_EXCAVATION } from '../../content/items/excavation';
import type { TrainerRole } from '../../src/contracts/trainer';
import { expectedDigValue, kitCost, LOSS_FLOOR, prizeFor } from '../../src/engine/economy';
import type { CurveRun } from './difficulty';

export const MIN_WIN_RATE = 0.2;

export interface EconomyRow {
  k: number;
  /** Prizes won in the region (field, halls, championship). */
  income: number;
  /** Expected loss penalties: T28's plan and the simulation's. */
  plannedPenalties: number;
  simulatedPenalties: number;
  kitCost: number;
  /** Kit ÷ income net of the simulated penalties. */
  kitShare: number;
  /** Balance at the region's end with the simulated penalties (floored per battle, as the wallet is). */
  end: number;
}

const expectedLosses = (p: number) => 1 / Math.max(MIN_WIN_RATE, p) - 1;

/** The curve for k = 0..7 (the regions the difficulty run covers), with losses from `run`. */
export function economyCurve(run: CurveRun): EconomyRow[] {
  const out: EconomyRow[] = [];
  let balance = STARTING_MARKS;
  for (const k of run.options.ks) {
    const prize = (role: TrainerRole) => prizeFor({ role }, { k });
    const halls = HALLS_BY_K[k] ?? 0;
    let field = 0;
    for (const [role, n] of Object.entries(FIELD_TRAINERS)) field += prize(role as TrainerRole) * (n ?? 0);
    const hallIncome = halls * (JUNIORS_PER_HALL * prize('route') + prize('hallMaster'));
    const finds = Math.round(
      EXPECTED_DIGS_PER_REGION * expectedDigValue(k < 5 ? STANDARD_EXCAVATION : ADVANCED_EXCAVATION),
    );
    const championship = CHAMPIONSHIP_BATTLES.reduce((s, r) => s + prize(r), 0);
    let planned = 0;
    for (const [role, n] of Object.entries(EXPECTED_LOSSES)) planned += prize(role as TrainerRole) * (n ?? 0);
    planned = halls > 0 ? planned : planned - (EXPECTED_LOSSES.hallMaster ?? 0) * prize('hallMaster');
    const rows = run.rows.filter((r) => r.k === k);
    const roleOf = (label: string, stage: string): TrainerRole => {
      if (stage === 'halls') return 'hallMaster';
      if (stage === 'council') return 'councillor';
      if (label === 'champion') return 'champion';
      if (label === 'rival') return 'rival';
      const t = /\(([DCBAS])\)/.exec(label)?.[1] ?? 'D';
      return `entrant${t}` as TrainerRole;
    };
    let simulated = 0;
    for (const r of rows) simulated += expectedLosses(r.result.rate) * prize(roleOf(r.label, r.stage));
    simulated = Math.round(simulated);
    const income = field + hallIncome + finds + championship;
    const kit = kitCost(KIT_BY_K[k] ?? {});
    const end = Math.max(LOSS_FLOOR, balance + income - simulated - kit);
    out.push({
      k,
      income,
      plannedPenalties: planned,
      simulatedPenalties: simulated,
      kitCost: kit,
      kitShare: income - simulated > 0 ? kit / (income - simulated) : Number.POSITIVE_INFINITY,
      end,
    });
    balance = end;
  }
  return out;
}
