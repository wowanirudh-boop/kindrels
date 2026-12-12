/**
 * Tidewater trainers and halls (track T24): data checks beyond the registry's. Catalog-only
 * forms; NPC stage by story position; AI tier and kit by completed-region count; every hall
 * area has a master; placements stand on open tiles and keep the region reachable; the faction
 * battles and the championship inputs are complete.
 */

import { describe, expect, it } from 'vitest';
import { provenanceProblems } from '../../../../content/_lib/provenance';
import { TIDEWATER_AREAS } from '../../../../content/regions/tidewater/region';
import { TIDEWATER_TRAINERS as STORY_TRAINERS } from '../../../../content/regions/tidewater/story/spine';
import {
  TIDEWATER_AREA_PLAN,
  TIDEWATER_CHAMPION,
  TIDEWATER_CHAMPIONSHIP,
  TIDEWATER_COUNCIL_TRAINERS,
  TIDEWATER_DOCTRINES,
  TIDEWATER_FACTION_BATTLES,
  TIDEWATER_HALL_ORDER,
  TIDEWATER_HALLS,
  TIDEWATER_ROSTER_FAMILIES,
  TIDEWATER_TRAINER_DEFS,
  TIDEWATER_TRAINER_PLACEMENTS,
  TIDEWATER_TRAINER_SPOTS,
  TRAINER_PROVENANCE,
} from '../../../../content/regions/tidewater/trainers';
import { FACTIONS } from '../../../../content/story/factions';
import { TILE_FLAGS } from '../../../../src/contracts/area';
import { CONTENT_ID_PATTERN, type FactionId, type HallId } from '../../../../src/contracts/ids';
import type { HallDef, TrainerDef } from '../../../../src/contracts/trainer';
import { isArchetype } from '../../../../src/engine/ai/profiles';
import { doctrineCtx, type FactionDoctrine, validateRegionHalls } from '../../../../src/engine/halls';
import { KIT_UNLOCK, kitTierFor, npcStage } from '../../../../src/engine/scaling';
import { buildNpcTeam, npcAiTierOf, trainerOnDifficultyTeam } from '../../../../src/engine/trainers';
import { checkReachability } from '../../../../src/engine/world/validate';
import {
  AREAS,
  CATALOG_FAMILIES,
  CATALOG_FORMS,
  CONTENT,
  familyForms,
  form,
  memberPool,
  REGION,
  stageCount,
} from './fixture';

/** Every trainer as Casual and Normal field it (GDD v0.76: Hard and Master members are checked in `difficulty.test.ts`). */
const DEFS = TIDEWATER_TRAINER_DEFS.map((d) => trainerOnDifficultyTeam(d, 'normal'));
const byId = new Map<string, TrainerDef>(DEFS.map((t) => [t.id, t]));
const trainer = (id: string): TrainerDef => {
  const t = byId.get(id);
  if (!t) throw new Error(`no trainer ${id}`);
  return t;
};
const placementOf = new Map(TIDEWATER_TRAINER_PLACEMENTS.map((p) => [p.trainerId as string, p]));
const deps = { db: CONTENT };
const ctx = (k: number) => ({ k, difficulty: 'normal' as const, saveSeed: 7 });

