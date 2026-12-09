/**
 * Iron Capital trainers (track T24): catalog-only teams, NPC stage by story position, AI tier
 * and kit by completed-region count, a master for every hall area, placements on walkable and
 * non-blocking tiles, faction battles, and the championship's roster inputs.
 */

import { describe, expect, it } from 'vitest';
import { IRON_CAPITAL_CATALOG } from '../../../../content/regions/iron-capital/habitats/catalog';
import {
  DOMINION_DOCTRINE,
  fieldedOn,
  IRON_CAPITAL_CHAMPION,
  IRON_CAPITAL_CHAMPION_ID,
  IRON_CAPITAL_COUNCIL_IDS,
  IRON_CAPITAL_COUNCIL_TRAINERS,
  IRON_CAPITAL_ENTRANT_NAMES,
  IRON_CAPITAL_FACTION_BATTLES,
  IRON_CAPITAL_FACTION_TRAINERS,
  IRON_CAPITAL_HALL_DEFS,
  IRON_CAPITAL_HALL_EXTRAS,
  IRON_CAPITAL_HALL_TRAINERS,
  IRON_CAPITAL_RETURNING,
  IRON_CAPITAL_ROSTER_FAMILIES,
  IRON_CAPITAL_ROUTE_TRAINERS,
  IRON_CAPITAL_TRAINER_AREAS,
  IRON_CAPITAL_TRAINER_SPOTS,
  IRON_CAPITAL_TRAINERS,
} from '../../../../content/regions/iron-capital/trainers';
import { IRON_CAPITAL_HOOKS } from '../../../../content/regions/iron-capital/world/scripts';
import { TILE_FLAGS } from '../../../../src/contracts/area';
import { bandFor } from '../../../../src/contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  CONTENT_ID_PATTERN,
  type FamilyId,
  type FormId,
  type HallId,
  type TrainerId,
  type TypeId,
} from '../../../../src/contracts/ids';
import { DIFFICULTIES, type TrainerDef } from '../../../../src/contracts/trainer';
import { createChampionship, generateEntrants, validateRoster } from '../../../../src/engine/competition';
import { prizeFor } from '../../../../src/engine/economy';
import { doctrineCtx, expectedHallCount, validateRegionHalls } from '../../../../src/engine/halls';
import { KIT_UNLOCK, kitTierFor, npcStage } from '../../../../src/engine/scaling';
import { buildNpcTeam, npcAiTierOf } from '../../../../src/engine/trainers';
import type { CompiledArea } from '../../../../src/engine/world/format';
import { checkReachability } from '../../../../src/engine/world/validate';
import { compiledAreas, DB, REGION } from './fixtures';

const inCatalog = new Set<FormId>([...IRON_CAPITAL_CATALOG.exclusive, ...IRON_CAPITAL_CATALOG.shared]);
const byId = new Map<TrainerId, TrainerDef>(IRON_CAPITAL_TRAINERS.map((t) => [t.id, t]));
const AREAS = compiledAreas();
const K_FIRST_VISIT = 5 + ADVANCED_REGION_IDS.indexOf('iron-capital');

/** Stage bias a trainer's battle applies (faction battles with the Ascendancy's method). */
const biasOf = new Map<TrainerId, number>();
for (const b of IRON_CAPITAL_FACTION_BATTLES) for (const id of b.trainerIds) biasOf.set(id, b.stageBias);

const formsOf = (familyId: FamilyId) =>
  (DB.families.get(familyId)?.forms ?? []).map((id) => DB.forms.get(id)).filter((f) => f !== undefined);
const stagesOf = (familyId: FamilyId) => Math.max(...formsOf(familyId).map((f) => f.stage));

