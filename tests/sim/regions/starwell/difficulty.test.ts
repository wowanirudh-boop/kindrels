/**
 * Starwell's Hard and Master content (owner decision GDD v0.76; track LEADERS-starwell). Not live
 * until the engine filters by difficulty (`STARWELL_DIFFICULTY_CONTENT_LIVE`), so these checks
 * apply it and filter it themselves, the way the contract says: a member or trainer with
 * `difficulties` exists only on those.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { STARWELL_REGION } from '../../../../content/regions/starwell/region';
import {
  STARWELL_HALL_DEFS,
  STARWELL_PLACEMENTS,
  STARWELL_TRAINERS,
} from '../../../../content/regions/starwell/trainers';
import {
  applyDifficultyContent,
  STARWELL_DIFFICULTY_CONTENT,
  STARWELL_DIFFICULTY_CONTENT_LIVE,
  starwellHardPlacements,
  starwellHardTrainers,
} from '../../../../content/regions/starwell/trainers/difficulty';
import type { AreaSource } from '../../../../src/contracts/area';
import type { AreaId, FamilyId } from '../../../../src/contracts/ids';
import type { Difficulty, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { TILE_FLAGS, warpAt } from '../../../../src/engine/world/format';
import { checkReachability } from '../../../../src/engine/world/validate';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { CATALOG_FORMS, compileAll, possibleForms, SOURCES } from './_region';

const DIFFS: readonly Difficulty[] = ['casual', 'normal', 'hard', 'master'];
const on = (m: TeamMemberTemplate, d: Difficulty) =>
  m.difficulties === undefined || m.difficulties.includes(d);
const view = (t: TrainerDef, d: Difficulty): TeamMemberTemplate[] => t.team.members.filter((m) => on(m, d));
const byId = new Map(STARWELL_TRAINERS.map((t) => [t.id as string, t]));
const applied = (id: string) => applyDifficultyContent(byId.get(id) as TrainerDef);
const strip = (m: TeamMemberTemplate) => {
  const { difficulties: _, ...rest } = m;
  return rest;
};
const bst = (t: TrainerDef, m: TeamMemberTemplate) =>
  Math.max(
    ...possibleForms(t, m).map(
      (f) => f.base.hp + f.base.atk + f.base.def + f.base.spa + f.base.spd + f.base.spe,
    ),
  );

/** v0.72 sizes on Casual and Normal; v0.76 on Hard (6, 6, 6, 6, 8, 8) and Master (8). */
const SIZE: Readonly<Record<Difficulty, readonly number[]>> = {
  casual: [3, 3, 6, 6, 8, 8],
  normal: [3, 3, 6, 6, 8, 8],
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

describe('Starwell Hard and Master content (not live yet)', () => {
  it('is not live: the region exports today’s teams and trainers', () => {
    expect(STARWELL_DIFFICULTY_CONTENT_LIVE).toBe(false);
    for (const t of STARWELL_TRAINERS) {
      expect(t.difficulties, t.id).toBeUndefined();
      for (const m of t.team.members) expect(m.difficulties, t.id).toBeUndefined();
    }
    const hardIds = new Set(starwellHardTrainers().map((t) => t.id as string));
    for (const t of STARWELL_TRAINERS) expect(hardIds.has(t.id), t.id).toBe(false);
  });

  it('Casual and Normal see exactly the authored team', () => {
    for (const id of Object.keys(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      for (const d of ['casual', 'normal'] as const)
        expect(view(t, d).map(strip), `${id} ${d}`).toEqual(byId.get(id)?.team.members);
    }
  });

  it('masters field 3, 3, 6, 6, 8, 8 on Normal, 6, 6, 6, 6, 8, 8 on Hard and 8 on Master', () => {
    STARWELL_HALL_DEFS.forEach((h, i) => {
      const t = applied(h.hallMasterId);
      for (const d of DIFFS) expect(view(t, d).length, `${h.id} ${d}`).toBe(SIZE[d][i]);
    });
  });

  it('keep the plan members, the hall’s element, catalog forms and no repeated family on every difficulty', () => {
    for (const id of Object.keys(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      const hall = STARWELL_HALL_DEFS.find((h) => h.hallMasterId === t.id);
      for (const d of DIFFS) {
        const fams = view(t, d).map((m) => m.familyId as string);
        expect(new Set(fams).size, `${id} ${d}`).toBe(fams.length);
        for (const f of [t.plan?.lead, ...(t.plan?.winCondition ?? [])].filter((x) => x !== undefined))
          expect(fams, `${id} ${d} plan member ${f}`).toContain(f);
        for (const m of view(t, d))
          for (const f of possibleForms(t, m))
            expect(CATALOG_FORMS.has(f.id), `${id} ${d} ${f.id}`).toBe(true);
        if (hall?.identity) {
          const typed = view(t, d).filter((m) =>
            possibleForms(t, m).every((f) => f.types.includes(hall.identity as never)),
          );
          expect(typed.length * 2, `${id} ${d}`).toBeGreaterThanOrEqual(view(t, d).length);
        }
      }
    }
  });

  it('alternates share a type with the member they replace and are stronger', () => {
    for (const [id, c] of Object.entries(STARWELL_DIFFICULTY_CONTENT)) {
      const t = applied(id);
      for (const fam of Object.keys(c.alternates ?? {})) {
        const i = t.team.members.findIndex((m) => m.familyId === fam);
        const easy = t.team.members[i] as TeamMemberTemplate;
        const hard = t.team.members[i + 1] as TeamMemberTemplate;
        expect(hard.difficulties, `${id} ${fam}`).toEqual(['hard', 'master']);
        const types = (m: TeamMemberTemplate) =>
          new Set(possibleForms(t, m).flatMap((f) => [...f.types] as string[]));
        expect(
          [...types(hard)].some((x) => types(easy).has(x)),
          `${id}: ${fam} → ${hard.familyId}`,
        ).toBe(true);
        expect(bst(t, hard), `${id}: ${fam} → ${hard.familyId}`).toBeGreaterThan(bst(t, easy));
      }
    }
  });

  it('Hard and Master trainers exist only there, stand on open, reachable tiles and keep the region walkable', () => {
    const hard = starwellHardTrainers();
    for (const t of hard) {
      expect(t.difficulties, t.id).toEqual(['hard', 'master']);
      expect(t.team.members).toHaveLength(3);
      for (const m of t.team.members)
        for (const f of possibleForms(t, m)) expect(CATALOG_FORMS.has(f.id), `${t.id} ${f.id}`).toBe(true);
    }
    const placements = [...STARWELL_PLACEMENTS, ...starwellHardPlacements()];
    const sources = new Map(SOURCES);
    for (const p of placements) {
      if (p.npc !== undefined) continue;
      const src = sources.get(p.area as AreaId) as AreaSource;
      sources.set(p.area as AreaId, {
        ...src,
        objects: [
          ...(src.objects ?? []),
          { kind: 'npc', id: `trainer-${p.trainer}`, x: p.x, y: p.y, facing: p.facing },
        ],
      });
    }
    const before = checkReachability(STARWELL_REGION, compileAll());
    const areas = compileAll(sources);
    const after = checkReachability(STARWELL_REGION, areas);
    expect(after.issues).toEqual([]);
    expect([...after.reached.keys()].sort()).toEqual([...before.reached.keys()].sort());
    const taken = new Set(STARWELL_PLACEMENTS.map((p) => `${p.area}:${p.x},${p.y}`));
    for (const p of starwellHardPlacements()) {
      expect(taken.has(`${p.area}:${p.x},${p.y}`), p.trainer).toBe(false);
      const a = areas.get(p.area as AreaId);
      if (!a) throw new Error(p.area);
      expect((a.flags[p.y * a.width + p.x] ?? 0) & TILE_FLAGS.SOLID, p.trainer).toBe(0);
      expect(warpAt(a, p.x, p.y), p.trainer).toBeUndefined();
      const reached = after.reached.get(a.meta.id as AreaId) ?? new Set<number>();
      const beside = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => reached.has((p.y + (dy ?? 0)) * a.width + p.x + (dx ?? 0)));
      expect(beside, `${p.trainer} cannot be reached`).toBe(true);
    }
  });

  it('stay within the repetition ceilings once live (every region’s content as merged)', () => {
    const starwell = [...STARWELL_TRAINERS.map(applyDifficultyContent), ...starwellHardTrainers()];
    const uses = new Map<string, number>();
    const fams = (t: TrainerDef) => new Set(t.team.members.map((m) => m.familyId as string));
    for (const p of regionPacks().values()) {
      const ts = (p.id === 'starwell' ? starwell : p.trainers).filter((t) => t.role !== 'rival');
      for (const t of ts) for (const f of fams(t)) uses.set(f, (uses.get(f) ?? 0) + 1);
    }
    for (const t of starwell)
      for (const f of fams(t)) {
        const cap = (REPETITION_BASELINE.overused as Record<string, number>)[f] ?? FAMILY_TRAINER_CAP;
        expect(uses.get(f) ?? 0, `${f} (${t.id})`).toBeLessThanOrEqual(cap);
      }
    const multi = starwell.filter((t) => t.role !== 'rival' && fams(t).size >= 2);
    const overlapping = multi.filter((a) =>
      multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
    );
    const baseline = (REPETITION_BASELINE.overlapping as Record<string, number>).starwell ?? 0;
    if (process.env.OVDBG) console.log('OV', overlapping.map((t) => t.id).join(' '));
    expect(overlapping.length).toBeLessThanOrEqual(baseline);
    expect(CONTENT.families.has('hauntmite' as FamilyId)).toBe(true);
  });
});
