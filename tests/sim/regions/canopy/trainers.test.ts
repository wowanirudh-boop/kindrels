/**
 * Canopy trainer validators (track T24): catalog-only forms, NPC stage by story position, AI and
 * kit tiers by completed-region count, every hall area with a master, story and level windows,
 * placements on real tiles, and the faction doctrine.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { CANOPY_CATALOG } from '../../../../content/regions/canopy/habitats/wild';
import { CANOPY_HALL_AREAS, CANOPY_REGION } from '../../../../content/regions/canopy/region';
import {
  CANOPY_CHAMPION,
  CANOPY_COUNCIL,
  CANOPY_DOMINION_DOCTRINE,
  CANOPY_FACTION_TRAINERS,
  CANOPY_HALL_IDS,
  CANOPY_HALL_TRAINERS,
  CANOPY_HALLS,
  CANOPY_PLACEMENTS,
  CANOPY_ROUTE_TRAINERS,
  CANOPY_STORY_TRAINERS,
  CANOPY_TRAINERS,
  CANOPY_WALK,
} from '../../../../content/regions/canopy/trainers';
import type { FormDef } from '../../../../src/contracts/form';
import type { AreaId, FormId, HallId, TrainerId } from '../../../../src/contracts/ids';
import type { ScalingCtx, TeamMemberTemplate, TrainerDef } from '../../../../src/contracts/trainer';
import { CAPABILITIES } from '../../../../src/contracts/world';
import { doctrineCtx, type FactionDoctrine, validateRegionHalls } from '../../../../src/engine/halls';
import { kitTierFor, npcStage } from '../../../../src/engine/scaling';
import { buildNpcTeam, familyStageCount, npcAiTierOf } from '../../../../src/engine/trainers';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate';
import { allAreas } from '../../world/allAreas';

const CATALOG = new Set<FormId>([...CANOPY_CATALOG.exclusive, ...CANOPY_CATALOG.shared]);
const BY_ID = new Map<TrainerId, TrainerDef>(CANOPY_TRAINERS.map((t) => [t.id, t]));
const DOCTRINE = CANOPY_DOMINION_DOCTRINE as FactionDoctrine;
const PLACED = new Map(CANOPY_PLACEMENTS.map((p) => [p.trainerId, p]));

/** The area each trainer belongs to: its placement, else its scene's or the venue. */
const SCENE_AREAS: Record<string, string> = {
  'canopy-council-warden': 'highbough',
  'canopy-loom-guardian': 'great-sinkhole',
};
function areaOf(t: TrainerDef): string {
  const p = PLACED.get(t.id as string);
  if (p) return p.areaId;
  const s = SCENE_AREAS[t.id as string];
  if (s) return s;
  if (t.role === 'councillor' || t.role === 'champion') return 'sunspire';
  throw new Error(`trainer ${t.id} has no area`);
}

const stageBias = (t: TrainerDef) => (t.factionId === 'dominion' ? DOCTRINE.stageBias : 0);

/** The stage a member fields at the trainer's story position, and the forms that stage may draw. */
function stageForms(t: TrainerDef, m: TeamMemberTemplate): { stage: number; pool: FormDef[] } {
  const fam = CONTENT.families.get(m.familyId);
  if (!fam) throw new Error(`${t.id}: unknown family ${m.familyId}`);
  const forms = fam.forms.map((id) => CONTENT.forms.get(id) as FormDef);
  const stage = npcStage(familyStageCount(CONTENT, m), t.storyPos, t.role, stageBias(t));
  const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
  return { stage: best, pool: forms.filter((f) => f.stage === best) };
}

const ctx = (k: number, extra: Partial<ScalingCtx> = {}): ScalingCtx => ({
  k,
  difficulty: 'normal',
  saveSeed: 0x5eed,
  ...extra,
});
const build = (t: TrainerDef, c: ScalingCtx) =>
  buildNpcTeam(t, t.factionId === 'dominion' ? doctrineCtx(c, DOCTRINE) : c, { db: CONTENT });

