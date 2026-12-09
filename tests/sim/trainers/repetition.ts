/**
 * Repetitive opponents (SKILL-AUDIT problem 9; track LEADERS-CORE): a trainer team that overlaps
 * another team in the same region by half or more, and families fielded by more than
 * `FAMILY_TRAINER_CAP` trainers in the game. Rivals are left out: their teams repeat by design
 * (one signature team per rival in every region's three slots).
 *
 * Overlap of two teams: shared families ÷ the smaller team's family count. Only teams of two or
 * more families count. `repetition.test.ts` holds the line against `REPETITION_BASELINE`.
 *
 * Owner decision v0.76: the check runs on every difficulty. On each, a trainer's team is the one it
 * fields there (`teamOnDifficulty`: `from` members and `hardAlt` alternates), and only the trainers
 * that exist there (`trainersOn`) count. Normal is the default.
 */
import type { Difficulty, TrainerDef } from '../../../src/contracts/trainer';
import { teamOnDifficulty } from '../../../src/engine/trainers';
import { regionPacks, trainersOn } from '../../../src/game/campaign/regions';

/** Overlap at or above this share flags a team (SKILL-AUDIT fix 9a). */
export const TEAM_OVERLAP_FLAG = 0.5;
/** A family fielded by more trainers than this is overused (SKILL-AUDIT fix 9b: "about 12"). */
export const FAMILY_TRAINER_CAP = 12;

const familiesOf = (t: TrainerDef, d: Difficulty = 'normal') =>
  new Set(teamOnDifficulty(t, d).map((m) => m.familyId as string));

export function teamOverlap(a: TrainerDef, b: TrainerDef, d: Difficulty = 'normal'): number {
  const fa = familiesOf(a, d);
  const fb = familiesOf(b, d);
  let shared = 0;
  for (const f of fa) if (fb.has(f)) shared++;
  return shared / Math.max(1, Math.min(fa.size, fb.size));
}

export interface RepetitionReport {
  /** Per region: the trainers whose team overlaps another in the region by `TEAM_OVERLAP_FLAG` or more. */
  overlapping: Record<string, string[]>;
  /** Families fielded by more than `FAMILY_TRAINER_CAP` trainers, with their trainer counts. */
  overused: Record<string, number>;
}

export function repetitionReport(d: Difficulty = 'normal'): RepetitionReport {
  const overlapping: Record<string, string[]> = {};
  const uses = new Map<string, number>();
  for (const pack of regionPacks().values()) {
    const ts = trainersOn(pack, d).filter((t) => t.role !== 'rival');
    for (const t of ts) for (const f of familiesOf(t, d)) uses.set(f, (uses.get(f) ?? 0) + 1);
    const multi = ts.filter((t) => familiesOf(t, d).size >= 2);
    overlapping[pack.id] = multi
      .filter((a) => multi.some((b) => b.id !== a.id && teamOverlap(a, b, d) >= TEAM_OVERLAP_FLAG))
      .map((t) => t.id as string)
      .sort();
  }
  const overused: Record<string, number> = {};
  for (const [f, n] of [...uses].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    if (n > FAMILY_TRAINER_CAP) overused[f] = n;
  return { overlapping, overused };
}