describe('Tidewater trainer data', () => {
  it('has distinct, well-formed ids, lines and profiles, with provenance', () => {
    expect(provenanceProblems(TRAINER_PROVENANCE)).toEqual([]);
    expect(new Set(DEFS.map((t) => t.id)).size).toBe(DEFS.length);
    for (const t of DEFS) {
      expect(CONTENT_ID_PATTERN.test(t.id), t.id).toBe(true);
      expect(t.regionId, t.id).toBe('tidewater');
      expect(t.name.length, t.id).toBeGreaterThan(0);
      expect(t.title.length, t.id).toBeGreaterThan(0);
      expect(t.intro.join(' ').length, t.id).toBeGreaterThan(0);
      expect(t.defeat.join(' ').length, t.id).toBeGreaterThan(0);
      expect(isArchetype(t.aiProfile), `${t.id} ${t.aiProfile}`).toBe(true);
      if (t.classId) expect(CONTENT.classes.has(t.classId), `${t.id} ${t.classId}`).toBe(true);
      const [p0, p1] = t.relLevel;
      expect(Number.isInteger(p0) && Number.isInteger(p1) && p0 <= p1 && p0 >= 0 && p1 <= 1000, t.id).toBe(
        true,
      );
      expect(Number.isInteger(t.storyPos) && t.storyPos >= 0 && t.storyPos <= 1000, t.id).toBe(true);
      expect(t.team.members.length, t.id).toBeGreaterThan(0);
      expect(t.team.members.length, t.id).toBeLessThanOrEqual(8);
      for (const m of t.team.members) {
        expect(CONTENT.families.has(m.familyId), `${t.id} ${m.familyId}`).toBe(true);
        if (m.heldItem) expect(CONTENT.items.get(m.heldItem)?.kind, `${t.id} ${m.heldItem}`).toBe('held');
      }
      const fams = t.team.members.map((m) => m.familyId);
      expect(new Set(fams).size, `${t.id} fields a family twice`).toBe(fams.length);
      const items = t.team.members.flatMap((m) => (m.heldItem ? [m.heldItem] : []));
      expect(new Set(items).size, `${t.id} repeats a held item`).toBe(items.length);
    }
  });

  it('uses only Tidewater catalog forms, pinning branches that leave the catalog', () => {
    for (const t of DEFS)
      for (const m of t.team.members) {
        const at = `${t.id} ${m.familyId}`;
        expect(CATALOG_FAMILIES.has(m.familyId), at).toBe(true);
        expect(
          familyForms(m.familyId).some((f) => f.legendary),
          `${at}: legendaries are not fielded`,
        ).toBe(false);
        for (const f of memberPool(t, m))
          expect(CATALOG_FORMS.has(f.id), `${at} may field ${f.id}`).toBe(true);
        // A pin is only for a branch: the unpinned pool must have had a choice.
        if (m.formOverride) {
          const { formOverride: _pin, ...open } = m;
          expect(memberPool(t, open).length, `${at}: pin without a branch`).toBeGreaterThan(1);
        }
      }
  });

  it('fields the stage the story position gives (the pin, when set, is that stage)', () => {
    for (const t of DEFS)
      for (const m of t.team.members) {
        const want = npcStage(stageCount(m.familyId), t.storyPos, t.role);
        for (const f of memberPool(t, m)) expect(f.stage, `${t.id} ${f.id}`).toBe(want);
      }
    for (const k of [0, 7]) {
      for (const t of DEFS) {
        const team = buildNpcTeam(t, ctx(k), deps);
        team.kindrels.forEach((kin, i) => {
          const m = t.team.members[i];
          if (!m) throw new Error('member');
          expect(form(kin.formId).stage, `${t.id} at k ${k}`).toBe(
            npcStage(stageCount(m.familyId), t.storyPos, t.role),
          );
          expect(CATALOG_FORMS.has(kin.formId), `${t.id} fields ${kin.formId}`).toBe(true);
        });
      }
    }
  });

  it('puts each trainer inside its area’s story and band windows', () => {
    for (const t of DEFS) {
      const p = placementOf.get(t.id);
      if (!p) continue;
      const plan = TIDEWATER_AREA_PLAN[p.areaId];
      expect(plan, `${t.id} stands in ${p.areaId}, which has no plan`).toBeDefined();
      if (!plan) continue;
      expect(t.storyPos, `${t.id} story`).toBeGreaterThanOrEqual(plan.story[0]);
      expect(t.storyPos, `${t.id} story`).toBeLessThanOrEqual(plan.story[1]);
      expect(t.relLevel[0], `${t.id} band`).toBeGreaterThanOrEqual(plan.level[0]);
      expect(t.relLevel[1], `${t.id} band`).toBeLessThanOrEqual(plan.level[1]);
    }
  });

  it('scales AI tier and kit with the completed-region count, from the built team', () => {
    for (const t of DEFS)
      for (let k = 0; k <= 7; k++) {
        const team = buildNpcTeam(t, ctx(k), deps);
        expect(team.aiTier, `${t.id} k ${k}`).toBe(npcAiTierOf(t, { k, difficulty: 'normal' }));
        expect(team.kitTier, `${t.id} k ${k}`).toBe(kitTierFor(t.role, k, 'normal'));
        expect(team.classId, `${t.id} k ${k}`).toBe(
          team.kitTier >= KIT_UNLOCK.classPerks ? t.classId : undefined,
        );
        const held = team.kindrels.filter((x) => x.heldItem !== undefined).length;
        const authored = t.team.members.filter((m) => m.heldItem).length;
        expect(held, `${t.id} k ${k}`).toBe(team.kitTier >= KIT_UNLOCK.heldItems ? authored : 0);
      }
    // Checkpoints from trainers-competition §3.1 (Normal).
    const route = trainer('tidewater-flats-hob');
    const master = trainer('tidewater-master-garrow');
    const champ = trainer(TIDEWATER_CHAMPION.def.id);
    const tiers = (t: TrainerDef, k: number) => {
      const b = buildNpcTeam(t, ctx(k), deps);
      return [b.aiTier, b.kitTier];
    };
    expect(tiers(route, 0)).toEqual([1, 0]);
    expect(tiers(route, 7)).toEqual([3, 7]);
    expect(tiers(master, 0)).toEqual([1, 2]); // the eased first leg (curve1)
    expect(tiers(master, 7)).toEqual([4, 9]);
    expect(tiers(champ, 0)).toEqual([3, 6]);
    expect(tiers(champ, 7)).toEqual([4, 9]);
  });
});