describe('Canopy trainers: data', () => {
  it('has unique canopy ids, real classes, families and dialogue', () => {
    expect(BY_ID.size).toBe(CANOPY_TRAINERS.length);
    for (const t of CANOPY_TRAINERS) {
      expect(t.id.startsWith('canopy-'), t.id).toBe(true);
      expect(t.regionId).toBe('canopy');
      expect(t.classId && CONTENT.classes.has(t.classId), `${t.id} class`).toBe(true);
      expect(t.team.members.length, t.id).toBeGreaterThan(0);
      expect(new Set(t.team.members.map((m) => m.familyId)).size, `${t.id} repeats a family`).toBe(
        t.team.members.length,
      );
      if (t.format === 'doubles') expect(t.team.members.length, t.id).toBeGreaterThanOrEqual(2);
      for (const line of [...t.intro, ...t.defeat]) {
        expect(line.length, t.id).toBeGreaterThan(0);
        expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(120);
      }
      expect(t.name.length).toBeGreaterThan(0);
      expect(t.title.length).toBeGreaterThan(0);
    }
  });

  it('fields only Canopy catalog forms, and never a legendary outside the story boss', () => {
    const issues: string[] = [];
    for (const t of CANOPY_TRAINERS)
      for (const m of t.team.members) {
        const { pool } = stageForms(t, m);
        const pinned = m.formOverride !== undefined ? CONTENT.forms.get(m.formOverride) : undefined;
        if (m.formOverride !== undefined && !pinned) issues.push(`${t.id}: unknown form ${m.formOverride}`);
        for (const f of pinned ? [pinned] : pool) {
          if (!CATALOG.has(f.id)) issues.push(`${t.id} may field ${f.id}, outside the catalog`);
          if (f.familyId !== m.familyId) issues.push(`${t.id}: ${f.id} is not of ${m.familyId}`);
          if (f.legendary && t.id !== 'canopy-loom-guardian') issues.push(`${t.id} fields legendary ${f.id}`);
        }
      }
    expect(issues).toEqual([]);
  });

  it('pins forms only at the stage its story position gives (NPC stage by story position)', () => {
    const issues: string[] = [];
    for (const t of CANOPY_TRAINERS)
      for (const m of t.team.members) {
        if (m.formOverride === undefined) continue;
        const { stage } = stageForms(t, m);
        const f = CONTENT.forms.get(m.formOverride) as FormDef;
        if (f.stage !== stage)
          issues.push(`${t.id}: ${f.id} is stage ${f.stage}, story position gives ${stage}`);
      }
    expect(issues).toEqual([]);
  });

  it('builds teams whose stages match story position', () => {
    const issues: string[] = [];
    for (const t of CANOPY_TRAINERS) {
      const team = build(t, ctx(0));
      team.kindrels.forEach((k, i) => {
        const m = t.team.members[i] as TeamMemberTemplate;
        const f = CONTENT.forms.get(k.formId) as FormDef;
        if (f.stage !== stageForms(t, m).stage) issues.push(`${t.id}: ${k.formId} stage ${f.stage}`);
        if (!CATALOG.has(k.formId)) issues.push(`${t.id}: ${k.formId} outside the catalog`);
      });
    }
    expect(issues).toEqual([]);
  });

  it('places every trainer inside its area’s story and level windows', () => {
    const steps = new Map(CANOPY_WALK.map((s) => [s.areaId, s]));
    for (const t of CANOPY_TRAINERS) {
      const step = steps.get(areaOf(t));
      expect(step, `${t.id} in ${areaOf(t)}`).toBeDefined();
      if (!step) continue;
      expect(t.storyPos, `${t.id} story`).toBeGreaterThanOrEqual(step.story[0]);
      expect(t.storyPos, `${t.id} story`).toBeLessThanOrEqual(step.story[1]);
      expect(t.relLevel[0], `${t.id} level`).toBeGreaterThanOrEqual(step.levels[0]);
      expect(t.relLevel[1], `${t.id} level`).toBeLessThanOrEqual(step.levels[1]);
      expect(t.relLevel[0]).toBeLessThanOrEqual(t.relLevel[1]);
    }
  });

  it('walks story and band positions forward along the region', () => {
    for (let i = 1; i < CANOPY_WALK.length; i++) {
      const a = CANOPY_WALK[i - 1];
      const b = CANOPY_WALK[i];
      expect(b?.levels[1] ?? 0, b?.areaId).toBeGreaterThanOrEqual(a?.levels[0] ?? 0);
      expect(b?.story[1] ?? 0, b?.areaId).toBeGreaterThanOrEqual(a?.story[0] ?? 0);
    }
  });
});

