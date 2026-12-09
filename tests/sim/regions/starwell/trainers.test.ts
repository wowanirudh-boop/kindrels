/**
 * Starwell trainer validators (track T24): catalog-only forms, NPC stage by story position,
 * band and story windows per area and hall, AI tier and kit by completed-region count, every
 * hall area with a master, placements that keep the region walkable, faction battles and the
 * championship's data.
 */

import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../../content/_lib/provenance';
import { CONTENT } from '../../../../content/index';
import { STARWELL_HALLS, STARWELL_REGION } from '../../../../content/regions/starwell/region';
import {
  STARWELL_AREA_PROGRESS,
  STARWELL_CHAMPION,
  STARWELL_CHAMPIONSHIP_STORY,
  STARWELL_COUNCIL,
  STARWELL_DOCTRINES,
  STARWELL_ENTRANT_NAMES,
  STARWELL_FACTION_TRAINERS,
  STARWELL_HALL_DEFS,
  STARWELL_HALL_IDS,
  STARWELL_OBSERVATORY_TRAINERS,
  STARWELL_PLACEMENTS,
  STARWELL_RETURNING,
  STARWELL_ROUTE_TRAINERS,
  STARWELL_TRAINER_PROVENANCE,
  STARWELL_TRAINERS,
  trainerIdOf,
} from '../../../../content/regions/starwell/trainers';
import { FACTIONS } from '../../../../content/story/factions';
import type { AreaSource } from '../../../../src/contracts/area';
import { type AreaId, CONTENT_ID_PATTERN, type HallId } from '../../../../src/contracts/ids';
import { DIFFICULTIES, type TrainerDef } from '../../../../src/contracts/trainer';
import { isArchetype } from '../../../../src/engine/ai/profiles';
import { CHAMPIONSHIP_STORY_POS, ENTRANT_ROLE } from '../../../../src/engine/competition';
import { MAX_DOCTRINE_STAGE_BIAS, validateRegionHalls } from '../../../../src/engine/halls';
import { aiTierFor, KIT_UNLOCK, kitTierFor } from '../../../../src/engine/scaling';
import { buildNpcTeam, npcAiTierOf, npcTeamSize, teamOnDifficulty } from '../../../../src/engine/trainers';
import { TILE_FLAGS, warpAt } from '../../../../src/engine/world/format';
import { checkReachability } from '../../../../src/engine/world/validate';
import {
  AREA_OF,
  CATALOG_FORMS,
  compileAll,
  form,
  HALLS_IN_ORDER,
  nextMaster,
  possibleForms,
  SOURCES,
  storyStage,
  TRAINERS,
} from './_region';

const CHAMPIONSHIP = new Set([...STARWELL_COUNCIL, STARWELL_CHAMPION].map((t) => t.id));
const HALL_TRAINER_IDS = new Set(STARWELL_HALL_DEFS.flatMap((h) => [h.hallMasterId, ...h.juniorTrainerIds]));
const LINE_MAX = 120;

describe('Starwell trainer data', () => {
  it('has unique, well-formed ids and a provenance record', () => {
    const ids = STARWELL_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(CONTENT_ID_PATTERN.test(id), id).toBe(true);
      expect(id.startsWith('starwell-'), id).toBe(true);
      expect(CONTENT.trainers.has(id), `${id} collides with a registered trainer`).toBe(false);
    }
    expect(provenanceProblems(STARWELL_TRAINER_PROVENANCE)).toEqual([]);
  });

  it('references only registered families, items, classes and AI profiles', () => {
    for (const t of STARWELL_TRAINERS) {
      expect(t.regionId, t.id).toBe('starwell');
      if (t.classId !== undefined) expect(CONTENT.classes.has(t.classId), `${t.id} ${t.classId}`).toBe(true);
      expect(isArchetype(t.aiProfile), `${t.id} ${t.aiProfile}`).toBe(true);
      // Per difficulty (v0.76: Hard- and Master-only members are authored after the Normal team).
      for (const d of DIFFICULTIES) {
        expect(teamOnDifficulty(t, d).length, `${t.id} ${d}`).toBeGreaterThan(0);
        expect(teamOnDifficulty(t, d).length, `${t.id} ${d}`).toBeLessThanOrEqual(8);
      }
      const fams = t.team.members.map((m) => m.familyId);
      expect(new Set(fams).size, `${t.id} fields a family twice`).toBe(fams.length);
      for (const m of t.team.members) {
        expect(CONTENT.families.has(m.familyId), `${t.id} ${m.familyId}`).toBe(true);
        if (m.heldItem !== undefined)
          expect(CONTENT.items.get(m.heldItem)?.kind, `${t.id} ${m.heldItem}`).toBe('held');
        if (m.formOverride !== undefined)
          expect(form(m.formOverride).familyId, `${t.id} ${m.formOverride}`).toBe(m.familyId);
      }
      const held = t.team.members.flatMap((m) => (m.heldItem ? [m.heldItem] : []));
      expect(new Set(held).size, `${t.id} repeats a held item`).toBe(held.length);
    }
  });

  it('has short intro and defeat lines', () => {
    for (const t of STARWELL_TRAINERS)
      for (const line of [...t.intro, ...t.defeat]) {
        expect(line.length, t.id).toBeGreaterThan(0);
        expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(LINE_MAX);
      }
  });
});

