/**
 * Sky Shelf trainers (track T24): halls, route and town trainers, faction battles and the
 * championship roster, checked against the catalog, the scaling rules and the region's map.
 *
 * Validators: catalog-only forms; NPC stage matches story position (with the Ascendancy's
 * forced-evolution doctrine); AI tier and kit by completed-region count; every hall area has a
 * master; placements stand on free tiles that the player reaches and that block nothing.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { SKY_SHELF_HALL_AREAS } from '../../../../content/regions/sky-shelf/region';
import {
  FACTION_BATTLE_KINDS,
  SKY_SHELF_CHAMPION,
  SKY_SHELF_COUNCIL,
  SKY_SHELF_DOCTRINES,
  SKY_SHELF_ENTRANT_NAMES,
  SKY_SHELF_FACTION_BATTLES,
  SKY_SHELF_FACTION_TRAINERS,
  SKY_SHELF_HALL_IDS,
  SKY_SHELF_HALL_JUNIORS,
  SKY_SHELF_HALL_MASTERS,
  SKY_SHELF_HALL_TYPES,
  SKY_SHELF_HALLS,
  SKY_SHELF_RETURNABLE,
  SKY_SHELF_RETURNING,
  SKY_SHELF_ROUTE_TRAINERS,
  SKY_SHELF_TRAINER_PLACEMENTS,
  SKY_SHELF_TRAINERS,
} from '../../../../content/regions/sky-shelf/trainers';
import { bandFor } from '../../../../src/contracts/bands';
import type { FamilyId, HallId, TrainerId, TypeId } from '../../../../src/contracts/ids';
import {
  atLeastDifficulty,
  DIFFICULTIES,
  TRAINER_ROLES,
  type TrainerDef,
} from '../../../../src/contracts/trainer';
import { ARCHETYPES } from '../../../../src/engine/ai/profiles';
import {
  ENTRANT_TIERS,
  generateEntrants,
  type RosterFamily,
  validateRoster,
} from '../../../../src/engine/competition';
import { CHAMPIONSHIP_STORY_POS } from '../../../../src/engine/competition/entrant';
import { doctrineCtx, validateRegionHalls } from '../../../../src/engine/halls';
import { aiTierFor, kitTierFor, npcStage } from '../../../../src/engine/scaling';
import {
  buildNpcTeam,
  isPlanMember,
  npcAiTierOf,
  type ScalingCtx,
  teamOnDifficulty,
} from '../../../../src/engine/trainers';
import { checkReachability, floodFill } from '../../../../src/engine/world/validate';
import {
  AREA_SOURCES,
  areasWithTrainers,
  CATALOG_FAMILIES,
  CATALOG_FORMS,
  family,
  form,
  REGION,
  REGION_ID,
  stageCount,
} from './fixture';

const BY_ID = new Map<string, TrainerDef>(SKY_SHELF_TRAINERS.map((t) => [t.id, t]));
const FACTION_OF = new Map<string, keyof typeof SKY_SHELF_DOCTRINES>(
  SKY_SHELF_FACTION_TRAINERS.map((t) => [t.id, t.factionId as keyof typeof SKY_SHELF_DOCTRINES]),
);
const stageBiasOf = (t: TrainerDef) => {
  const f = FACTION_OF.get(t.id);
  return f ? SKY_SHELF_DOCTRINES[f].stageBias : 0;
};

/** The stage a member fields, by story position, role and doctrine (§3.1). */
function expectedStage(t: TrainerDef, familyId: FamilyId, storyPos = t.storyPos, role = t.role): number {
  return npcStage(stageCount(family(familyId)), storyPos, role, stageBiasOf(t));
}