describe('Tidewater halls', () => {
  const halls = new Map<HallId, HallDef>(TIDEWATER_HALLS.map((h) => [h.id, h]));
  const trainers = new Map<string, TrainerDef>(DEFS.map((t) => [t.id, t]));

  it('passes the halls engine’s region checks with the six halls listed', () => {
    expect(REGION.hallIds).toHaveLength(6);
    expect(validateRegionHalls(REGION, halls, trainers)).toEqual([]);
  });

  it('gives every hall area exactly one hall, with its master on the dais', () => {
    for (const areaId of TIDEWATER_AREAS.halls) {
      const here = TIDEWATER_HALLS.filter((h) => h.areaId === areaId);
      expect(here, areaId).toHaveLength(1);
      const h = here[0] as HallDef;
      const master = trainer(h.hallMasterId);
      expect(master.role).toBe('hallMaster');
      expect(placementOf.get(master.id)?.areaId, master.id).toBe(areaId);
      for (const j of h.juniorTrainerIds) expect(placementOf.get(j)?.areaId, j).toBe(areaId);
    }
  });

  it('keeps each hall’s numbers consistent: team size, 2–4 hall trainers, levels and story', () => {
    TIDEWATER_HALLS.forEach((h, i) => {
      const master = trainer(h.hallMasterId);
      expect(master.team.members, h.id).toHaveLength(h.leaderTeamSize);
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      expect(master.relLevel).toEqual(h.relLevel);
      expect(master.storyPos).toBe(h.storyPos);
      expect(h.storyPos).toBe(TIDEWATER_HALL_ORDER[i]?.story);
      for (const j of h.juniorTrainerIds.map(trainer)) {
        expect(j.storyPos, j.id).toBe(h.storyPos);
        expect(j.relLevel[1], j.id).toBeLessThan(master.relLevel[0]);
        expect(j.format, j.id).toBe(h.format);
      }
      const prev = TIDEWATER_HALLS[i - 1];
      if (prev) {
        expect(h.storyPos).toBeGreaterThan(prev.storyPos);
        expect(h.relLevel[0]).toBeGreaterThan(prev.relLevel[1]);
      }
    });
  });

  it('specialises each hall: its element on most of the master’s team, or doubles', () => {
    const specialised = new Set<string>();
    for (const h of TIDEWATER_HALLS) {
      const master = trainer(h.hallMasterId);
      const types = master.team.members.map((m) => new Set(memberPool(master, m).flatMap((f) => f.types)));
      if (h.identity) {
        const n = types.filter((s) => s.has(h.identity as never)).length;
        expect(n * 2, `${h.id}: ${h.identity} on ${n} of ${types.length}`).toBeGreaterThanOrEqual(
          types.length,
        );
        specialised.add(h.identity);
      } else expect(h.format, h.id).toBe('doubles');
      expect(h.philosophy.length).toBeGreaterThan(0);
      expect(h.teaches.length).toBeGreaterThan(0);
    }
    expect(specialised.size).toBe(5);
    expect(new Set(TIDEWATER_HALLS.map((h) => h.crestId)).size).toBe(6);
  });
});