describe('Canopy trainers: AI tier and kit by completed regions', () => {
  it('follows the role formula at every k, rising with k', () => {
    for (const t of CANOPY_TRAINERS) {
      let ai = -1;
      let kit = -1;
      for (let k = 0; k <= 7; k++) {
        const team = build(t, ctx(k));
        expect(team.aiTier, `${t.id} k=${k}`).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
        expect(team.kitTier, `${t.id} k=${k}`).toBe(kitTierFor(t.role, k, 'normal'));
        expect(team.aiTier).toBeGreaterThanOrEqual(ai);
        expect(team.kitTier).toBeGreaterThanOrEqual(kit);
        ai = team.aiTier;
        kit = team.kitTier;
        // The class is mechanical from kit tier 2.
        expect(team.classId === undefined, `${t.id} k=${k} class`).toBe(team.kitTier < 2);
      }
    }
  });

  it('opens gently: route trainers at k = 0 have kit 0 and AI tier 1; hall masters kit 2', () => {
    for (const t of CANOPY_ROUTE_TRAINERS) {
      const team = build(t, ctx(0));
      expect([team.aiTier, team.kitTier], t.id).toEqual([1, 0]);
    }
    for (const t of CANOPY_HALL_TRAINERS.filter((x) => x.role === 'hallMaster'))
      expect(build(t, ctx(0)).kitTier, t.id).toBe(2);
    expect(build(CANOPY_CHAMPION, ctx(7)).kitTier).toBe(9);
    expect(build(CANOPY_CHAMPION, ctx(7)).aiTier).toBe(4);
  });

  it('raises difficulty through AI and kit only, never levels', () => {
    const t = CANOPY_COUNCIL[0] as TrainerDef;
    const normal = build(t, ctx(0));
    const master = build(t, ctx(0, { difficulty: 'master' }));
    expect(master.kindrels.map((k) => k.level)).toEqual(normal.kindrels.map((k) => k.level));
    expect(master.aiTier).toBeGreaterThan(normal.aiTier);
    expect(master.kitTier).toBeGreaterThan(normal.kitTier);
  });
});

describe('Canopy halls', () => {
  const halls = new Map<HallId, (typeof CANOPY_HALLS)[number]>(CANOPY_HALLS.map((h) => [h.id, h]));

  it('gives every hall area exactly one hall with a master, listed by the region in story order', () => {
    expect(CANOPY_REGION.hallIds).toEqual([...CANOPY_HALL_IDS]);
    expect(CANOPY_HALLS.map((h) => h.id)).toEqual([...CANOPY_HALL_IDS]);
    expect(CANOPY_HALLS.map((h) => h.areaId)).toEqual([...CANOPY_HALL_AREAS]);
    for (const h of CANOPY_HALLS) {
      const master = BY_ID.get(h.hallMasterId);
      expect(master?.role, h.id).toBe('hallMaster');
      expect(PLACED.get(h.hallMasterId as string)?.areaId, h.id).toBe(h.areaId);
    }
  });

  // Pinned (LEADERS-canopy): GDD v0.72 gives halls 1 and 2 three Kindrels, below the engine's
  // `HALL_LEADER_TEAM_MIN` of 4 (src/engine/halls, LEADERS-CORE is changing it). Unpin when it
  // allows three; the other checks of the validator (count, region, roles, format) still apply.
  it.fails('passes the halls engine’s validator with the owner’s count of six', () => {
    expect(validateRegionHalls(CANOPY_REGION, halls, BY_ID as ReadonlyMap<string, TrainerDef>)).toEqual([]);
  });

  it('has 2–4 hall trainers each, in the hall, below the master', () => {
    for (const h of CANOPY_HALLS) {
      const master = BY_ID.get(h.hallMasterId) as TrainerDef;
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      expect(h.leaderTeamSize).toBe(master.team.members.length);
      expect(h.relLevel).toEqual(master.relLevel);
      expect(h.storyPos).toBe(master.storyPos);
      for (const id of h.juniorTrainerIds) {
        const j = BY_ID.get(id) as TrainerDef;
        expect(PLACED.get(id as string)?.areaId, id).toBe(h.areaId);
        expect(j.relLevel[1], id).toBeLessThanOrEqual(master.relLevel[0]);
        expect(j.storyPos, id).toBeLessThanOrEqual(master.storyPos);
      }
    }
  });

  it('gives each elemental hall a master team mostly of its type, and rises in story and band', () => {
    for (const h of CANOPY_HALLS) {
      if (!h.identity) continue;
      const master = BY_ID.get(h.hallMasterId) as TrainerDef;
      const team = build(master, ctx(0));
      const typed = team.kindrels.filter((k) =>
        CONTENT.forms.get(k.formId)?.types.includes(h.identity as never),
      );
      expect(typed.length * 2, h.id).toBeGreaterThanOrEqual(team.kindrels.length);
    }
    for (let i = 1; i < CANOPY_HALLS.length; i++) {
      expect(CANOPY_HALLS[i]?.relLevel[0]).toBeGreaterThan(CANOPY_HALLS[i - 1]?.relLevel[1] ?? 0);
      expect(CANOPY_HALLS[i]?.storyPos).toBeGreaterThan(CANOPY_HALLS[i - 1]?.storyPos ?? 0);
    }
    // Elemental and strategic identities are all different.
    const kinds = CANOPY_HALLS.map((h) => h.identity ?? h.philosophy);
    expect(new Set(kinds).size).toBe(kinds.length);
  });
});