/** Problems with a team template: catalog-only forms and stage by story position. */
function teamProblems(t: TrainerDef, storyPos = t.storyPos, role = t.role): string[] {
  const out: string[] = [];
  for (const m of t.team.members) {
    const at = `${t.id} ${m.familyId}`;
    if (!CATALOG_FAMILIES.has(m.familyId)) {
      out.push(`${at}: family not in the Sky Shelf catalog`);
      continue;
    }
    const fam = family(m.familyId);
    const stage = expectedStage(t, m.familyId, storyPos, role);
    if (m.formOverride !== undefined) {
      const f = form(m.formOverride);
      if (f.familyId !== m.familyId) out.push(`${at}: override ${f.id} is another family's`);
      if (f.stage !== stage)
        out.push(`${at}: override ${f.id} is stage ${f.stage}, story position picks ${stage}`);
      if (!CATALOG_FORMS.has(f.id)) out.push(`${at}: override ${f.id} is not in the catalog`);
      if (f.legendary) out.push(`${at}: override ${f.id} is legendary`);
      continue;
    }
    // Without a pin the engine draws among the family's forms at the best stage ≤ the stage.
    const forms = fam.forms.map(form);
    const best = Math.max(...forms.filter((f) => f.stage <= stage).map((f) => f.stage));
    for (const f of forms.filter((x) => x.stage === best)) {
      if (!CATALOG_FORMS.has(f.id)) out.push(`${at}: may draw ${f.id}, which is not in the catalog`);
      if (f.legendary) out.push(`${at}: may draw legendary ${f.id}`);
    }
  }
  const fams = t.team.members.map((m) => m.familyId);
  if (new Set(fams).size !== fams.length) out.push(`${t.id}: a family twice`);
  return out;
}

function ctxFor(t: TrainerDef, k: number, difficulty: ScalingCtx['difficulty'], saveSeed = 11): ScalingCtx {
  const base: ScalingCtx = { k, difficulty, saveSeed };
  const f = FACTION_OF.get(t.id);
  return f ? doctrineCtx(base, SKY_SHELF_DOCTRINES[f]) : base;
}

describe('Sky Shelf trainer data', () => {
  it('has unique ids, Sky Shelf as region, and well-formed fields', () => {
    const ids = SKY_SHELF_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of SKY_SHELF_TRAINERS) {
      expect(t.regionId, t.id).toBe(REGION_ID);
      expect(TRAINER_ROLES, t.id).toContain(t.role);
      expect((ARCHETYPES as readonly string[]).includes(t.aiProfile), `${t.id} ${t.aiProfile}`).toBe(true);
      const [p0, p1] = t.relLevel;
      expect(Number.isInteger(p0) && Number.isInteger(p1) && p0 >= 0 && p0 <= p1 && p1 <= 1000, t.id).toBe(
        true,
      );
      expect(Number.isInteger(t.storyPos) && t.storyPos >= 0 && t.storyPos <= 1000, t.id).toBe(true);
      if (t.classId !== undefined) expect(CONTENT.classes.has(t.classId), `${t.id} class`).toBe(true);
      expect(t.team.members.length, t.id).toBeGreaterThan(0);
      if (t.format === 'doubles') expect(t.team.members.length, t.id).toBeGreaterThanOrEqual(2);
      for (const line of [...t.intro, ...t.defeat]) {
        expect(line.length, `${t.id}: ${line}`).toBeGreaterThan(0);
        expect(line.length, `${t.id}: short lines`).toBeLessThanOrEqual(110);
      }
    }
  });

  it('fields only catalog forms, at the stage story position picks (validator)', () => {
    expect(SKY_SHELF_TRAINERS.flatMap((t) => teamProblems(t))).toEqual([]);
  });

  it('builds every team at k = 5, 6 and 7 on every difficulty, from catalog forms only', () => {
    for (const t of SKY_SHELF_TRAINERS)
      for (const k of [5, 6, 7])
        for (const difficulty of DIFFICULTIES) {
          const team = buildNpcTeam(t, ctxFor(t, k, difficulty), { db: CONTENT });
          // The members this difficulty fields (v0.76 alternates swap a slot on Hard and Master).
          const fielded = teamOnDifficulty(t, difficulty);
          expect(team.kindrels.length, t.id).toBe(fielded.length);
          for (const kin of team.kindrels)
            expect(CATALOG_FORMS.has(kin.formId), `${t.id}: ${kin.formId}`).toBe(true);
          // AI tier and kit by completed-region count (validator).
          expect(team.aiTier, t.id).toBe(npcAiTierOf(t, { k, difficulty }));
          expect(team.kitTier, t.id).toBe(kitTierFor(t.role, k, difficulty));
          // Stage by story position (validator), member by member. Owner decision v0.76: on Hard
          // and Master a member other than a plan member may be fielded more evolved, never less.
          team.kindrels.forEach((kin, i) => {
            const m = fielded[i];
            if (!m) throw new Error('member');
            const want = Math.min(
              expectedStage(t, m.familyId),
              Math.max(...family(m.familyId).forms.map((f) => form(f).stage)),
            );
            const stage = form(kin.formId).stage;
            if (atLeastDifficulty(difficulty, 'hard') && !isPlanMember(t, m))
              expect(stage, `${t.id} ${kin.formId}`).toBeGreaterThanOrEqual(want);
            else expect(stage, `${t.id} ${kin.formId}`).toBe(want);
          });
        }
  });

  it('scales AI tier and kit with k as the plan’s table says', () => {
    // A route trainer: AI tier 1 and kit 0 at k = 0; tier 3 and kit 7 at k = 7 (Normal).
    expect([aiTierFor('route', 0, 'normal'), kitTierFor('route', 0, 'normal')]).toEqual([1, 0]);
    expect([aiTierFor('route', 7, 'normal'), kitTierFor('route', 7, 'normal')]).toEqual([3, 7]);
    // Sky Shelf is entered at k = 5–7: its hall masters are Expert or better, with class perks.
    for (const k of [5, 6, 7]) {
      expect(aiTierFor('hallMaster', k, 'normal')).toBeGreaterThanOrEqual(3);
      expect(kitTierFor('hallMaster', k, 'normal')).toBeGreaterThanOrEqual(7);
    }
  });
});

