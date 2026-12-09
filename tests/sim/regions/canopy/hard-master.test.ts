/**
 * Canopy's Hard and Master content (owner decision GDD v0.76; track LEADERS-canopy), checked
 * difficulty by difficulty before track DIFFICULTY wires `difficulties` into the engine. The
 * data is staged in `content/regions/canopy/trainers/hardMaster.ts` and not yet read by the game.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CANOPY_CATALOG } from '../../../../content/regions/canopy/habitats/wild';
import {
  CANOPY_CHAMPION,
  CANOPY_FACTION_TRAINERS,
  CANOPY_HALL_TRAINERS,
  CANOPY_HALLS,
  CANOPY_PLACEMENTS,
  CANOPY_WALK,
} from '../../../../content/regions/canopy/trainers';
import {
  CANOPY_HARD_MASTER_PLACEMENTS,
  CANOPY_HARD_MASTER_ROUTE,
  CANOPY_HARD_MASTER_ROUTE_HALL,
  CANOPY_HARD_MASTER_SPECS,
  CANOPY_HARD_MASTER_TEAMS,
  membersOn,
} from '../../../../content/regions/canopy/trainers/hardMaster';
import { bandFor } from '../../../../src/contracts/bands';
import type { FormDef } from '../../../../src/contracts/form';
import type { AreaId, FormId } from '../../../../src/contracts/ids';
import { DIFFICULTIES, type Difficulty, type TrainerDef } from '../../../../src/contracts/trainer';
import { CAPABILITIES } from '../../../../src/contracts/world';
import { buildNpcTeam } from '../../../../src/engine/trainers';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate';
import { regionPacks } from '../../../../src/game/campaign/regions';
import { FAMILY_TRAINER_CAP, TEAM_OVERLAP_FLAG, teamOverlap } from '../../trainers/repetition';
import { REPETITION_BASELINE } from '../../trainers/repetitionBaseline';
import { allAreas } from '../../world/allAreas';

const CATALOG = new Set<FormId>([...CANOPY_CATALOG.exclusive, ...CANOPY_CATALOG.shared]);
const MASTERS = CANOPY_HALLS.map(
  (h) => CANOPY_HALL_TRAINERS.find((t) => t.id === h.hallMasterId) as TrainerDef,
);
const CHIEF = CANOPY_FACTION_TRAINERS.find((t) => t.role === 'factionAdmin') as TrainerDef;
const LEADERS: readonly TrainerDef[] = [...MASTERS, CHIEF, CANOPY_CHAMPION];
/** Hard and Master sizes for a standard region's halls (v0.76, provisional). */
const SIZE: Readonly<Record<'hard' | 'master', readonly number[]>> = {
  hard: [6, 6, 6, 6, 8, 8],
  master: [8, 8, 8, 8, 8, 8],
};

const strip = ({ difficulties: _d, ...rest }: TrainerDef['team']['members'][number]) => rest;
/** The leader as the wiring will field it on difficulty `d`. */
const on = (t: TrainerDef, d: Difficulty): TrainerDef => ({
  ...t,
  team: { ...t.team, members: membersOn(CANOPY_HARD_MASTER_TEAMS[t.id] ?? t.team.members, d) },
});
const build = (t: TrainerDef, d: Difficulty, k = 1) =>
  buildNpcTeam(t, { k, band: bandFor(k), difficulty: d, saveSeed: 1 }, { db: CONTENT, firstLegCut: false });
const total = (f: FormDef) => f.base.hp + f.base.atk + f.base.def + f.base.spa + f.base.spd + f.base.spe;