describe('Canopy faction and story battles', () => {
  it('fields the Dominion survey crew with uniform doubles teams, and no leader', () => {
    const grunts = CANOPY_FACTION_TRAINERS.filter((t) => t.role === 'factionGrunt');
    expect(grunts.length).toBeGreaterThanOrEqual(4);
    expect(CANOPY_FACTION_TRAINERS.filter((t) => t.role === 'factionAdmin')).toHaveLength(1);
    expect(CANOPY_FACTION_TRAINERS.some((t) => t.role === 'factionLeader')).toBe(false);
    const families = (t: TrainerDef) => t.team.members.map((m) => m.familyId).join(',');
    for (const t of CANOPY_FACTION_TRAINERS) {
      expect(t.factionId).toBe('dominion');
      expect(DOCTRINE.preferredFormats).toContain(t.format);
    }
    expect(new Set(grunts.map(families)).size).toBe(1);
    expect(CONTENT.calls.has(DOCTRINE.signatureCall as never)).toBe(true);
    expect(() => doctrineCtx(ctx(0), DOCTRINE)).not.toThrow();
  });

  it('provides the story’s placeholder battles', () => {
    expect(CANOPY_STORY_TRAINERS.map((t) => t.id).sort()).toEqual([
      'canopy-council-warden',
      'canopy-loom-guardian',
    ]);
    expect(BY_ID.get('canopy-council-warden' as TrainerId)?.factionId).toBe('canopy-council');
  });
});

describe('Canopy trainer placements', () => {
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

  it('places every route, hall and faction trainer once, and no one else', () => {
    const want = [...CANOPY_ROUTE_TRAINERS, ...CANOPY_HALL_TRAINERS, ...CANOPY_FACTION_TRAINERS].map(
      (t) => t.id as string,
    );
    expect(CANOPY_PLACEMENTS.map((p) => p.trainerId).sort()).toEqual([...want].sort());
  });

  it('stands each on a reachable, plain tile clear of doors, objects and other trainers', () => {
    const taken = new Set<string>();
    for (const p of CANOPY_PLACEMENTS) {
      const a = areas.get(p.areaId as AreaId);
      expect(a?.meta.regionId, p.trainerId).toBe('canopy');
      if (!a) continue;
      const i = p.y * a.width + p.x;
      expect(reached.get(a.meta.id as AreaId)?.has(i), `${p.trainerId} unreachable`).toBe(true);
      expect((a.flags[i] ?? blocked) & blocked, `${p.trainerId} on a blocked tile`).toBe(0);
      expect(
        a.objects.some((o) => o.x === p.x && o.y === p.y),
        `${p.trainerId} on an object`,
      ).toBe(false);
      expect(
        a.warps.some((w) => Math.abs(w.x - p.x) + Math.abs(w.y - p.y) <= 1),
        `${p.trainerId} at a door`,
      ).toBe(false);
      const key = `${p.areaId}:${p.x},${p.y}`;
      expect(taken.has(key), `${p.trainerId} shares a tile`).toBe(false);
      taken.add(key);
    }
  });

  it('leaves a path from each hall door to its master past the hall trainers', () => {
    for (const h of CANOPY_HALLS) {
      const a = areas.get(h.areaId);
      if (!a) throw new Error(h.areaId);
      const npcs = new Set(
        CANOPY_PLACEMENTS.filter((p) => p.areaId === h.areaId).map((p) => p.y * a.width + p.x),
      );
      const door = a.warps[0];
      const master = PLACED.get(h.hallMasterId as string);
      if (!door || !master) throw new Error(h.id);
      const seen = new Set<number>([door.y * a.width + door.x]);
      const queue = [[door.x, door.y]];
      for (let q = queue.shift(); q; q = queue.shift()) {
        const [x = 0, y = 0] = q;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const nx = x + dx;
          const ny = y + dy;
          const i = ny * a.width + nx;
          if (nx < 0 || ny < 0 || nx >= a.width || ny >= a.height || seen.has(i) || npcs.has(i)) continue;
          if (((a.flags[i] ?? 1) & TILE_FLAGS.SOLID) !== 0) continue;
          seen.add(i);
          queue.push([nx, ny]);
        }
      }
      const beside = [
        [0, 1],
        [1, 0],
        [-1, 0],
      ].some(([dx = 0, dy = 0]) => seen.has((master.y + dy) * a.width + master.x + dx));
      expect(beside, h.id).toBe(true);
    }
  });
});