describe('Sky Shelf halls', () => {
  it('defines one hall per hall area, each with a master (validator)', () => {
    expect(SKY_SHELF_HALLS.map((h) => h.areaId)).toEqual([...SKY_SHELF_HALL_AREAS]);
    for (const areaId of SKY_SHELF_HALL_AREAS) {
      const h = SKY_SHELF_HALLS.find((x) => x.areaId === areaId);
      expect(h, areaId).toBeDefined();
      const master = BY_ID.get(h?.hallMasterId ?? '');
      expect(master?.role, areaId).toBe('hallMaster');
    }
  });

  it('passes the halls engine’s region checks with the five hall ids', () => {
    const halls = new Map<HallId, (typeof SKY_SHELF_HALLS)[number]>(SKY_SHELF_HALLS.map((h) => [h.id, h]));
    const region = { ...REGION, hallIds: [...SKY_SHELF_HALL_IDS] };
    // Owner decision v0.74 (GDD §17): advanced regions field eight at every hall. The halls
    // engine's ladder (`hallMasterTeamSize`, LEADERS-CORE's) is not advanced-aware yet, so the
    // region checks its own sizes exactly.
    expect(validateRegionHalls(region, halls, BY_ID)).toEqual([]);
    expect(SKY_SHELF_HALLS.map((h) => h.leaderTeamSize)).toEqual([8, 8, 8, 8, 8]);
    expect(SKY_SHELF_HALL_IDS).toHaveLength(5);
  });

  it('gives each hall 2–4 juniors, a team of its leader size, and its own identity and strategy', () => {
    const strategies = new Set<string>();
    for (const h of SKY_SHELF_HALLS) {
      const master = BY_ID.get(h.hallMasterId) as TrainerDef;
      expect(teamOnDifficulty(master, 'normal').length, h.id).toBe(h.leaderTeamSize);
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      expect(master.relLevel, h.id).toEqual(h.relLevel);
      expect(master.storyPos, h.id).toBe(h.storyPos);
      for (const j of h.juniorTrainerIds) {
        const jt = BY_ID.get(j) as TrainerDef;
        expect(jt.format, j).toBe(h.format);
        expect(jt.relLevel[1], j).toBeLessThanOrEqual(h.relLevel[0]);
      }
      // The hall's types are on most of the master's team; the identity is the first of them.
      const types = SKY_SHELF_HALL_TYPES[h.id] ?? [];
      expect(types[0], h.id).toBe(h.identity);
      if (types.length > 0) {
        const onType = teamOnDifficulty(master, 'normal').filter((m) => {
          const f = form(m.formOverride ?? family(m.familyId).root);
          return f.types.some((t) => types.includes(t));
        }).length;
        expect(onType * 2, `${h.id} identity`).toBeGreaterThanOrEqual(h.leaderTeamSize);
      }
      strategies.add(master.aiProfile);
    }
    expect(strategies.size).toBe(SKY_SHELF_HALLS.length);
    // Story order: halls climb the band.
    const pos = SKY_SHELF_HALLS.map((h) => h.relLevel[0]);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    expect(new Set(SKY_SHELF_HALLS.map((h) => h.crestId)).size).toBe(5);
  });
});