describe('Iron Capital trainers: data', () => {
  it('have distinct, well-formed ids and short dialogue', () => {
    const ids = IRON_CAPITAL_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of IRON_CAPITAL_TRAINERS) {
      expect(CONTENT_ID_PATTERN.test(t.id), t.id).toBe(true);
      expect(t.regionId).toBe('iron-capital');
      // Each difficulty's team (v0.76: a Hard and Master alternate replaces its twin).
      for (const d of DIFFICULTIES) {
        const n = fieldedOn(t, d).team.members.length;
        expect(n, `${t.id} ${d}`).toBeGreaterThan(0);
        expect(n, `${t.id} ${d}`).toBeLessThanOrEqual(8);
        if (t.format === 'doubles') expect(n, `${t.id} ${d}`).toBeGreaterThanOrEqual(2);
      }
      for (const line of [...t.intro, ...t.defeat]) {
        expect(line.length, `${t.id}: ${line}`).toBeGreaterThan(0);
        expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(110);
      }
      if (t.classId !== undefined) expect(DB.classes.has(t.classId), `${t.id} ${t.classId}`).toBe(true);
      expect(t.relLevel[0]).toBeLessThanOrEqual(t.relLevel[1]);
    }
  });

  it('field only the region’s catalog forms, whatever stage or branch the engine picks', () => {
    const outside: string[] = [];
    for (const t of IRON_CAPITAL_TRAINERS) {
      const fams = t.team.members.map((m) => m.familyId);
      expect(new Set(fams).size, `${t.id} repeats a family`).toBe(fams.length);
      for (const m of t.team.members) {
        expect(DB.families.has(m.familyId), `${t.id}: ${m.familyId}`).toBe(true);
        const stage = npcStage(stagesOf(m.familyId), t.storyPos, t.role, biasOf.get(t.id) ?? 0);
        const forms = formsOf(m.familyId);
        const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
        const pool = m.formOverride
          ? forms.filter((f) => f.id === m.formOverride)
          : forms.filter((f) => f.stage === best);
        expect(pool.length, `${t.id}: ${m.familyId}`).toBeGreaterThan(0);
        for (const f of pool) if (!inCatalog.has(f.id)) outside.push(`${t.id}: ${m.familyId} → ${f.id}`);
        expect(DB.forms.get(pool[0]?.id as FormId)?.legendary ?? false, `${t.id}: legendary`).toBe(false);
      }
    }
    expect(outside).toEqual([]);
  });

  it('pin a branch form only at the stage the story position gives (the stage rule holds)', () => {
    for (const t of IRON_CAPITAL_TRAINERS)
      for (const m of t.team.members) {
        if (m.formOverride === undefined) continue;
        const f = DB.forms.get(m.formOverride);
        expect(f?.familyId, `${t.id}: ${m.formOverride}`).toBe(m.familyId);
        expect(f?.stage, `${t.id}: ${m.formOverride}`).toBe(
          npcStage(stagesOf(m.familyId), t.storyPos, t.role, biasOf.get(t.id) ?? 0),
        );
      }
  });

  it('pay a prize at every advanced position (T28)', () => {
    for (const t of IRON_CAPITAL_TRAINERS)
      for (const k of [5, 6, 7]) expect(prizeFor(t, { k }), t.id).toBeGreaterThan(0);
  });
});

