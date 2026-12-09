/**
 * Validators for the Terrace Highlands trainers, halls, faction battles, championship roster
 * and wild tables (track T24):
 * - catalog-only forms, for wild slots and for every form a trainer could field;
 * - NPC stage matches story position (the area's or the hall's), and pinned branches sit at
 *   the stage story position gives;
 * - AI tier and kit follow the completed-region count;
 * - every hall area has a master, and the halls pass the engine's hall rules;
 * - every catalog form is obtainable as its `obtain` says;
 * - placements stand on reachable floor, one trainer per tile.
 */
import { describe, expect, it } from 'vitest';
import { ROLE_PRIZE_BASE } from '../../../../content/economy/prizes';
import { CONTENT } from '../../../../content/index';
import { TERRACE_CATALOG } from '../../../../content/regions/terrace/habitats/catalog';
import { TERRACE_HABITATS } from '../../../../content/regions/terrace/habitats/terrace';
import {
  TERRACE_AREAS,
  TERRACE_HALL_BUILDINGS,
  TERRACE_REGION,
} from '../../../../content/regions/terrace/region';
import {
  CONTINUUM_DOCTRINE,
  FACTION_BATTLE_SHAPES,
  TERRACE_AREA_STORY,
  TERRACE_CHAMPION,
  TERRACE_CHAMPIONSHIP_STORY_POS,
  TERRACE_COUNCIL,
  TERRACE_ENTRANT_NAMES,
  TERRACE_FACTION_BATTLES,
  TERRACE_FACTION_TRAINERS,
  TERRACE_HALL_IDS,
  TERRACE_HALL_ORDER,
  TERRACE_HALL_TRAINERS,
  TERRACE_HALLS,
  TERRACE_PLACEMENTS,
  TERRACE_RETURNING,
  TERRACE_ROSTER_FAMILY_IDS,
  TERRACE_ROUTE_TRAINERS,
  TERRACE_TRAINERS,
  TERRACE_TRAINERS_BY_ID,
} from '../../../../content/regions/terrace/trainers';
import { CONTENT_ID_PATTERN, type FormId, type HallId, type TrainerId } from '../../../../src/contracts/ids';
import type { TrainerDef } from '../../../../src/contracts/trainer';
import { type Capability, CLIMATES } from '../../../../src/contracts/world';
import { ARCHETYPES } from '../../../../src/engine/ai/profiles';
import { CHAMPIONSHIP_STORY_POS } from '../../../../src/engine/competition/entrant';
import { COUNCIL_BAND_POS, REGIONAL_CHAMPION_BAND_POS } from '../../../../src/engine/competition/finalStage';
import { doctrineCtx, type FactionDoctrine, validateRegionHalls } from '../../../../src/engine/halls';
import { teamOnDifficulty } from '../../../../src/engine/trainers';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill, validateRegion } from '../../../../src/engine/world/validate';
import { regionPack } from '../../../../src/game/campaign/regions';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';
import {
  AREAS,
  area,
  CATALOG_FAMILIES,
  CATALOG_FORMS,
  FORM_CLIMATES,
  familyForms,
  form,
  resolveMember,
} from './fixture';

const placed = TERRACE_TRAINERS.filter((t) => t.role !== 'councillor' && t.role !== 'champion');
const hallTrainerIds = new Set(
  TERRACE_HALL_TRAINERS.flatMap((h) => [h.master.id, ...h.juniors.map((j) => j.id)]),
);
const placementOf = (id: TrainerId) => TERRACE_PLACEMENTS.find((p) => p.trainerId === id);
const stageBiasOf = (t: TrainerDef) => (t.factionId ? CONTINUUM_DOCTRINE.stageBias : 0);

describe('the Terrace catalog copy', () => {
  it('matches the forms the catalog plan binds to the region', () => {
    const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
    const { forms } = slotForms(plan, loadBriefs());
    const fromPlan = planCatalogs(plan, forms).find((c) => c.regionId === 'terrace');
    expect(fromPlan).toBeDefined();
    expect([...TERRACE_CATALOG.exclusive].sort()).toEqual([...(fromPlan?.exclusive ?? [])].sort());
    expect([...TERRACE_CATALOG.shared].sort()).toEqual([...(fromPlan?.shared ?? [])].sort());
    for (const id of CATALOG_FORMS) expect(CONTENT.forms.has(id), id).toBe(true);
  });
});