describe('Sky Shelf placements', () => {
  const placed = new Map<string, number>();
  for (const p of SKY_SHELF_TRAINER_PLACEMENTS) placed.set(p.trainerId, (placed.get(p.trainerId) ?? 0) + 1);

  it('places every trainer met in the world exactly once; the council and champion stay in the venue', () => {
    const venue = new Set<string>([...SKY_SHELF_COUNCIL.map((t) => t.id), SKY_SHELF_CHAMPION.id]);
    for (const t of SKY_SHELF_TRAINERS) expect(placed.get(t.id) ?? 0, t.id).toBe(venue.has(t.id) ? 0 : 1);
    for (const p of SKY_SHELF_TRAINER_PLACEMENTS) expect(BY_ID.has(p.trainerId), p.trainerId).toBe(true);
  });

  it('stands trainers on free tiles of Sky Shelf areas, or on an NPC marker the area has', () => {
    const { issues } = areasWithTrainers();
    expect(issues).toEqual([]);
    const tiles = new Set<string>();
    for (const p of SKY_SHELF_TRAINER_PLACEMENTS) {
      const src = AREA_SOURCES.get(p.areaId);
      expect(src, p.areaId).toBeDefined();
      if ('objectId' in p) {
        expect(
          src?.objects?.some((o) => o.id === p.objectId && o.kind === 'npc'),
          p.trainerId,
        ).toBe(true);
        continue;
      }
      const key = `${p.areaId}:${p.x},${p.y}`;
      expect(tiles.has(key), key).toBe(false);
      tiles.add(key);
      expect(
        src?.objects?.some((o) => o.x === p.x && o.y === p.y),
        `${key} is free`,
      ).toBe(false);
      expect(
        src?.warps?.some((w) => w.x === p.x && w.y === p.y),
        `${key} is no warp`,
      ).toBe(false);
    }
  });

  it('leaves the whole region reachable with trainers standing, and every trainer can be talked to', () => {
    const { areas } = areasWithTrainers();
    expect(checkReachability(REGION, areas).issues).toEqual([]);
    const hub = areas.get(REGION.hubArea);
    if (!hub) throw new Error('no hub');
    const all = new Set(REGION.travelItems.map((t) => t.capability));
    const reached = floodFill(
      { areaId: hub.meta.id, x: hub.spawn.x, y: hub.spawn.y },
      areas,
      all,
      (a) => a.meta.regionId === REGION_ID,
    );
    for (const p of SKY_SHELF_TRAINER_PLACEMENTS) {
      const a = areas.get(p.areaId);
      if (!a) throw new Error(p.areaId);
      const o = 'objectId' in p ? a.objects.find((x) => x.id === p.objectId) : { x: p.x, y: p.y };
      const set = reached.get(p.areaId);
      const near = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].some(([dx = 0, dy = 0]) => set?.has(((o?.y ?? -9) + dy) * a.width + (o?.x ?? -9) + dx));
      expect(near, `${p.trainerId} in ${p.areaId}`).toBe(true);
    }
  });
});