describe('Iron Capital trainers: story position', () => {
  it('climbs along the walk: areas, halls and faction battles in story order', () => {
    const s = IRON_CAPITAL_TRAINER_AREAS.map((a) => a.s);
    expect(s).toEqual([...s].sort((a, b) => a - b));
    const rel = IRON_CAPITAL_TRAINER_AREAS.map((a) => a.rel[0]);
    // Band positions climb too, except where the walk returns to an early, easy town.
    for (let i = 1; i < rel.length; i++)
      expect((rel[i] ?? 0) - (rel[i - 1] ?? 0), IRON_CAPITAL_TRAINER_AREAS[i]?.area).toBeGreaterThanOrEqual(
        -50,
      );
    const hs = IRON_CAPITAL_HALL_DEFS.map((h) => h.storyPos);
    expect(hs).toEqual([...hs].sort((a, b) => a - b));
    const fs = IRON_CAPITAL_FACTION_BATTLES.map((b) => b.storyPos);
    expect(fs).toEqual([...fs].sort((a, b) => a - b));
  });

  it('gives every route trainer its area’s story and band position', () => {
    const placed = new Map(IRON_CAPITAL_TRAINER_SPOTS.map((p) => [p.trainerId, p.areaId as string]));
    for (const t of IRON_CAPITAL_ROUTE_TRAINERS) {
      const a = IRON_CAPITAL_TRAINER_AREAS.find((x) => x.area === placed.get(t.id));
      expect(a, t.id).toBeDefined();
      expect(t.storyPos, t.id).toBe(a?.s);
      expect(t.relLevel, t.id).toEqual(a?.rel);
    }
  });

  it('gives hall trainers their hall’s story position, juniors below the master', () => {
    for (const h of IRON_CAPITAL_HALL_DEFS) {
      const master = byId.get(h.hallMasterId) as TrainerDef;
      expect(master.storyPos).toBe(h.storyPos);
      expect(master.relLevel).toEqual(h.relLevel);
      for (const j of h.juniorTrainerIds) {
        const t = byId.get(j) as TrainerDef;
        expect(t.storyPos, j).toBe(h.storyPos);
        expect(t.relLevel[1], j).toBeLessThan(h.relLevel[0]);
      }
    }
  });

  it('builds every team at the stage its story position gives', () => {
    // Normal's team (v0.76: Hard and Master members and alternates are fielded on those only).
    for (const t of IRON_CAPITAL_TRAINERS.filter((x) => !x.difficulties?.length).map((x) =>
      fieldedOn(x, 'normal'),
    )) {
      const bias = biasOf.get(t.id) ?? 0;
      const ctx = { k: K_FIRST_VISIT, difficulty: 'normal' as const, saveSeed: 11, stageBias: bias };
      const team = buildNpcTeam(t, ctx, { db: DB });
      team.kindrels.forEach((k, i) => {
        const m = t.team.members[i];
        if (!m) throw new Error('member count');
        const want = npcStage(stagesOf(m.familyId), t.storyPos, t.role, bias);
        const best = Math.max(
          ...formsOf(m.familyId)
            .filter((f) => f.stage <= want)
            .map((f) => f.stage),
        );
        expect(DB.forms.get(k.formId)?.stage, `${t.id}: ${k.formId}`).toBe(best);
      });
    }
  });

  it('fields final stages for the High Council and the champion, first stages on the first route', () => {
    for (const t of [...IRON_CAPITAL_COUNCIL_TRAINERS, IRON_CAPITAL_CHAMPION])
      for (const m of t.team.members)
        expect(npcStage(stagesOf(m.familyId), t.storyPos, t.role), `${t.id} ${m.familyId}`).toBe(
          stagesOf(m.familyId),
        );
    for (const t of IRON_CAPITAL_ROUTE_TRAINERS.filter((x) => x.storyPos <= 100))
      for (const m of t.team.members)
        expect(npcStage(stagesOf(m.familyId), t.storyPos, t.role), t.id).toBe(1);
  });
});

describe('Iron Capital trainers: AI tier and kit by completed regions', () => {
  for (const k of [0, 5, 6, 7])
    it(`builds every team with the role tables at k = ${k}`, () => {
      for (const t of IRON_CAPITAL_TRAINERS) {
        const team = buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: 3 }, { db: DB });
        expect(team.aiTier, t.id).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
        expect(team.kitTier, t.id).toBe(kitTierFor(t.role, k, 'normal'));
        expect(team.classId !== undefined, t.id).toBe(team.kitTier >= KIT_UNLOCK.classPerks && !!t.classId);
        expect(team.callIds.length > 0, t.id).toBe(team.kitTier >= KIT_UNLOCK.basicCalls);
        for (const kin of team.kindrels) {
          expect(kin.loadout.moves.filter((x) => x !== null).length, `${t.id} ${kin.formId}`).toBeGreaterThan(
            0,
          );
          if (team.kitTier < KIT_UNLOCK.authoredTalent) expect(kin.talents).toEqual([]);
        }
      }
    });

  it('raises a route trainer from Basic AI with no kit (k = 0) to Expert AI with custom combos (k = 7)', () => {
    const t = IRON_CAPITAL_ROUTE_TRAINERS[0] as TrainerDef;
    const at = (k: number) => buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: 1 }, { db: DB });
    expect([at(0).aiTier, at(0).kitTier]).toEqual([1, 0]);
    expect([at(7).aiTier, at(7).kitTier]).toEqual([3, 7]);
    expect(at(7).kitTier).toBeGreaterThanOrEqual(KIT_UNLOCK.customCombos);
  });
});

