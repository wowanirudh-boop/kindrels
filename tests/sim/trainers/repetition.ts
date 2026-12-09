/**
 * Repetitive opponents (SKILL-AUDIT problem 9; track LEADERS-CORE): a trainer team that overlaps
 * another team in the same region by half or more, and families fielded by more than
 * `FAMILY_TRAINER_CAP` trainers in the game. Rivals are left out: their teams repeat by design
 * (one signature team per rival in every region's three slots).
 *
 * Overlap of two teams: shared families ÷ the smaller team's family count. Only teams of two or
 * more families count. `repetition.test.ts` holds the line against `REPETITION_BASELINE`.
 */
import type { TrainerDef } from '../../../src/contracts/trainer';
import { regionPacks } from '../../../src/game/campaign/regions';

/** Overlap at or above this share flags a team (SKILL-AUDIT fix 9a). */
export const TEAM_OVERLAP_FLAG = 0.5;
/** A family fielded by more trainers than this is overused (SKILL-AUDIT fix 9b: "about 12"). */
export const FAMILY_TRAINER_CAP = 12;

const familiesOf = (t: TrainerDef) => new Set(t.team.members.map((m) => m.familyId as string));

export function teamOverlap(a: TrainerDef, b: TrainerDef): number {
  const fa = familiesOf(a);
  const fb = familiesOf(b);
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

export function repetitionReport(): RepetitionReport {
  const overlapping: Record<string, string[]> = {};
  const uses = new Map<string, number>();
  for (const pack of regionPacks().values()) {
    const ts = pack.trainers.filter((t) => t.role !== 'rival');
    for (const t of ts) for (const f of familiesOf(t)) uses.set(f, (uses.get(f) ?? 0) + 1);
    const multi = ts.filter((t) => familiesOf(t).size >= 2);
    overlapping[pack.id] = multi
      .filter((a) => multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG))
      .map((t) => t.id as string)
      .sort();
  }
  const overused: Record<string, number> = {};
  for (const [f, n] of [...uses].sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    if (n > FAMILY_TRAINER_CAP) overused[f] = n;
  return { overlapping, overused };
}