describe('Terrace wild tables', () => {
  const slots = TERRACE_HABITATS.flatMap((h) => h.slots.map((s) => ({ h, s })));

  it('spawn only catalog forms that are caught wild, in climates their briefs list', () => {
    for (const { h, s } of slots) {
      const at = `${h.id}/${s.formId}`;
      expect(CATALOG_FORMS.has(s.formId), at).toBe(true);
      expect(form(s.formId).obtain, at).toContain('wild');
      expect(FORM_CLIMATES.get(s.formId), at).toContain(h.climate);
    }
    // No form twice in one habitat.
    for (const h of TERRACE_HABITATS)
      expect(new Set(h.slots.map((s) => s.formId)).size, h.id).toBe(h.slots.length);
  });

  it('pass the full region validator with the briefs’ climates', () => {
    const issues = validateRegion({
      region: TERRACE_REGION,
      areas: AREAS,
      habitats: TERRACE_HABITATS,
      catalog: TERRACE_CATALOG,
      forms: new Map([...CATALOG_FORMS].map((id) => [id, { types: form(id).types }])),
      formClimates: (id) => FORM_CLIMATES.get(id),
    });
    expect(issues).toEqual([]);
  });

  it('make every catalog form obtainable as its `obtain` says', () => {
    // The game's tables: the authored slots plus the rare evolved layer (track EVO; integrator
    // ruling: region tests read the region pack).
    const packHabitats = regionPack('terrace')?.habitats ?? TERRACE_HABITATS;
    const wild = new Set<FormId>(packHabitats.flatMap((h) => h.slots.map((x) => x.formId)));
    const habitatIds = new Set<string>(TERRACE_HABITATS.map((h) => h.id));
    const climates = new Set(
      Object.entries(TERRACE_REGION.climateMap).flatMap(([c, ids]) => (ids.length ? [c] : [])),
    );
    const underClimates = new Set(
      TERRACE_AREAS.map(area)
        .filter((a) => a.meta.kind === 'underground')
        .map((a) => a.meta.climate),
    );
    const obtainable = new Set<FormId>();
    const problems: string[] = [];
    for (const id of CATALOG_FORMS) {
      const f = form(id);
      if (f.obtain.includes('wild') && wild.has(id)) obtainable.add(id);
      if (f.obtain.includes('legendary')) obtainable.add(id); // a story encounter, placed by the story tracks
      // A first-stage wild form needs a slot here; an evolved one may also come by evolution.
      if (f.obtain.includes('wild') && !f.obtain.includes('evolution') && !wild.has(id))
        problems.push(`${id} is caught wild but has no slot`);
    }
    // Evolution: from an obtainable catalog form, by an edge whose habitat condition the region meets.
    for (let pass = 0; pass < 4; pass++)
      for (const id of CATALOG_FORMS) {
        if (obtainable.has(id) || !form(id).obtain.includes('evolution')) continue;
        const from = [...CATALOG_FORMS].filter(
          (p) => obtainable.has(p) && form(p).evolutions.some((e) => e.to === id),
        );
        const ok = from.some((p) =>
          form(p)
            .evolutions.filter((e) => e.to === id)
            .some((e) =>
              e.conditions.every((c) => {
                if (c.kind !== 'habitat') return true;
                if (c.habitatId !== undefined && !habitatIds.has(c.habitatId)) return false;
                if (c.climate !== undefined && !climates.has(c.climate)) return false;
                if (c.underground && c.climate !== undefined && !underClimates.has(c.climate)) return false;
                return !(c.underground && underClimates.size === 0);
              }),
            ),
        );
        if (ok) obtainable.add(id);
      }
    for (const id of CATALOG_FORMS) if (!obtainable.has(id)) problems.push(`${id} is not obtainable`);
    expect(problems).toEqual([]);
    expect(obtainable.size).toBe(CATALOG_FORMS.size);
  });
});