describe('Iron Capital halls', () => {
  const hallAreas = [...AREAS.values()].filter(
    (a) => a.meta.regionId === 'iron-capital' && a.meta.kind === 'hall',
  );

  it('give every hall area exactly one hall with a hall master', () => {
    expect(hallAreas).toHaveLength(7);
    for (const a of hallAreas) {
      const halls = IRON_CAPITAL_HALL_DEFS.filter((h) => h.areaId === a.meta.id);
      expect(halls, a.meta.id).toHaveLength(1);
      expect(byId.get(halls[0]?.hallMasterId as TrainerId)?.role, a.meta.id).toBe('hallMaster');
    }
  });

  it('pass the hall engine’s validator with the owner’s count for the second advanced region', () => {
    const region = { ...REGION, hallIds: IRON_CAPITAL_HALL_DEFS.map((h) => h.id) };
    expect(expectedHallCount(region)).toBe(7);
    const halls = new Map<HallId, (typeof IRON_CAPITAL_HALL_DEFS)[number]>(
      IRON_CAPITAL_HALL_DEFS.map((h) => [h.id, h]),
    );
    expect(validateRegionHalls(region, halls, byId as ReadonlyMap<string, TrainerDef>)).toEqual([]);
  });

  it('differ by element and strategy, with 2–4 juniors and a team that grows with the order', () => {
    const ids = IRON_CAPITAL_HALL_DEFS.map((h) => h.id);
    expect(new Set(ids).size).toBe(7);
    expect(new Set(IRON_CAPITAL_HALL_DEFS.map((h) => h.crestId)).size).toBe(7);
    expect(new Set(IRON_CAPITAL_HALL_DEFS.map((h) => h.identity)).size).toBe(7);
    let size = 0;
    for (const h of IRON_CAPITAL_HALL_DEFS) {
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      const master = byId.get(h.hallMasterId) as TrainerDef;
      for (const d of DIFFICULTIES)
        expect(h.leaderTeamSize, `${h.id} ${d}`).toBe(fieldedOn(master, d).team.members.length);
      expect(h.leaderTeamSize).toBeGreaterThanOrEqual(size);
      size = h.leaderTeamSize;
      for (const j of h.juniorTrainerIds) {
        const t = byId.get(j) as TrainerDef;
        expect(t.role, j).toBe('route');
        expect(t.format, j).toBe(h.format);
      }
      // The hall's element is on at least half of the master's families, on every difficulty.
      for (const d of DIFFICULTIES) {
        const fielded = fieldedOn(master, d).team.members;
        const typed = fielded.filter((m) =>
          formsOf(m.familyId).some((f) => f.types.includes(h.identity as TypeId)),
        );
        if (h.format === 'singles')
          expect(typed.length * 2, `${h.id} ${d}`).toBeGreaterThanOrEqual(fielded.length);
      }
    }
    expect(IRON_CAPITAL_HALL_DEFS.filter((h) => h.format === 'doubles')).toHaveLength(1);
    expect(IRON_CAPITAL_HALL_EXTRAS.filter((h) => h.endurance)).toHaveLength(1);
    for (const x of IRON_CAPITAL_HALL_EXTRAS) {
      const h = IRON_CAPITAL_HALL_DEFS.find((d) => d.id === x.hallId);
      expect(
        AREAS.get(h?.areaId as AreaId)?.warps.some((w) => w.to.areaId === x.town),
        x.hallId,
      ).toBe(true);
    }
  });
});