describe('Starwell teams use catalog forms at their story stage', () => {
  it('fields only Starwell catalog forms, never a legendary, whatever branch is drawn', () => {
    const problems: string[] = [];
    for (const t of STARWELL_TRAINERS)
      for (const m of t.team.members)
        for (const f of possibleForms(t, m)) {
          if (!CATALOG_FORMS.has(f.id)) problems.push(`${t.id}: ${f.id} is not in the Starwell catalog`);
          if (f.legendary) problems.push(`${t.id}: ${f.id} is legendary`);
        }
    expect(problems).toEqual([]);
  });

  it('pins no form beyond the stage its story position allows (no early evolution)', () => {
    for (const t of STARWELL_TRAINERS)
      for (const m of t.team.members)
        if (m.formOverride !== undefined)
          expect(form(m.formOverride).stage, `${t.id} ${m.formOverride}`).toBeLessThanOrEqual(
            storyStage(t, m),
          );
  });

  it('gives every placed trainer a story position and band inside its area’s window', () => {
    for (const t of [
      ...STARWELL_ROUTE_TRAINERS,
      ...STARWELL_OBSERVATORY_TRAINERS,
      ...STARWELL_FACTION_TRAINERS,
    ]) {
      const area = AREA_OF.get(t.id) as keyof typeof STARWELL_AREA_PROGRESS | undefined;
      expect(area, t.id).toBeDefined();
      const w = STARWELL_AREA_PROGRESS[area as keyof typeof STARWELL_AREA_PROGRESS];
      expect(w, `${t.id} in ${area}`).toBeDefined();
      expect(t.storyPos, t.id).toBeGreaterThanOrEqual(w.story[0]);
      expect(t.storyPos, t.id).toBeLessThanOrEqual(w.story[1]);
      expect(t.relLevel[0], t.id).toBeGreaterThanOrEqual(w.band[0]);
      expect(t.relLevel[1], t.id).toBeLessThanOrEqual(w.band[1]);
    }
  });

  it('keeps every field trainer below the next hall master', () => {
    for (const t of [
      ...STARWELL_ROUTE_TRAINERS,
      ...STARWELL_OBSERVATORY_TRAINERS,
      ...STARWELL_FACTION_TRAINERS,
    ]) {
      const next = nextMaster(t.storyPos);
      if (next) expect(t.relLevel[1], `${t.id} vs ${next.id}`).toBeLessThan(next.relLevel[0]);
    }
  });

  it('puts the halls, the High Council and the champion in rising order', () => {
    const masters = HALLS_IN_ORDER.map((h) => h.master);
    for (let i = 1; i < masters.length; i++) {
      const [a, b] = [masters[i - 1] as TrainerDef, masters[i] as TrainerDef];
      expect(b.storyPos).toBeGreaterThan(a.storyPos);
      expect(b.relLevel[0]).toBeGreaterThan(a.relLevel[1]);
    }
    for (const h of HALLS_IN_ORDER) {
      expect(h.master.storyPos).toBe(h.story);
      for (const id of h.def.juniorTrainerIds) {
        const j = TRAINERS.get(id) as TrainerDef;
        expect(j.storyPos, id).toBe(h.story);
        expect(j.relLevel[1], id).toBeLessThan(h.master.relLevel[0]);
      }
    }
    expect(STARWELL_COUNCIL.map((c) => c.relLevel[0])).toEqual([960, 970, 980, 990]);
    for (const c of STARWELL_COUNCIL) {
      expect(c.role).toBe('councillor');
      expect(c.storyPos).toBe(STARWELL_CHAMPIONSHIP_STORY);
    }
    expect(STARWELL_CHAMPION.role).toBe('champion');
    expect(STARWELL_CHAMPION.relLevel).toEqual([930, 930]); // ruling P6 (T25c)
    const last = masters[masters.length - 1] as TrainerDef;
    expect(last.relLevel[1]).toBeLessThan(800); // below the bracket's D entrants (0.80)
  });
});