describe('Tidewater trainer placements', () => {
  const blocked =
    TILE_FLAGS.SOLID |
    TILE_FLAGS.WATER |
    TILE_FLAGS.CLIMB |
    TILE_FLAGS.DIVE |
    TILE_FLAGS.STAIRS |
    TILE_FLAGS.BRIDGE |
    TILE_FLAGS.LEDGE_N |
    TILE_FLAGS.LEDGE_E |
    TILE_FLAGS.LEDGE_S |
    TILE_FLAGS.LEDGE_W;

  const withTrainers = new Map(
    [...AREAS].map(([id, a]) => {
      const add = TIDEWATER_TRAINER_PLACEMENTS.filter((p) => p.areaId === id).map((p) => ({
        kind: 'npc' as const,
        id: p.trainerId as string,
        x: p.x,
        y: p.y,
        facing: p.facing,
      }));
      return [id, { ...a, objects: [...a.objects, ...add] }];
    }),
  );

  it('stands every placed trainer on an open, free tile of a Tidewater area', () => {
    const seen = new Set<string>();
    for (const p of TIDEWATER_TRAINER_PLACEMENTS) {
      const a = AREAS.get(p.areaId);
      expect(a, `${p.trainerId} in ${p.areaId}`).toBeDefined();
      if (!a) continue;
      const at = `${p.trainerId} at ${p.areaId} ${p.x},${p.y}`;
      expect(p.x > 0 && p.y > 0 && p.x < a.width - 1 && p.y < a.height - 1, at).toBe(true);
      expect((a.flags[p.y * a.width + p.x] ?? 0) & blocked, at).toBe(0);
      expect(
        a.objects.some((o) => o.x === p.x && o.y === p.y),
        `${at}: on an object`,
      ).toBe(false);
      expect(
        a.warps.some((w) => w.x === p.x && w.y === p.y),
        `${at}: on a warp`,
      ).toBe(false);
      expect(seen.has(`${p.areaId}:${p.x},${p.y}`), `${at}: twice`).toBe(false);
      seen.add(`${p.areaId}:${p.x},${p.y}`);
    }
  });

  it('keeps the whole region reachable, and every trainer reachable to talk to', () => {
    const r = checkReachability(REGION, withTrainers);
    expect(r.issues).toEqual([]);
    for (const p of TIDEWATER_TRAINER_PLACEMENTS) {
      const a = AREAS.get(p.areaId);
      const set = r.reached.get(p.areaId);
      if (!a || !set) throw new Error(`${p.areaId} not reached`);
      const near = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx = 0, dy = 0]) => set.has((p.y + dy) * a.width + (p.x + dx)));
      expect(near, `${p.trainerId} cannot be reached`).toBe(true);
    }
  });

  it('places every route, hall and faction trainer except those the story scenes stage', () => {
    const unplaced = TIDEWATER_TRAINER_SPOTS.filter((s) => !s.at).map((s) => s.def.id as string);
    const staged = [STORY_TRAINERS.orderSentry, STORY_TRAINERS.teague] as string[];
    const championship = [
      ...TIDEWATER_CHAMPIONSHIP.councilIds,
      TIDEWATER_CHAMPIONSHIP.championId,
    ] as string[];
    expect(unplaced.sort()).toEqual([...staged, ...championship].sort());
  });
});