describe('Canopy Hard and Master: leaders', () => {
  it('leaves Casual and Normal exactly as authored', () => {
    for (const t of LEADERS)
      for (const d of ['casual', 'normal'] as const)
        expect(on(t, d).team.members.map(strip), `${t.id} ${d}`).toEqual(t.team.members.map(strip));
  });

  it('reaches the Hard and Master sizes at every hall, outside the eased first leg', () => {
    for (const [i, t] of MASTERS.entries())
      for (const d of ['hard', 'master'] as const)
        expect(build(on(t, d), d).kindrels.length, `${t.id} ${d}`).toBe(SIZE[d][i]);
    for (const t of [CHIEF, CANOPY_CHAMPION])
      for (const d of ['hard', 'master'] as const)
        expect(on(t, d).team.members.length, `${t.id} ${d}`).toBe(t.team.members.length);
  });

  it('keeps every plan member (lead, win condition, pinned pieces) on every difficulty', () => {
    for (const t of LEADERS) {
      const core = new Set<string>([
        ...(t.plan?.lead ? [t.plan.lead] : []),
        ...(t.plan?.winCondition ?? []),
        ...t.team.members.filter((x) => x.moves).map((x) => x.familyId),
      ]);
      for (const f of Object.keys(CANOPY_HARD_MASTER_SPECS[t.id]?.alternates ?? {}))
        expect(core.has(f), `${t.id} swaps plan member ${f}`).toBe(false);
      for (const d of DIFFICULTIES) {
        const fams = new Set(on(t, d).team.members.map((x) => x.familyId as string));
        for (const f of core) expect(fams.has(f), `${t.id} ${d} keeps ${f}`).toBe(true);
      }
    }
  });

  it('gives every leader but one at least one stronger alternate, and says why for the other', () => {
    for (const t of LEADERS) {
      const spec = CANOPY_HARD_MASTER_SPECS[t.id];
      expect(spec, t.id).toBeDefined();
      const alts = Object.keys(spec?.alternates ?? {});
      if (alts.length === 0) expect(spec?.noAlternate?.length ?? 0, t.id).toBeGreaterThan(0);
      expect(alts.length, t.id).toBeLessThanOrEqual(3);
      const normal = build(on(t, 'normal'), 'normal', 4).kindrels;
      const hard = build(on(t, 'hard'), 'hard', 4).kindrels;
      for (const f of alts) {
        const before = normal.find((k) => CONTENT.forms.get(k.formId)?.familyId === f);
        const altFam = spec?.alternates[f]?.familyId;
        const after = hard.find((k) => CONTENT.forms.get(k.formId)?.familyId === altFam);
        expect(before && after, `${t.id} ${f} → ${altFam}`).toBeTruthy();
        if (!before || !after) continue;
        expect(
          total(CONTENT.forms.get(after.formId) as FormDef),
          `${t.id}: ${after.formId} stronger than ${before.formId}`,
        ).toBeGreaterThan(total(CONTENT.forms.get(before.formId) as FormDef));
      }
    }
  });

  it('fields only catalog forms, no legendary, distinct families and the hall’s type on every difficulty', () => {
    const issues: string[] = [];
    for (const t of [...LEADERS, ...CANOPY_HARD_MASTER_ROUTE])
      for (const d of DIFFICULTIES) {
        const def = CANOPY_HARD_MASTER_ROUTE.includes(t) ? t : on(t, d);
        if (def.difficulties && !def.difficulties.includes(d)) continue;
        const fams = def.team.members.map((x) => x.familyId);
        if (new Set(fams).size !== fams.length) issues.push(`${t.id} ${d}: repeats a family`);
        for (const k of build(def, d, 4).kindrels) {
          const f = CONTENT.forms.get(k.formId) as FormDef;
          if (!CATALOG.has(f.id)) issues.push(`${t.id} ${d}: ${f.id} outside the catalog`);
          if (f.legendary) issues.push(`${t.id} ${d}: legendary ${f.id}`);
        }
      }
    for (const h of CANOPY_HALLS) {
      if (!h.identity) continue;
      const t = MASTERS.find((x) => x.id === h.hallMasterId) as TrainerDef;
      for (const d of ['hard', 'master'] as const) {
        const ks = build(on(t, d), d, 4).kindrels;
        const typed = ks.filter((k) => CONTENT.forms.get(k.formId)?.types.includes(h.identity as never));
        expect(typed.length * 2, `${h.id} ${d}`).toBeGreaterThanOrEqual(ks.length);
      }
    }
    expect(issues).toEqual([]);
  });
});

describe('Canopy Hard and Master: repetition on every difficulty', () => {
  for (const d of ['hard', 'master'] as const)
    it(`${d}: no family over its baseline, Canopy's overlap at or under its baseline`, () => {
      const canopyIds = new Set([...LEADERS.map((t) => t.id as string)]);
      const uses = new Map<string, number>();
      let canopy: TrainerDef[] = [];
      for (const pack of regionPacks().values()) {
        let ts = pack.trainers.filter((t) => t.role !== 'rival');
        if (pack.id === 'canopy') {
          ts = [...ts.map((t) => (canopyIds.has(t.id) ? on(t, d) : t)), ...CANOPY_HARD_MASTER_ROUTE];
          canopy = ts;
        }
        for (const t of ts)
          for (const f of new Set(t.team.members.map((x) => x.familyId as string)))
            uses.set(f, (uses.get(f) ?? 0) + 1);
      }
      const canopyFams = new Set(canopy.flatMap((t) => t.team.members.map((x) => x.familyId as string)));
      for (const f of canopyFams) {
        const cap = REPETITION_BASELINE.overused[f] ?? FAMILY_TRAINER_CAP;
        expect(uses.get(f) ?? 0, `${d}: ${f}`).toBeLessThanOrEqual(cap);
      }
      const multi = canopy.filter((t) => new Set(t.team.members.map((x) => x.familyId)).size >= 2);
      const overlapping = multi.filter((a) =>
        multi.some((b) => b.id !== a.id && teamOverlap(a, b) >= TEAM_OVERLAP_FLAG),
      );
      expect(overlapping.length).toBeLessThanOrEqual(REPETITION_BASELINE.overlapping.canopy ?? 0);
    });
});