describe('Starwell AI tier and kit by completed regions', () => {
  const ctx = (k: number, difficulty: (typeof DIFFICULTIES)[number] = 'normal') => ({
    k,
    difficulty,
    saveSeed: 20261207,
  });

  it('builds every team with the formula’s AI tier and kit at every k and difficulty', () => {
    for (const t of STARWELL_TRAINERS)
      for (const k of [0, 1, 2, 3, 4, 5, 6, 7])
        for (const d of DIFFICULTIES) {
          if (d !== 'normal' && k !== 0 && k !== 7) continue;
          const team = buildNpcTeam(t, ctx(k, d), { db: CONTENT });
          expect(team.aiTier, `${t.id} k=${k} ${d}`).toBe(npcAiTierOf(t, { k, difficulty: d }));
          expect(team.kitTier, `${t.id} k=${k} ${d}`).toBe(kitTierFor(t.role, k, d));
          const fielded = { ...t, team: { ...t.team, members: teamOnDifficulty(t, d) } };
          expect(team.kindrels).toHaveLength(npcTeamSize(fielded, { k, difficulty: d }));
        }
  });

  it('holds back kit the tier has not unlocked', () => {
    for (const t of STARWELL_TRAINERS)
      for (const k of [0, 7]) {
        const team = buildNpcTeam(t, ctx(k), { db: CONTENT });
        const held = team.kindrels.filter((x) => x.heldItem !== undefined).length;
        if (team.kitTier < KIT_UNLOCK.heldItems) expect(held, `${t.id} k=${k}`).toBe(0);
        if (team.kitTier < KIT_UNLOCK.classPerks) expect(team.classId, `${t.id} k=${k}`).toBeUndefined();
        else expect(team.classId, `${t.id} k=${k}`).toBe(t.classId);
        if (team.kitTier < KIT_UNLOCK.basicCalls) expect(team.callIds, `${t.id} k=${k}`).toEqual([]);
      }
  });

  it('gives route trainers kit 0 and AI tier 1 in a first region, and hall masters their class', () => {
    for (const t of STARWELL_ROUTE_TRAINERS) {
      expect(kitTierFor(t.role, 0, 'normal')).toBe(0);
      expect(aiTierFor(t.role, 0, 'normal')).toBe(1);
    }
    for (const h of HALLS_IN_ORDER) {
      expect(h.master.classId, h.master.id).toBeDefined();
      expect(buildNpcTeam(h.master, ctx(0), { db: CONTENT }).classId).toBe(h.master.classId);
    }
  });
});

describe('Starwell halls', () => {
  it('gives every hall area a hall with a master standing in it', () => {
    expect(STARWELL_HALL_DEFS).toHaveLength(STARWELL_HALLS.length);
    for (const building of STARWELL_HALLS) {
      const h = STARWELL_HALL_DEFS.find((d) => d.areaId === building.area);
      expect(h, building.area).toBeDefined();
      const master = TRAINERS.get(h?.hallMasterId as never);
      expect(master?.role, building.area).toBe('hallMaster');
      expect(AREA_OF.get(master?.id as never), building.area).toBe(building.area);
      for (const j of h?.juniorTrainerIds ?? []) expect(AREA_OF.get(j), j).toBe(building.area);
    }
  });

  it('passes the hall engine’s checks with the hall ids in story order', () => {
    const region = { ...STARWELL_REGION, hallIds: [...STARWELL_HALL_IDS] as HallId[] };
    const halls = new Map(STARWELL_HALL_DEFS.map((h) => [h.id, h]));
    expect(validateRegionHalls(region, halls, TRAINERS)).toEqual([]);
    for (const h of STARWELL_HALL_DEFS) {
      expect(h.regionId).toBe('starwell');
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      expect(h.leaderTeamSize).toBe(
        teamOnDifficulty(TRAINERS.get(h.hallMasterId) as TrainerDef, 'normal').length,
      );
      expect(h.relLevel).toEqual(TRAINERS.get(h.hallMasterId)?.relLevel);
    }
    expect(new Set(STARWELL_HALL_DEFS.map((h) => h.crestId)).size).toBe(6);
  });

  it('differs by element (four halls) and by strategy (two)', () => {
    const elemental = STARWELL_HALL_DEFS.filter((h) => h.identity !== undefined);
    expect(elemental.map((h) => h.identity).sort()).toEqual(['astra', 'fire', 'rock', 'water']);
    // Each elemental master's team leans to its identity: at least half the base forms carry it.
    for (const h of elemental) {
      const master = TRAINERS.get(h.hallMasterId) as TrainerDef;
      const typed = master.team.members.filter((m) =>
        possibleForms(master, m).every((f) => f.types.includes(h.identity as never)),
      );
      expect(typed.length * 2, h.id).toBeGreaterThanOrEqual(master.team.members.length);
    }
  });
});