describe('Tidewater faction battles', () => {
  it('names the story’s battle trainers and the Preservation Order', () => {
    expect(byId.has(STORY_TRAINERS.orderSentry)).toBe(true);
    expect(byId.has(STORY_TRAINERS.teague)).toBe(true);
    const factionIds = new Set<string>(FACTIONS.map((f) => f.id));
    for (const t of DEFS.filter((x) => x.role.startsWith('faction'))) {
      expect(t.factionId, t.id).toBeDefined();
      expect(factionIds.has(t.factionId as string), `${t.id} ${t.factionId}`).toBe(true);
    }
  });

  it('lists every battle with known trainers of its faction, in the battle’s format', () => {
    const kinds = new Set(TIDEWATER_FACTION_BATTLES.map((b) => b.kind));
    expect([...kinds].sort()).toEqual(['boss', 'endurance', 'single', 'story', 'twoOnOne']);
    for (const b of TIDEWATER_FACTION_BATTLES) {
      expect(b.trainerIds.length, b.id).toBeGreaterThan(0);
      if (b.kind === 'twoOnOne') expect(b.trainerIds, b.id).toHaveLength(2);
      if (b.kind === 'endurance') expect(b.trainerIds.length, b.id).toBeGreaterThanOrEqual(2);
      for (const id of b.trainerIds) {
        const t = trainer(id);
        expect(t.factionId, `${b.id} ${id}`).toBe(b.factionId);
        expect(t.format, `${b.id} ${id}`).toBe(b.format);
        expect(Math.abs(t.storyPos - b.storyPos), `${b.id} ${id}`).toBeLessThanOrEqual(50);
        const p = placementOf.get(id);
        if (p) expect(p.areaId, `${b.id} ${id}`).toBe(b.areaId);
      }
    }
    // Every faction trainer is in some battle.
    const listed = new Set(TIDEWATER_FACTION_BATTLES.flatMap((b) => b.trainerIds as string[]));
    for (const t of DEFS.filter((x) => x.factionId)) expect(listed.has(t.id), t.id).toBe(true);
  });

  it('applies the Order’s doctrine through the halls engine', () => {
    for (const [fid, d] of Object.entries(TIDEWATER_DOCTRINES)) {
      const doctrine: FactionDoctrine = d;
      const c = doctrineCtx(ctx(0), doctrine);
      expect(c.stageBias, fid).toBe(d.stageBias);
      if (d.signatureCall) expect(CONTENT.calls.has(d.signatureCall), fid).toBe(true);
      if (d.profileBias) expect(isArchetype(d.profileBias), fid).toBe(true);
      for (const t of DEFS.filter((x) => x.factionId === (fid as FactionId)))
        for (const m of t.team.members)
          for (const f of memberPool(t, m, d.stageBias))
            expect(CATALOG_FORMS.has(f.id), `${t.id} ${f.id}`).toBe(true);
    }
  });
});

describe('Tidewater championship data', () => {
  it('has a High Council of four and a champion, unplaced, at the engine’s band positions', () => {
    expect(TIDEWATER_COUNCIL_TRAINERS).toHaveLength(4);
    TIDEWATER_COUNCIL_TRAINERS.forEach((s, i) => {
      expect(s.def.role).toBe('councillor');
      expect(s.def.relLevel).toEqual([960 + 10 * i, 960 + 10 * i]);
      expect(s.def.team.members.length).toBeGreaterThanOrEqual(6);
    });
    expect(TIDEWATER_CHAMPION.def.role).toBe('champion');
    expect(TIDEWATER_CHAMPION.def.relLevel).toEqual([930, 930]); // ruling P6 (T25c)
  });

  it('names about twelve returning trainers who exist, and enough culture names', () => {
    const r = TIDEWATER_CHAMPIONSHIP.returning;
    expect(r.length).toBeGreaterThanOrEqual(10);
    expect(r.length).toBeLessThanOrEqual(14);
    for (const x of r) expect(byId.has(x.trainerId), x.trainerId).toBe(true);
    expect(new Set(r.map((x) => x.trainerId)).size).toBe(r.length);
    const names = TIDEWATER_CHAMPIONSHIP.names;
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(63 - r.length);
    const named = new Set(DEFS.map((t) => t.name));
    for (const n of names) expect(named.has(n), n).toBe(false);
  });

  it('returns only trainers whose teams stay in the catalog at an entrant’s final stages', () => {
    const safe = new Set<string>(TIDEWATER_ROSTER_FAMILIES);
    for (const r of TIDEWATER_CHAMPIONSHIP.returning) {
      for (const m of (r.trainer ?? trainer(r.trainerId)).team.members) {
        if (!m.formOverride) {
          expect(safe.has(m.familyId), `${r.trainerId} ${m.familyId}`).toBe(true);
        } else {
          expect(form(m.formOverride).final, `${r.trainerId} ${m.formOverride}`).toBe(true);
          expect(CATALOG_FORMS.has(m.formOverride), `${r.trainerId} ${m.formOverride}`).toBe(true);
        }
      }
    }
  });

  it('draws generated entrants only from families that stay inside the catalog', () => {
    const want = [...CATALOG_FAMILIES]
      .filter((f) => !familyForms(f).some((x) => x.legendary))
      .filter((f) => familyForms(f).every((x) => CATALOG_FORMS.has(x.id)))
      .sort();
    expect([...TIDEWATER_ROSTER_FAMILIES].sort()).toEqual(want);
  });
});