describe('Canopy Hard and Master: added trainers', () => {
  const steps = new Map(CANOPY_WALK.map((s) => [s.areaId, s]));
  const halls = new Map(CANOPY_HALLS.map((h) => [h.id as string, h]));

  it('exist on Hard and Master only, with three Kindrels, inside their area’s windows, before their hall', () => {
    for (const t of CANOPY_HARD_MASTER_ROUTE) {
      expect(t.difficulties, t.id).toEqual(['hard', 'master']);
      expect(t.role, t.id).toBe('route');
      expect(t.team.members, t.id).toHaveLength(3);
      const p = CANOPY_HARD_MASTER_PLACEMENTS.find((x) => x.trainerId === t.id);
      const step = p ? steps.get(p.areaId) : undefined;
      expect(step, t.id).toBeDefined();
      if (!step) continue;
      expect(t.storyPos).toBeGreaterThanOrEqual(step.story[0]);
      expect(t.storyPos).toBeLessThanOrEqual(step.story[1]);
      expect(t.relLevel[0]).toBeGreaterThanOrEqual(step.levels[0]);
      expect(t.relLevel[1]).toBeLessThanOrEqual(step.levels[1]);
      const hall = halls.get(CANOPY_HARD_MASTER_ROUTE_HALL[t.id] ?? '');
      expect(hall, t.id).toBeDefined();
      expect(t.storyPos, t.id).toBeLessThan(hall?.storyPos ?? 0);
      expect(t.relLevel[1], t.id).toBeLessThanOrEqual(hall?.relLevel[0] ?? 0);
    }
  });

  it('stand on reachable, plain tiles clear of doors, objects and every other trainer', () => {
    const areas = allAreas();
    const campus = areas.get('campus' as AreaId);
    if (!campus) throw new Error('no campus');
    const reached = floodFill(
      { areaId: campus.meta.id as AreaId, x: campus.spawn.x, y: campus.spawn.y },
      areas,
      new Set(CAPABILITIES),
      () => true,
    );
    const blocked =
      TILE_FLAGS.SOLID |
      TILE_FLAGS.WATER |
      TILE_FLAGS.ENCOUNTER |
      TILE_FLAGS.CLIMB |
      TILE_FLAGS.DIG |
      TILE_FLAGS.LEDGE_N |
      TILE_FLAGS.LEDGE_E |
      TILE_FLAGS.LEDGE_S |
      TILE_FLAGS.LEDGE_W;
    const taken = new Set(CANOPY_PLACEMENTS.map((p) => `${p.areaId}:${p.x},${p.y}`));
    for (const p of CANOPY_HARD_MASTER_PLACEMENTS) {
      const a = areas.get(p.areaId as AreaId);
      expect(a?.meta.regionId, p.trainerId).toBe('canopy');
      if (!a) continue;
      const i = p.y * a.width + p.x;
      expect(reached.get(a.meta.id as AreaId)?.has(i), `${p.trainerId} unreachable`).toBe(true);
      expect((a.flags[i] ?? blocked) & blocked, `${p.trainerId} blocked`).toBe(0);
      expect(
        a.objects.some((o) => o.x === p.x && o.y === p.y),
        `${p.trainerId} on an object`,
      ).toBe(false);
      expect(
        a.warps.some((w) => Math.abs(w.x - p.x) + Math.abs(w.y - p.y) <= 1),
        `${p.trainerId} at a door`,
      ).toBe(false);
      expect(taken.has(`${p.areaId}:${p.x},${p.y}`), `${p.trainerId} shares a tile`).toBe(false);
      taken.add(`${p.areaId}:${p.x},${p.y}`);
    }
    expect(CANOPY_HARD_MASTER_PLACEMENTS.map((p) => p.trainerId).sort()).toEqual(
      CANOPY_HARD_MASTER_ROUTE.map((t) => t.id as string).sort(),
    );
  });
});