describe('Starwell placements', () => {
  it('places every field and hall trainer exactly once, and no championship trainer', () => {
    const placed = STARWELL_PLACEMENTS.map((p) => trainerIdOf(p.trainer));
    expect(new Set(placed).size).toBe(placed.length);
    const want = STARWELL_TRAINERS.filter((t) => !CHAMPIONSHIP.has(t.id)).map((t) => t.id);
    expect([...placed].sort()).toEqual([...want].sort());
    for (const id of HALL_TRAINER_IDS) expect(AREA_OF.get(id)?.endsWith('-hall'), id).toBe(true);
  });

  it('keeps the whole region reachable with every trainer standing in place, and each one talkable', () => {
    const sources = new Map(SOURCES);
    for (const p of STARWELL_PLACEMENTS) {
      const src = sources.get(p.area as AreaId) as AreaSource;
      expect(src, p.area).toBeDefined();
      if (p.npc !== undefined) {
        const o = src.objects?.find((x) => x.id === p.npc);
        expect(o?.kind, p.trainer).toBe('npc');
        expect([o?.x, o?.y], p.trainer).toEqual([p.x, p.y]);
        continue;
      }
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
    for (const p of STARWELL_PLACEMENTS) {
      const a = areas.get(p.area as AreaId);
      if (!a) throw new Error(p.area);
      const flags = a.flags[p.y * a.width + p.x] ?? 0;
      expect(flags & TILE_FLAGS.SOLID, p.trainer).toBe(0);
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
});

describe('Starwell faction battles', () => {
  it('belong to the region’s local factions, with doctrines the engine accepts', () => {
    const local = new Set(FACTIONS.filter((f) => f.home === 'starwell').map((f) => f.id as string));
    expect([...local].sort()).toEqual(['claim-company', 'observatory']);
    for (const t of [...STARWELL_FACTION_TRAINERS, ...STARWELL_OBSERVATORY_TRAINERS])
      expect(local.has(t.factionId as string), t.id).toBe(true);
    for (const t of STARWELL_FACTION_TRAINERS)
      expect(['factionGrunt', 'factionAdmin', 'factionLeader']).toContain(t.role);
    for (const d of STARWELL_DOCTRINES) {
      expect(local.has(d.factionId), d.factionId).toBe(true);
      expect(Math.abs(d.stageBias)).toBeLessThanOrEqual(MAX_DOCTRINE_STAGE_BIAS);
      if (d.signatureCall) expect(CONTENT.calls.has(d.signatureCall), d.signatureCall).toBe(true);
    }
  });

  it('match the economy’s expected counts for a region (10 grunts, 2 admins, 1 leader)', () => {
    const count = (r: string) => STARWELL_FACTION_TRAINERS.filter((t) => t.role === r).length;
    expect([count('factionGrunt'), count('factionAdmin'), count('factionLeader')]).toEqual([10, 2, 1]);
    expect(STARWELL_FACTION_TRAINERS.some((t) => t.format === 'doubles')).toBe(true);
  });
});

describe('Starwell championship data', () => {
  it('names returning trainers from the region’s routes and halls, and enough culture names', () => {
    expect(STARWELL_RETURNING.length).toBeGreaterThanOrEqual(10);
    for (const r of STARWELL_RETURNING) {
      const t = TRAINERS.get(r.trainerId);
      expect(t?.role, r.trainerId).toBe('route');
      expect(['D', 'C', 'B']).toContain(r.tier);
    }
    expect(new Set(STARWELL_ENTRANT_NAMES).size).toBe(STARWELL_ENTRANT_NAMES.length);
    expect(STARWELL_ENTRANT_NAMES.length).toBeGreaterThanOrEqual(50);
    const used = new Set(STARWELL_TRAINERS.map((t) => t.name));
    for (const n of STARWELL_ENTRANT_NAMES) expect(used.has(n), n).toBe(false);
  });

  it('returns trainers whose teams stay in the catalog at the championship’s story position', () => {
    for (const r of STARWELL_RETURNING) {
      const t = TRAINERS.get(r.trainerId) as TrainerDef;
      const asEntrant = { ...t, role: ENTRANT_ROLE[r.tier], storyPos: CHAMPIONSHIP_STORY_POS };
      for (const m of t.team.members)
        for (const f of possibleForms(asEntrant, m))
          expect(CATALOG_FORMS.has(f.id), `${t.id} ${f.id}`).toBe(true);
    }
  });

  it('has a four-member High Council and a champion with full teams', () => {
    expect(STARWELL_COUNCIL).toHaveLength(4);
    for (const c of STARWELL_COUNCIL) expect(c.team.members.length).toBeGreaterThanOrEqual(6);
    expect(teamOnDifficulty(STARWELL_CHAMPION, 'normal')).toHaveLength(6); // ruling P6 (T25c)
  });
});