describe('Terrace trainers', () => {
  it('have unique kebab-case ids, the region, a known class, AI profile and prize class', () => {
    const ids = TERRACE_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of TERRACE_TRAINERS) {
      expect(CONTENT_ID_PATTERN.test(t.id), t.id).toBe(true);
      expect(t.regionId, t.id).toBe('terrace');
      if (t.classId !== undefined) expect(CONTENT.classes.has(t.classId), `${t.id} class`).toBe(true);
      expect(ARCHETYPES as readonly string[], `${t.id} profile`).toContain(t.aiProfile);
      expect(ROLE_PRIZE_BASE[t.role], `${t.id} prize`).toBeGreaterThan(0);
      expect(t.relLevel[0], t.id).toBeLessThanOrEqual(t.relLevel[1]);
      expect(t.intro.length * t.defeat.length, t.id).toBeGreaterThan(0);
      for (const line of [...t.intro, ...t.defeat])
        expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(100);
    }
    // Every trainer is a person with a distinct name in the region.
    const names = TERRACE_TRAINERS.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('field only catalog forms: every form a member could resolve to is in the region catalog', () => {
    const problems: string[] = [];
    for (const t of TERRACE_TRAINERS)
      for (const m of t.team.members) {
        if (!CATALOG_FAMILIES.has(m.familyId))
          problems.push(`${t.id}: family ${m.familyId} is not in the catalog`);
        const r = resolveMember(t, m, stageBiasOf(t));
        for (const f of r.candidates)
          if (!CATALOG_FORMS.has(f.id)) problems.push(`${t.id}: ${m.familyId} could field ${f.id}`);
        if (form(r.candidates[0]?.id ?? '').legendary) problems.push(`${t.id}: fields a legendary`);
      }
    expect(problems).toEqual([]);
  });

  it('field the stage their story position gives; a pinned form sits at that stage', () => {
    const problems: string[] = [];
    for (const t of TERRACE_TRAINERS) {
      const seen = new Set<string>();
      for (const m of t.team.members) {
        const r = resolveMember(t, m, stageBiasOf(t));
        if (m.formOverride !== undefined) {
          const f = form(m.formOverride);
          if (f.familyId !== m.familyId) problems.push(`${t.id}: ${f.id} is not of ${m.familyId}`);
          if (f.stage !== r.best)
            problems.push(`${t.id}: pins ${f.id} (stage ${f.stage}), story gives ${r.best}`);
        }
        // No form twice, and no family twice (two members could resolve to the same form).
        if (seen.has(m.familyId)) problems.push(`${t.id}: family ${m.familyId} twice`);
        seen.add(m.familyId);
      }
    }
    expect(problems).toEqual([]);
  });

  it('take their story position from where they stand: area, hall or championship', () => {
    for (const t of placed) {
      const p = placementOf(t.id);
      if (hallTrainerIds.has(t.id)) {
        const hall = TERRACE_HALLS.find((h) => h.hallMasterId === t.id || h.juniorTrainerIds.includes(t.id));
        expect(t.storyPos, t.id).toBe(hall?.storyPos);
        expect(p?.areaId, t.id).toBe(hall?.areaId);
      } else expect(t.storyPos, t.id).toBe(TERRACE_AREA_STORY[p?.areaId as keyof typeof TERRACE_AREA_STORY]);
    }
    expect(TERRACE_CHAMPIONSHIP_STORY_POS).toBe(CHAMPIONSHIP_STORY_POS);
    for (const t of [...TERRACE_COUNCIL, TERRACE_CHAMPION])
      expect(t.storyPos, t.id).toBe(CHAMPIONSHIP_STORY_POS);
  });

  it('use small routine teams, two or more in doubles, and stand inside their area’s story order', () => {
    for (const t of [...TERRACE_ROUTE_TRAINERS, ...TERRACE_FACTION_TRAINERS]) {
      const n = t.team.members.length;
      expect(n, t.id).toBeGreaterThanOrEqual(t.format === 'doubles' ? 2 : 1);
      expect(n, t.id).toBeLessThanOrEqual(t.role === 'factionLeader' ? 6 : t.role === 'factionAdmin' ? 5 : 4);
    }
    // Later areas never put a trainer below an earlier area's weakest one.
    const byStory = [...TERRACE_ROUTE_TRAINERS].sort((a, b) => a.storyPos - b.storyPos);
    let floor = 0;
    let lastStory = -1;
    let stopMin = Number.POSITIVE_INFINITY;
    for (const t of byStory) {
      if (t.storyPos !== lastStory) {
        if (lastStory >= 0) floor = Math.max(floor, stopMin);
        stopMin = Number.POSITIVE_INFINITY;
        lastStory = t.storyPos;
      }
      stopMin = Math.min(stopMin, t.relLevel[0]);
      expect(t.relLevel[1], t.id).toBeGreaterThanOrEqual(floor);
    }
  });

  it('stand on reachable floor, one per tile, away from doors and objects', () => {
    expect(TERRACE_PLACEMENTS.map((p) => p.trainerId).sort()).toEqual(placed.map((t) => t.id).sort());
    const stepvale = area('stepvale');
    const reached = floodFill(
      { areaId: 'stepvale' as never, x: stepvale.spawn.x, y: stepvale.spawn.y },
      AREAS,
      new Set<Capability>(['climb', 'water', 'light', 'dig', 'sand']),
      (a) => a.meta.regionId === 'terrace',
    );
    const used = new Set<string>();
    for (const p of TERRACE_PLACEMENTS) {
      const a = area(p.areaId);
      const at = `${p.trainerId} at ${p.areaId} (${p.x}, ${p.y})`;
      expect(a.meta.regionId, at).toBe('terrace');
      expect(p.x >= 0 && p.y >= 0 && p.x < a.width && p.y < a.height, at).toBe(true);
      const flags = a.flags[p.y * a.width + p.x] ?? 0;
      expect(flags & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER | TILE_FLAGS.ENCOUNTER | TILE_FLAGS.DIG), at).toBe(
        0,
      );
      expect(reached.get(p.areaId)?.has(p.y * a.width + p.x), at).toBe(true);
      for (const w of a.warps) expect(w.x === p.x && w.y === p.y, at).toBe(false);
      for (const o of a.objects) expect(o.x === p.x && o.y === p.y, at).toBe(false);
      expect(a.spawn.x === p.x && a.spawn.y === p.y, at).toBe(false);
      const key = `${p.areaId}:${p.x},${p.y}`;
      expect(used.has(key), at).toBe(false);
      used.add(key);
    }
  });
});

