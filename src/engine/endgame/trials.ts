/**
 * Grandmaster tactical trials (§23 v0.45; track ENDGAME): hand-authored scenarios with set
 * teams on both sides, a fixed seed, a battle objective and extra conditions. This module is
 * the rules part: the battle rules a trial plays under, the win check, which trials are open,
 * and the record (cleared trials, attempts) kept in the endgame save slice.
 *
 * Rules (track ENDGAME minor decisions, planning/gap-endgame/STATUS.md):
 * - a trial is cleared when its battle is won (by its objective) and every condition holds;
 * - the reward is granted once, the first time it is cleared; replays are always allowed;
 * - a trial opens when the trial it `requires` is cleared;
 * - the lent team fights with no bag items and no money moves.
 */
import type { BattleObjective, BattleResult, BattleRules } from '../../contracts/battle';
import type { TrialDef } from '../../contracts/endgame';

export interface TrialsRecord {
  /** Trial ids cleared at least once (the reward was granted then). */
  cleared: string[];
  /** Attempts by trial id (cleared or not). */
  attempts: Record<string, number>;
}

export function initTrialsRecord(): TrialsRecord {
  return { cleared: [], attempts: {} };
}

/** The objective a trial's battle runs with. */
export function trialObjective(def: TrialDef): BattleObjective {
  switch (def.objective.kind) {
    case 'survive':
      return { kind: 'survive', turns: def.objective.turns, side: 0 };
    case 'guard':
      return { kind: 'guardAlly', side: 0, slot: 1 };
    default:
      return { kind: 'defeatAll' };
  }
}

/** The rule changes a trial makes on top of the `story` preset. */
export function trialRules(def: TrialDef): Partial<BattleRules> {
  const out: Partial<BattleRules> = {
    objective: trialObjective(def),
    itemPolicy: { kind: 'none' },
    actionsPerTurn: def.foeActionsPerTurn ?? 1,
  };
  if (def.restriction) out.restriction = def.restriction;
  return out;
}

export interface TrialVerdict {
  cleared: boolean;
  /** Why not, in plain words (empty when cleared). */
  reasons: string[];
}

/** The win check: the battle won by its objective, and every condition met. */
export function judgeTrial(def: TrialDef, result: BattleResult): TrialVerdict {
  const reasons: string[] = [];
  if (result.winner !== 0) reasons.push('The battle was lost.');
  const c = def.conditions;
  if (c.maxTurns !== undefined && result.turns > c.maxTurns)
    reasons.push(`It took ${result.turns} turns; the trial allows ${c.maxTurns}.`);
  if (c.noFaints && result.perKindrel.some((k) => k.side === 0 && k.fainted))
    reasons.push('One of your Kindrels was knocked out.');
  return { cleared: reasons.length === 0, reasons };
}

/** True when the trial may be played. */
export function trialOpen(def: TrialDef, rec: TrialsRecord): boolean {
  return def.requires === null || rec.cleared.includes(def.requires);
}

/** Records an attempt and, the first time it is cleared, marks it (the caller grants the reward). */
export function recordTrial(
  rec: TrialsRecord,
  def: TrialDef,
  verdict: TrialVerdict,
): { record: TrialsRecord; firstClear: boolean } {
  const attempts = { ...rec.attempts, [def.id]: (rec.attempts[def.id] ?? 0) + 1 };
  const firstClear = verdict.cleared && !rec.cleared.includes(def.id);
  return {
    record: { cleared: firstClear ? [...rec.cleared, def.id] : [...rec.cleared], attempts },
    firstClear,
  };
}

/** Attempts after which the trial's hint is shown. */
export const TRIAL_HINT_AFTER = 2;

export function isTrialsRecord(x: unknown): x is TrialsRecord {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const r = x as TrialsRecord;
  return (
    Array.isArray(r.cleared) &&
    r.cleared.every((s) => typeof s === 'string') &&
    typeof r.attempts === 'object' &&
    r.attempts !== null &&
    !Array.isArray(r.attempts) &&
    Object.values(r.attempts).every((n) => Number.isInteger(n) && n >= 0)
  );
}