describe('Iron Capital trainer placements', () => {
  const scripted = new Set(
    IRON_CAPITAL_FACTION_BATTLES.filter(
      (b) => !['endurance', 'twoOnOne'].includes(b.kind) || b.storyPos > 500,
    ).flatMap((b) => b.trainerIds),
  );

  it('place every route, town and hall trainer once, and the open-air faction trainers', () => {
    const placed = IRON_CAPITAL_TRAINER_SPOTS.map((p) => p.trainerId);
    expect(new Set(placed).size).toBe(placed.length);
    for (const t of [...IRON_CAPITAL_ROUTE_TRAINERS, ...IRON_CAPITAL_HALL_TRAINERS])
      expect(placed, t.id).toContain(t.id);
    for (const t of IRON_CAPITAL_FACTION_TRAINERS)
      expect(placed.includes(t.id) || scripted.has(t.id), t.id).toBe(true);
    for (const t of [...IRON_CAPITAL_COUNCIL_TRAINERS, IRON_CAPITAL_CHAMPION])
      expect(placed).not.toContain(t.id);
  });

  it('stand on free, reachable floor and block no path', () => {
    const r = checkReachability(REGION, AREAS);
    expect(r.issues).toEqual([]);
    const BLOCK = TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.CLIMB;
    const blocked = new Map<AreaId, CompiledArea>(AREAS);
    for (const p of IRON_CAPITAL_TRAINER_SPOTS) {
      const a = AREAS.get(p.areaId);
      expect(a, `${p.trainerId} in ${p.areaId}`).toBeDefined();
      if (!a) continue;
      expect(a.meta.regionId).toBe('iron-capital');
      const i = p.y * a.width + p.x;
      expect(p.x >= 0 && p.y >= 0 && p.x < a.width && p.y < a.height, p.trainerId).toBe(true);
      expect((a.flags[i] ?? 0) & BLOCK, `${p.trainerId} tile flags`).toBe(0);
      expect(r.reached.get(p.areaId)?.has(i), `${p.trainerId} reachable`).toBe(true);
      expect(
        a.warps.some((w) => w.x === p.x && w.y === p.y),
        `${p.trainerId} on a warp`,
      ).toBe(false);
      expect(
        a.objects.some((o) => o.x === p.x && o.y === p.y),
        `${p.trainerId} on an object`,
      ).toBe(false);
      expect(a.spawn.x === p.x && a.spawn.y === p.y, `${p.trainerId} on the spawn`).toBe(false);
      const cur = blocked.get(p.areaId) as CompiledArea;
      const flags = Uint16Array.from(cur.flags);
      flags[i] = (flags[i] ?? 0) | TILE_FLAGS.SOLID;
      blocked.set(p.areaId, { ...cur, flags } as CompiledArea);
    }
    const after = checkReachability(REGION, blocked);
    expect(after.issues).toEqual([]);
    // Every placement area still reaches as many tiles, less the trainers' own.
    for (const [id, set] of r.reached) {
      const n = IRON_CAPITAL_TRAINER_SPOTS.filter((p) => p.areaId === id).length;
      expect(after.reached.get(id)?.size ?? 0, id).toBe(set.size - n);
    }
  });

  it('counts three trainers per route and one per town (on Casual and Normal)', () => {
    // v0.76: Hard- and Master-only trainers come on top of these counts.
    const everywhere = IRON_CAPITAL_ROUTE_TRAINERS.filter((t) => !t.difficulties?.length);
    for (const a of IRON_CAPITAL_TRAINER_AREAS) {
      const n = IRON_CAPITAL_TRAINER_SPOTS.filter(
        (p) => p.areaId === a.area && everywhere.some((t) => t.id === p.trainerId),
      ).length;
      const want = a.kind === 'town' ? 1 : a.area === 'bunker-complex' ? 2 : 3;
      expect(n, a.area).toBe(want);
    }
  });

  it('adds Hard- and Master-only route trainers before the mid and late halls (v0.76)', () => {
    const hard = IRON_CAPITAL_ROUTE_TRAINERS.filter((t) => t.difficulties?.length);
    expect(hard.length).toBeGreaterThanOrEqual(5);
    for (const t of hard) {
      expect(t.difficulties, t.id).toEqual(['hard', 'master']);
      expect(t.team.members.length, t.id).toBe(3);
    }
  });
});