describe('Terrace halls', () => {
  const halls = new Map<HallId, (typeof TERRACE_HALLS)[number]>(TERRACE_HALLS.map((h) => [h.id, h]));

  it('give every hall area a hall with a master, and pass the engine’s hall rules', () => {
    expect(TERRACE_REGION.hallIds).toEqual([...TERRACE_HALL_IDS]);
    expect(TERRACE_HALLS.map((h) => h.areaId).sort()).toEqual(
      TERRACE_HALL_BUILDINGS.map((b) => b.area).sort(),
    );
    const hallAreas = TERRACE_AREAS.map(area).filter((a) => a.meta.kind === 'hall');
    for (const a of hallAreas) {
      const h = TERRACE_HALLS.find((x) => x.areaId === a.meta.id);
      expect(h, a.meta.id).toBeDefined();
      expect(TERRACE_TRAINERS_BY_ID.get(h?.hallMasterId as TrainerId)?.role, a.meta.id).toBe('hallMaster');
    }
    expect(validateRegionHalls(TERRACE_REGION, halls, TERRACE_TRAINERS_BY_ID)).toEqual([]);
  });

  it('have 2–4 juniors in the hall’s format, a team the size the hall says, and distinct identities', () => {
    for (const h of TERRACE_HALLS) {
      const master = TERRACE_TRAINERS_BY_ID.get(h.hallMasterId) as TrainerDef;
      expect(teamOnDifficulty(master, 'normal').length, h.id).toBe(h.leaderTeamSize);
      expect(h.juniorTrainerIds.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length, h.id).toBeLessThanOrEqual(4);
      for (const j of h.juniorTrainerIds) {
        const t = TERRACE_TRAINERS_BY_ID.get(j) as TrainerDef;
        expect(t.format, j).toBe(h.format);
        expect(t.relLevel[1], j).toBeLessThan(master.relLevel[0]);
      }
      // The placement puts the master on the dais.
      const p = placementOf(h.hallMasterId);
      const a = area(h.areaId);
      const tile = p ? a.tiles[a.ground[p.y * a.width + p.x] ?? 0] : undefined;
      expect(tile?.key, h.id).toBe('hall-dais');
    }
    const keys = TERRACE_HALLS.map((h) => `${h.identity ?? '-'}|${h.philosophy}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(TERRACE_HALLS.map((h) => h.crestId)).size).toBe(TERRACE_HALLS.length);
    // Element and strategy both vary: at least two halls have no element and they differ in format.
    expect(TERRACE_HALLS.filter((h) => h.identity === undefined).length).toBeGreaterThanOrEqual(2);
    expect(new Set(TERRACE_HALLS.map((h) => h.format)).size).toBe(2);
  });

  it('rise in story order', () => {
    const order = TERRACE_HALL_IDS.map((id) => halls.get(id));
    for (let i = 1; i < order.length; i++) {
      expect(order[i]?.storyPos).toBeGreaterThan(order[i - 1]?.storyPos ?? 0);
      expect(order[i]?.relLevel[0]).toBeGreaterThan(order[i - 1]?.relLevel[0] ?? 0);
    }
    expect(TERRACE_HALL_ORDER.map((h) => h.area)).toEqual(order.map((h) => h?.areaId));
  });
});

describe('Terrace faction battles', () => {
  it('put every faction trainer in exactly one battle of a §17 shape, in one area at one story position', () => {
    const inBattles = TERRACE_FACTION_BATTLES.flatMap((b) => b.trainerIds);
    expect([...inBattles].sort()).toEqual(TERRACE_FACTION_TRAINERS.map((t) => t.id).sort());
    expect(new Set(inBattles).size).toBe(inBattles.length);
    for (const b of TERRACE_FACTION_BATTLES) {
      expect(FACTION_BATTLE_SHAPES).toContain(b.shape);
      for (const id of b.trainerIds) {
        const t = TERRACE_TRAINERS_BY_ID.get(id) as TrainerDef;
        expect(t.factionId, id).toBe(b.factionId);
        expect(t.storyPos, id).toBe(b.storyPos);
        expect(placementOf(id)?.areaId, id).toBe(b.areaId);
        if (b.shape === 'twoVsOne' || b.shape === 'coopRival') expect(t.format, id).toBe('doubles');
      }
      if (b.shape === 'twoVsOne') expect(b.trainerIds).toHaveLength(2);
      if (b.shape === 'endurance') expect(b.trainerIds.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('match the story bible: the Continuum’s acolytes, two admins and Ness; a doctrine the engine accepts', () => {
    const count = (role: string) => TERRACE_FACTION_TRAINERS.filter((t) => t.role === role).length;
    expect([count('factionGrunt'), count('factionAdmin'), count('factionLeader')]).toEqual([10, 2, 1]);
    expect(new Set(TERRACE_FACTION_TRAINERS.map((t) => t.factionId))).toEqual(new Set(['continuum']));
    const doctrine: FactionDoctrine = CONTINUUM_DOCTRINE;
    expect(doctrineCtx({ k: 0, difficulty: 'normal', saveSeed: 1 }, doctrine).stageBias).toBe(0);
    expect(CONTENT.calls.has(doctrine.signatureCall as never)).toBe(true);
  });
});

describe('Terrace championship', () => {
  it('has four High Council members and a champion at the engine’s band positions', () => {
    expect(TERRACE_COUNCIL.map((t) => t.role)).toEqual([
      'councillor',
      'councillor',
      'councillor',
      'councillor',
    ]);
    expect(TERRACE_COUNCIL.map((t) => t.relLevel[0])).toEqual([...COUNCIL_BAND_POS]);
    expect(TERRACE_CHAMPION.role).toBe('champion');
    expect(TERRACE_CHAMPION.relLevel).toEqual([REGIONAL_CHAMPION_BAND_POS, REGIONAL_CHAMPION_BAND_POS]);
    for (const t of [...TERRACE_COUNCIL, TERRACE_CHAMPION]) {
      expect(teamOnDifficulty(t, 'normal').length, t.id).toBeGreaterThanOrEqual(6);
      expect(teamOnDifficulty(t, 'normal').length, t.id).toBeLessThanOrEqual(8);
      expect(t.classId, t.id).toBeDefined();
    }
  });

  it('lists about 12 returning named trainers and a name list for the generated entrants', () => {
    expect(TERRACE_RETURNING.length).toBe(12);
    for (const r of TERRACE_RETURNING) {
      const t = TERRACE_TRAINERS_BY_ID.get(r.trainerId);
      expect(t, r.trainerId).toBeDefined();
      expect(['route', 'hallMaster']).toContain(t?.role);
    }
    expect(new Set(TERRACE_RETURNING.map((r) => r.trainerId)).size).toBe(TERRACE_RETURNING.length);
    expect(new Set(TERRACE_ENTRANT_NAMES).size).toBe(TERRACE_ENTRANT_NAMES.length);
    expect(TERRACE_ENTRANT_NAMES.length).toBeGreaterThanOrEqual(51);
    const trainerNames = new Set(TERRACE_TRAINERS.map((t) => t.name));
    for (const n of TERRACE_ENTRANT_NAMES) expect(trainerNames.has(n), n).toBe(false);
  });

  it('offers the roster generator exactly the catalog families that never leave the catalog', () => {
    const want = [...CATALOG_FAMILIES].filter((id) => {
      const forms = familyForms(id);
      return forms.every((f) => CATALOG_FORMS.has(f.id) && !f.legendary);
    });
    expect([...TERRACE_ROSTER_FAMILY_IDS].sort()).toEqual(want.sort());
  });
});

describe('Terrace climates', () => {
  it('has every climate in the region (the wild tables rely on it)', () => {
    for (const c of CLIMATES) expect(TERRACE_REGION.climateMap[c].length, c).toBeGreaterThan(0);
  });
});
