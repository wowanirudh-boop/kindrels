/**
 * The hall grade in the game (owner decision v0.70, "1+2"; track NO-GRIND). A hall won with the
 * hall team near the master's level earns the top grade and a small marks bonus; a team far over
 * it wins all the same, with a lesser grade and no bonus. The engine's `hallGrade` decides.
 *
 * - The grade is kept as the number flag `hall-<id>-grade` (1–3) beside the crest's `-won` flag,
 *   so no new save slice; a crest won before grades existed simply has none.
 * - The team's level is the hall party's highest at the moment the battle starts; the master's
 *   ace is the team this save fields (difficulty included).
 */
import type { FlagId, HallId, RegionId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { HallDef } from '../../contracts/trainer';
import type { FlagState } from '../../contracts/world';
import { prizeFor } from '../../engine/economy/prizes';
import {
  HALL_GRADE_NAMES,
  HALL_GRADE_TOP_STEPS,
  type HallGrade,
  hallGrade,
  hallGradeBonus,
  hallGradeStep,
} from '../../engine/halls';
import { hallParty } from './halls';
import { regionPack } from './regions';

export { HALL_GRADE_NAMES, type HallGrade };

/** The flag that keeps a won hall's grade. */
export function hallGradeFlag(hallId: string): FlagId {
  return `hall-${hallId}-grade` as FlagId;
}

/** A hall's recorded grade, or undefined (not won, or won before grades). */
export function gradeOf(flags: FlagState, hallId: HallId | string): HallGrade | undefined {
  const v = (flags as Record<string, unknown>)[hallGradeFlag(hallId)];
  return v === 1 || v === 2 || v === 3 ? v : undefined;
}

/** The hall team's highest level: the eligible party members (`hallParty`). */
export function hallTeamTop(hall: Pick<HallDef, 'id' | 'regionId'>, party: readonly Kindrel[]): number {
  return Math.max(0, ...hallParty(hall, party).map((k) => k.level));
}

export interface HallGradeResult {
  grade: HallGrade;
  teamTop: number;
  masterAce: number;
  bonus: number;
}

/** The grade, the levels it compares and the bonus for a win in region `k`. */
export function gradeHallWin(
  master: Parameters<typeof prizeFor>[0],
  k: number,
  teamTop: number,
  masterAce: number,
): HallGradeResult {
  const grade = hallGrade(teamTop, masterAce);
  return { grade, teamTop, masterAce, bonus: hallGradeBonus(grade, prizeFor(master, { k })) };
}

/** The highest team level that still wins Masterful against a master whose ace is `masterAce`. */
export function masterfulUpTo(masterAce: number): number {
  return masterAce + HALL_GRADE_TOP_STEPS * hallGradeStep(masterAce);
}

/**
 * The hall's recommended level (owner, v0.70 answer 5), said before the master's challenge: the
 * master's ace and the top level that still earns the Masterful grade.
 */
export function recommendedLine(masterAce: number): string {
  return `Hall record: the master leads with a level ${masterAce} Kindrel. Win with your strongest at level ${masterfulUpTo(masterAce)} or under for a Masterful crest.`;
}

/** The hall result's lines: the grade with the levels it compares, and the bonus if any. */
export function gradeLines(r: HallGradeResult): string[] {
  const name = HALL_GRADE_NAMES[r.grade];
  const levels = `Your strongest Kindrel was level ${r.teamTop}; the master's ace was level ${r.masterAce}.`;
  if (r.grade === 3)
    return [`Crest grade: ${name}. ${levels}`, `A win this close earns a bonus of ${r.bonus} marks.`];
  if (r.grade === 2)
    return [`Crest grade: ${name}. ${levels}`, 'Win nearer the master’s level for the top grade.'];
  return [`Crest grade: ${name}. ${levels}`, 'A team this far over the master earns no bonus.'];
}

/** A region's crest record: how many crests of each grade, and how many won before grades. */
export function crestRecord(
  flags: FlagState,
  regionId: RegionId | string,
  won: readonly string[],
): { grades: Record<HallGrade, number>; ungraded: number; total: number } {
  const grades: Record<HallGrade, number> = { 1: 0, 2: 0, 3: 0 };
  let ungraded = 0;
  for (const id of won) {
    const g = gradeOf(flags, id);
    if (g) grades[g]++;
    else ungraded++;
  }
  return { grades, ungraded, total: regionPack(regionId)?.def.hallIds.length ?? won.length };
}

/** The crest record's text, e.g. "2 Masterful · 1 Solid"; empty when no crest is held. */
export function crestRecordText(r: ReturnType<typeof crestRecord>): string {
  const parts: string[] = [];
  for (const g of [3, 2, 1] as const)
    if (r.grades[g] > 0) parts.push(`${r.grades[g]} ${HALL_GRADE_NAMES[g]}`);
  if (r.ungraded > 0) parts.push(`${r.ungraded} ungraded`);
  return parts.join(' · ');
}