describe('Sky Shelf faction battles', () => {
  it('uses every faction trainer in exactly one battle, with the right roles and formats', () => {
    const used = SKY_SHELF_FACTION_BATTLES.flatMap((b) => b.trainerIds);
    expect([...used].sort()).toEqual(SKY_SHELF_FACTION_TRAINERS.map((t) => t.id).sort());
    for (const b of SKY_SHELF_FACTION_BATTLES) {
      expect(FACTION_BATTLE_KINDS, b.id).toContain(b.kind);
      for (const id of b.trainerIds) {
        const t = BY_ID.get(id) as TrainerDef;
        expect(t.factionId, `${b.id} ${id}`).toBe(b.factionId);
        expect(t.storyPos, `${b.id} ${id}`).toBe(b.storyPos);
        expect(['factionGrunt', 'factionAdmin', 'factionLeader']).toContain(t.role);
        if (b.kind === 'endurance') expect(t.format).toBe('singles');
      }
      if (b.kind === 'twoVsOne' || b.kind === 'coop') {
        expect(b.format, b.id).toBe('doubles');
        expect(b.trainerIds, b.id).toHaveLength(2);
      }
      if (b.kind === 'endurance') expect(b.trainerIds.length, b.id).toBeGreaterThanOrEqual(3);
      if (b.kind === 'guard') expect(b.objective, b.id).toBeTruthy();
      if (b.kind === 'coop') expect(b.allyRivalId, b.id).toBeDefined();
    }
  });

  it('covers the plan’s faction formats and both global factions, with the expected counts', () => {
    const kinds = new Set(SKY_SHELF_FACTION_BATTLES.map((b) => b.kind));
    for (const k of ['endurance', 'twoVsOne', 'guard', 'coop', 'boss'] as const)
      expect(kinds.has(k), k).toBe(true);
    const count = (r: string) => SKY_SHELF_FACTION_TRAINERS.filter((t) => t.role === r).length;
    expect(count('factionGrunt')).toBe(10);
    expect(count('factionAdmin')).toBe(2);
    expect(count('factionLeader')).toBe(1);
    expect(new Set(SKY_SHELF_FACTION_BATTLES.map((b) => String(b.factionId)))).toEqual(
      new Set(['ascendancy', 'dominion']),
    );
  });

  it('forces evolution on Ascendancy teams: one stage above a route trainer at the same point', () => {
    const grunt = BY_ID.get('sky-shelf-asc-gate-1') as TrainerDef;
    const built = buildNpcTeam(grunt, ctxFor(grunt, 5, 'normal'), { db: CONTENT });
    const plain = buildNpcTeam(
      { ...grunt, factionId: undefined } as TrainerDef,
      { k: 5, difficulty: 'normal', saveSeed: 11 },
      {
        db: CONTENT,
      },
    );
    built.kindrels.forEach((k, i) => {
      const p = plain.kindrels[i];
      if (!p) throw new Error('member');
      const max = stageCount(family(form(k.formId).familyId));
      expect(form(k.formId).stage).toBe(Math.min(max, form(p.formId).stage + 1));
    });
  });
});