describe('Iron Capital faction battles', () => {
  it('use Dominion trainers of faction roles, at hooks that exist', () => {
    const hooks = new Set(IRON_CAPITAL_HOOKS.map((h) => h.id));
    for (const b of IRON_CAPITAL_FACTION_BATTLES) {
      expect(hooks.has(b.hookId), b.id).toBe(true);
      expect(AREAS.has(b.areaId), b.id).toBe(true);
      expect(b.trainerIds.length, b.id).toBeGreaterThan(0);
      if (b.kind === 'twoOnOne' || b.kind === 'endurance')
        expect(b.trainerIds.length, b.id).toBeGreaterThanOrEqual(2);
      if (b.kind === 'coop') expect(b.allyRivalId, b.id).toBeDefined();
      if (b.kind === 'guard') expect(b.objective, b.id).toBeDefined();
      for (const id of b.trainerIds) {
        const t = byId.get(id) as TrainerDef;
        expect(['factionGrunt', 'factionAdmin', 'factionLeader'], id).toContain(t.role);
        expect(t.factionId, id).toBe(DOMINION_DOCTRINE.factionId);
        expect(t.storyPos, id).toBe(b.storyPos);
        expect(t.format, id).toBe(b.format);
      }
      // The doctrine context applies without error (bias within the engine's bound).
      expect(() =>
        doctrineCtx(
          { k: 6, difficulty: 'normal', saveSeed: 1 },
          { ...DOMINION_DOCTRINE, stageBias: b.stageBias },
        ),
      ).not.toThrow();
    }
    const kinds = new Set(IRON_CAPITAL_FACTION_BATTLES.map((b) => b.kind));
    expect(kinds).toEqual(new Set(['endurance', 'twoOnOne', 'guard', 'coop', 'boss']));
    expect(IRON_CAPITAL_FACTION_TRAINERS.filter((t) => t.role === 'factionLeader')).toHaveLength(1);
    expect(IRON_CAPITAL_FACTION_BATTLES.some((b) => b.stageBias === 1)).toBe(true);
    // Uniform teams (the Dominion doctrine): one family every Dominion trainer fields.
    const common = IRON_CAPITAL_FACTION_TRAINERS.map((t) => new Set(t.team.members.map((m) => m.familyId)));
    expect([...(common[0] ?? [])].some((f) => common.every((s) => s.has(f)))).toBe(true);
  });
});

describe('Iron Capital championship', () => {
  const band = bandFor(K_FIRST_VISIT);
  const typesOf = new Map(IRON_CAPITAL_ROSTER_FAMILIES.map((f) => [f.familyId, f.types]));

  it('has four High Council members in order and a champion', () => {
    expect(IRON_CAPITAL_COUNCIL_IDS).toHaveLength(4);
    for (const id of IRON_CAPITAL_COUNCIL_IDS) expect(byId.get(id)?.role).toBe('councillor');
    expect(byId.get(IRON_CAPITAL_CHAMPION_ID)?.role).toBe('champion');
    expect(IRON_CAPITAL_COUNCIL_TRAINERS.map((t) => t.relLevel[0])).toEqual([960, 970, 980, 990]);
    expect(IRON_CAPITAL_CHAMPION.relLevel).toEqual([930, 930]); // ruling P6 (T25c)
  });

  it('lists every non-legendary catalog family with types its forms carry', () => {
    const want = new Set<FamilyId>();
    for (const id of inCatalog) {
      const f = DB.forms.get(id);
      if (f && !f.legendary) want.add(f.familyId);
    }
    expect(new Set(typesOf.keys())).toEqual(want);
    for (const f of IRON_CAPITAL_ROSTER_FAMILIES)
      for (const t of f.types)
        expect(
          formsOf(f.familyId).some((x) => x.types.includes(t)),
          `${f.familyId} ${t}`,
        ).toBe(true);
  });

  it('feeds a valid 63-entrant roster and a championship', () => {
    const names = new Set(IRON_CAPITAL_ENTRANT_NAMES);
    expect(names.size).toBe(80);
    expect(IRON_CAPITAL_RETURNING.length).toBeGreaterThanOrEqual(10);
    const returning = IRON_CAPITAL_RETURNING.map((r) => ({
      trainer: byId.get(r.trainerId) as TrainerDef,
      tier: r.tier,
    }));
    for (const r of returning) expect(r.trainer, 'returning trainer exists').toBeDefined();
    const entrants = generateEntrants({
      regionId: 'iron-capital',
      band,
      k: K_FIRST_VISIT,
      saveSeed: 77,
      regionFamilies: IRON_CAPITAL_ROSTER_FAMILIES,
      travelFamilies: [],
      rivals: [],
      returning,
      names: IRON_CAPITAL_ENTRANT_NAMES,
    });
    expect(entrants).toHaveLength(63);
    for (const e of entrants)
      for (const m of e.team.members) expect(typesOf.has(m.familyId), m.familyId).toBe(true);
    expect(validateRoster(entrants, typesOf)).toEqual([]);
    const state = createChampionship({
      regionId: 'iron-capital',
      k: K_FIRST_VISIT,
      band,
      saveSeed: 77,
      entrants,
      councilIds: IRON_CAPITAL_COUNCIL_IDS,
      championId: IRON_CAPITAL_CHAMPION_ID,
    });
    expect(state.stage).toBe('registration');
  });
});
