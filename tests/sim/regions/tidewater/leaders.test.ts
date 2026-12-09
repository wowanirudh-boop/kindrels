/**
 * Tidewater leaders (track LEADERS-tidewater; owner decision 2026-12-09 "1+2"): every hall master,
 * the Order lieutenant and the champion has a distinct game plan, carried by authored moves that
 * are legal for the member at the level it is built at (the player's own rule: learned by that
 * level, or a manual could teach it then), and the plans are built up by the hall trainers.
 */
import { describe, expect, it } from 'vitest';
import { TIDEWATER_HALLS, TIDEWATER_TRAINER_DEFS } from '../../../../content/regions/tidewater/trainers';
import {
  TIDEWATER_HALL_TRIALS,
  TIDEWATER_TRIAL_TRIGGERS,
  TRIAL_GUIDE_ID,
  trialPassed,
} from '../../../../content/regions/tidewater/world/hall-trials';
import { TIDEWATER_TRIGGERS } from '../../../../content/regions/tidewater/world/scripts';
import { TILE_FLAGS } from '../../../../src/contracts/area';
import { bandFor } from '../../../../src/contracts/bands';
import type { EventCmd } from '../../../../src/contracts/story';
import type { Difficulty, TrainerDef } from '../../../../src/contracts/trainer';
import { teachProblem } from '../../../../src/engine/progression/items/use';
import { KIT_UNLOCK, kitTierFor } from '../../../../src/engine/scaling';
import { buildNpcTeam, trainerOnDifficultyTeam } from '../../../../src/engine/trainers';
import { AREAS, CONTENT } from './fixture';

/** Every authored move a trainer's built team would field that the member could not know. */
function illegalMoves(full: TrainerDef, k: number, difficulty: Difficulty, seed: number): string[] {
  if (kitTierFor(full.role, k, difficulty) < KIT_UNLOCK.authoredMoves) return [];
  // The team as this difficulty fields it (GDD v0.76).
  const def = trainerOnDifficultyTeam(full, difficulty);
  const team = buildNpcTeam(
    def,
    { k, band: bandFor(k), difficulty, saveSeed: seed },
    { db: CONTENT, firstLegCut: false },
  );
  const out: string[] = [];
  for (const [i, m] of def.team.members.entries()) {
    if (!m.moves?.length) continue;
    // The plan's lead goes out first (LEADERS-CORE's team builder), so match members by family.
    const kin = team.kindrels.find((x) => CONTENT.forms.get(x.formId)?.familyId === m.familyId);
    if (!kin) throw new Error(`${def.id}[${i}]: ${m.familyId} not fielded`);
    const form = CONTENT.forms.get(kin.formId);
    if (!form) throw new Error(`no form ${kin.formId}`);
    for (const id of m.moves) {
      const move = CONTENT.moves.get(id);
      if (!move) {
        out.push(`${def.id}[${i}]: unknown move ${id}`);
        continue;
      }
      const learned = form.learnset.some((l) => l.moveId === id && l.level <= kin.level);
      if (!learned && teachProblem(form, kin.level, move))
        out.push(`${def.id}[${i}] ${kin.formId} L${kin.level} (k ${k} ${difficulty}): ${id}`);
    }
  }
  return out;
}

const AUTHORED = TIDEWATER_TRAINER_DEFS.filter((d) => d.team.members.some((m) => m.moves?.length));

describe('Tidewater leaders: authored moves', () => {
  it('every hall master, the lieutenant and the champion carry a plan in authored moves', () => {
    const ids = new Set(AUTHORED.map((d) => d.id as string));
    for (const h of TIDEWATER_HALLS) expect(ids.has(h.hallMasterId), h.hallMasterId).toBe(true);
    expect(ids.has('tidewater-teague')).toBe(true);
    expect(ids.has('tidewater-champion-sallow')).toBe(true);
  });

  it('every authored move is one the member could know at its built level (k 0, every difficulty, k 1–4)', () => {
    const problems: string[] = [];
    for (const def of AUTHORED)
      for (const seed of [1, 2, 3, 4, 5]) {
        for (const d of ['casual', 'normal', 'hard', 'master'] as const)
          problems.push(...illegalMoves(def, 0, d, seed));
        for (const k of [1, 2, 3, 4]) problems.push(...illegalMoves(def, k, 'normal', seed));
      }
    expect([...new Set(problems)]).toEqual([]);
  });

  it('each leader names a distinct plan (archetype)', () => {
    const leaders = TIDEWATER_TRAINER_DEFS.filter(
      (d) => d.role === 'hallMaster' || d.id === 'tidewater-teague' || d.role === 'champion',
    );
    const plans = leaders.map((d) => d.team.archetype);
    expect(plans.every((p) => typeof p === 'string' && p.length > 0)).toBe(true);
    expect(new Set(plans).size).toBe(plans.length);
  });
});

describe('Tidewater hall trials', () => {
  it('has one trial per hall, its guide standing on an open tile of the hall', () => {
    expect(TIDEWATER_HALL_TRIALS.map((t) => t.areaId).sort()).toEqual(
      TIDEWATER_HALLS.map((h) => h.areaId as string).sort(),
    );
    for (const t of TIDEWATER_HALL_TRIALS) {
      const area = AREAS.get(t.areaId as never);
      if (!area) throw new Error(`no area ${t.areaId}`);
      const guide = area.objects.find((o) => o.kind === 'npc' && o.id === TRIAL_GUIDE_ID);
      expect(guide, t.areaId).toBeDefined();
      if (!guide) continue;
      const flags = area.flags[guide.y * area.width + guide.x] ?? TILE_FLAGS.SOLID;
      expect(flags & TILE_FLAGS.SOLID, `${t.areaId} guide tile`).toBe(0);
    }
  });

  it('registers every trial with the region, and only the right answer sets the trial flag', () => {
    for (const trig of TIDEWATER_TRIAL_TRIGGERS) expect(TIDEWATER_TRIGGERS).toContain(trig);
    for (const [i, t] of TIDEWATER_HALL_TRIALS.entries()) {
      const script = TIDEWATER_TRIAL_TRIGGERS[i]?.script ?? [];
      const choose = ((script[0]?.else ?? []) as EventCmd[]).find((c) => c.cmd === 'choose');
      const branches = choose?.branches as EventCmd[][];
      expect(branches).toHaveLength(3);
      branches.forEach((b, j) => {
        const sets = b.some((c) => c.cmd === 'setFlag' && c.flag === trialPassed(t.areaId));
        expect(sets, `${t.areaId} answer ${j}`).toBe(j === t.right);
      });
    }
  });
});

describe('Tidewater trainer variety (SKILL-AUDIT problem 9)', () => {
  /** The audit's measure: family Jaccard ≥ 0.5 between two teams of 2+ in the same region. */
  const jaccard = (a: readonly string[], b: readonly string[]) => {
    const A = new Set(a);
    const B = new Set(b);
    let i = 0;
    for (const x of A) if (B.has(x)) i++;
    return i / Math.max(1, A.size + B.size - i);
  };

  it('no two of the region’s own trainers field near-identical teams (rival careers excluded: LEADERS-CORE)', () => {
    const own = TIDEWATER_TRAINER_DEFS.filter((t) => t.team.members.length >= 2);
    const fams = (t: TrainerDef) => t.team.members.map((m) => m.familyId as string);
    const pairs: string[] = [];
    for (const [i, a] of own.entries())
      for (const b of own.slice(i + 1)) if (jaccard(fams(a), fams(b)) >= 0.5) pairs.push(`${a.id} ~ ${b.id}`);
    expect(pairs).toEqual([]);
  });
});