describe('Sky Shelf championship', () => {
  it('has a High Council of four and a champion at its ruled position', () => {
    expect(SKY_SHELF_COUNCIL).toHaveLength(4);
    for (const c of SKY_SHELF_COUNCIL) {
      expect(c.role).toBe('councillor');
      expect(c.relLevel[0]).toBeGreaterThanOrEqual(960);
      expect(c.relLevel[1]).toBeLessThanOrEqual(990);
      expect(c.storyPos).toBe(CHAMPIONSHIP_STORY_POS);
      expect(teamOnDifficulty(c, 'normal').length).toBeGreaterThanOrEqual(6);
      expect(teamOnDifficulty(c, 'normal').length).toBeLessThanOrEqual(8);
    }
    expect(SKY_SHELF_CHAMPION.role).toBe('champion');
    // Integrator ruling P6 (provisional, T25c): six Kindrels, below the top of the band.
    expect(SKY_SHELF_CHAMPION.relLevel).toEqual([930, 930]);
    // Hard/Master alternates swap a slot in place (v0.76), so every difficulty fields six.
    for (const d of ['casual', 'normal', 'hard', 'master'] as const) {
      expect(teamOnDifficulty(SKY_SHELF_CHAMPION, d), d).toHaveLength(6);
    }
  });

  it('brings back about twelve authored trainers whose teams stay catalog-only at championship stage', () => {
    expect(SKY_SHELF_RETURNING.length).toBeGreaterThanOrEqual(10);
    expect(SKY_SHELF_RETURNING.length).toBeLessThanOrEqual(14);
    const returnable = new Map(SKY_SHELF_RETURNABLE.map((t) => [t.id as string, t]));
    for (const r of SKY_SHELF_RETURNING) {
      const t = r.trainer ?? returnable.get(r.trainerId);
      expect(t, r.trainerId).toBeDefined();
      if (!t) continue;
      expect(ENTRANT_TIERS).toContain(r.tier);
      const role = `entrant${r.tier}` as TrainerDef['role'];
      expect(teamProblems({ ...t, role, storyPos: CHAMPIONSHIP_STORY_POS }), r.trainerId).toEqual([]);
    }
    expect(new Set(SKY_SHELF_ENTRANT_NAMES).size).toBe(SKY_SHELF_ENTRANT_NAMES.length);
    expect(SKY_SHELF_ENTRANT_NAMES.length).toBeGreaterThanOrEqual(46);
  });

  it('generates a legal 63-entrant roster from the region pool at k = 5, 6 and 7', () => {
    // Families whose every form at every stage is in the catalog: the generator draws branches
    // at random, so families with a regional form elsewhere stay out of the generated pool.
    const full = [...CATALOG_FAMILIES].filter((id) => {
      const fam = family(id);
      return fam.forms.every((f) => CATALOG_FORMS.has(f) && !form(f).legendary);
    });
    const regionFamilies: RosterFamily[] = full.map((id) => {
      const f = form(family(id).root);
      return { familyId: id, types: [...f.types] };
    });
    const typesOf = new Map<FamilyId, readonly TypeId[]>();
    for (const f of regionFamilies) typesOf.set(f.familyId, f.types);
    const returnable = new Map(SKY_SHELF_RETURNABLE.map((t) => [t.id as string, t]));
    const returning = SKY_SHELF_RETURNING.map((r) => {
      const trainer = (r.trainer ?? returnable.get(r.trainerId)) as TrainerDef;
      for (const m of trainer.team.members) typesOf.set(m.familyId, [...form(family(m.familyId).root).types]);
      return { trainer, tier: r.tier };
    });
    for (const k of [5, 6, 7]) {
      const entrants = generateEntrants({
        regionId: REGION_ID,
        band: bandFor(k),
        k,
        saveSeed: 20261207 + k,
        regionFamilies,
        travelFamilies: [],
        rivals: [],
        returning,
        names: SKY_SHELF_ENTRANT_NAMES,
      });
      expect(validateRoster(entrants, typesOf)).toEqual([]);
      for (const e of entrants)
        for (const m of e.team.members)
          expect(CATALOG_FAMILIES.has(m.familyId), `${e.id} ${m.familyId}`).toBe(true);
      expect(
        entrants
          .filter((e) => e.source === 'returning')
          .map((e) => e.id as TrainerId)
          .sort(),
      ).toEqual(SKY_SHELF_RETURNING.map((r) => r.trainerId).sort());
    }
  });

  it('counts the region’s trainers for the report', () => {
    const counts = {
      halls: SKY_SHELF_HALLS.length,
      hallMasters: SKY_SHELF_HALL_MASTERS.length,
      hallJuniors: SKY_SHELF_HALL_JUNIORS.length,
      routeAndTown: SKY_SHELF_ROUTE_TRAINERS.length,
      factionTrainers: SKY_SHELF_FACTION_TRAINERS.length,
      factionBattles: SKY_SHELF_FACTION_BATTLES.length,
      council: SKY_SHELF_COUNCIL.length,
    };
    expect(counts).toEqual({
      halls: 5,
      hallMasters: 5,
      hallJuniors: 15,
      routeAndTown: 37, // 32 + five route trainers for v0.75 (content brings the player to Updraft Hall)
      factionTrainers: 13,
      factionBattles: 9,
      council: 4,
    });
    expect(CATALOG_FORMS.size).toBe(281);
  });
});
