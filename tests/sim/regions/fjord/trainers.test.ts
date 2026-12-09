/**
 * Validators for the Fjord Isles' trainers (track T24): catalog-only forms, NPC stage by story
 * position, placement inside the area's band positions, every hall area with a master and
 * 2–4 hall trainers, faction battles per the story bible, the championship staff and roster
 * inputs, AI tier and kit by completed-region count, prizes and dialogue.
 */

import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FJORD_HABITATS } from '../../../../content/regions/fjord/habitats/habitats';
import {
  FJORD_HALL_BUILDINGS,
  FJORD_OUTDOOR_AREAS,
  FJORD_REGION,
} from '../../../../content/regions/fjord/region';
import {
  FJORD_CHAMPION,
  FJORD_CHAMPIONSHIP_STORY_POS,
  FJORD_COUNCIL,
  FJORD_ENTRANT_NAMES,
  FJORD_FACTION_BEATS,
  FJORD_FACTION_TRAINERS,
  FJORD_HALL_TRAINERS,
  FJORD_HALLS,
  FJORD_PLACED_TRAINERS,
  FJORD_PLACES,
  FJORD_RETURNING_ENTRANTS,
  FJORD_ROUTE_TRAINERS,
  FJORD_TRAINERS,
  FJORD_TRAINERS_BY_ID,
  membersOn,
} from '../../../../content/regions/fjord/trainers';
import { FACTIONS } from '../../../../content/story/factions';
import { STORY_BANNED_WORDS } from '../../../../content/story/tone';
import { bandFor } from '../../../../src/contracts/bands';
import { CONTENT_ID_PATTERN, type FamilyId, TYPE_IDS, type TypeId } from '../../../../src/contracts/ids';
import { DIFFICULTIES, type TrainerDef } from '../../../../src/contracts/trainer';
import { isArchetype } from '../../../../src/engine/ai/profiles';
import {
  COUNCIL_BAND_POS,
  defaultArchetypes,
  generateEntrants,
  REGIONAL_CHAMPION_BAND_POS,
  validateRoster,
} from '../../../../src/engine/competition';
import { prizeFor } from '../../../../src/engine/economy';
import {
  HALL_LEADER_TEAM_MAX,
  HALL_LEADER_TEAM_MIN,
  validateRegionHalls,
} from '../../../../src/engine/halls';
import { kitTierFor } from '../../../../src/engine/scaling';
import { lintDialogue } from '../../../../src/engine/story/tone';
import { buildNpcTeam, npcAiTierOf } from '../../../../src/engine/trainers';
import { loadDenylist, scanText } from '../../../../tools/namescan/scan.mjs';
import { CATALOG_FORMS, familyForms, memberStage, possibleForms } from './fixtures';

/** Franchise and league terms the region's words must not use (CLAUDE.md): the repository denylist. */
const DENYLIST = loadDenylist();
const LEAGUE_TERMS = { test: (text: string) => scanText(text, DENYLIST).length > 0 };

const hallOf = new Map(FJORD_HALLS.map((h) => [h.id as string, h]));

describe('Fjord Isles trainers: data', () => {
  it('have unique kebab-case ids, all in the Fjord Isles, each with a team', () => {
    const ids = FJORD_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of FJORD_TRAINERS) {
      expect(CONTENT_ID_PATTERN.test(t.id), t.id).toBe(true);
      expect(t.regionId).toBe('fjord');
      expect(t.team.members.length, t.id).toBeGreaterThan(0);
      if (t.format === 'doubles') expect(t.team.members.length, t.id).toBeGreaterThanOrEqual(2);
      const [p0, p1] = t.relLevel;
      expect(Number.isInteger(p0) && Number.isInteger(p1) && p0 >= 0 && p0 <= p1 && p1 <= 1000, t.id).toBe(
        true,
      );
      expect(Number.isInteger(t.storyPos) && t.storyPos >= 0 && t.storyPos <= 1000, t.id).toBe(true);
      // No id collides with another registered trainer.
      expect(CONTENT.trainers.has(t.id), t.id).toBe(false);
    }
  });

  it('field only Fjord catalog forms, one family once per team', () => {
    for (const t of FJORD_TRAINERS) {
      const fams = t.team.members.map((x) => x.familyId);
      expect(new Set(fams).size, t.id).toBe(fams.length);
      for (const mem of t.team.members)
        for (const f of possibleForms(t, mem))
          expect(CATALOG_FORMS.has(f.id), `${t.id}: ${mem.familyId} may field ${f.id}`).toBe(true);
    }
  });

  it('pin a form only at the stage story position picks (NPC stage matches story position)', () => {
    for (const t of FJORD_TRAINERS)
      for (const mem of t.team.members) {
        if (mem.formOverride === undefined) continue;
        const f = CONTENT.forms.get(mem.formOverride);
        expect(f?.familyId, `${t.id}: ${mem.formOverride}`).toBe(mem.familyId);
        expect(f?.stage, `${t.id}: ${mem.formOverride}`).toBe(memberStage(t, mem));
      }
  });

  it('use registered classes and known AI profiles', () => {
    for (const t of FJORD_TRAINERS) {
      if (t.classId !== undefined) expect(CONTENT.classes.has(t.classId), `${t.id}: ${t.classId}`).toBe(true);
      expect(isArchetype(t.aiProfile), `${t.id}: ${t.aiProfile}`).toBe(true);
    }
  });

  it('speak in short lines, within the tone rules and with no league terms', () => {
    for (const t of FJORD_TRAINERS) {
      expect(t.intro.length, t.id).toBeGreaterThan(0);
      expect(t.defeat.length, t.id).toBeGreaterThan(0);
      expect(lintDialogue([t.intro, t.defeat], { banned: STORY_BANNED_WORDS }), t.id).toEqual([]);
      for (const line of [t.name, t.title, ...t.intro, ...t.defeat])
        expect(LEAGUE_TERMS.test(line), `${t.id}: ${line}`).toBe(false);
    }
    for (const h of FJORD_HALLS)
      for (const line of [h.philosophy, h.teaches]) expect(LEAGUE_TERMS.test(line), line).toBe(false);
  });

  it('pay a prize for every role at k = 0 and k = 7 (economy prize classes)', () => {
    for (const t of FJORD_TRAINERS)
      for (const k of [0, 7]) expect(prizeFor(t, { k }), `${t.id} at k ${k}`).toBeGreaterThan(0);
  });
});

describe('Fjord Isles trainers: placement', () => {
  it('place field trainers in outdoor areas, at the area’s story position and inside its band positions', () => {
    expect(FJORD_PLACES.map((p) => p.areaId)).toEqual([...FJORD_OUTDOOR_AREAS]);
    for (const { areaId, trainer: t } of FJORD_ROUTE_TRAINERS) {
      const place = FJORD_PLACES.find((p) => p.areaId === areaId);
      expect(place, `${t.id} in ${areaId}`).toBeDefined();
      expect(t.role).toBe('route');
      expect(t.storyPos, t.id).toBe(place?.storyPos);
      expect(t.relLevel[0], t.id).toBeGreaterThanOrEqual(place?.relLevel[0] ?? 0);
      expect(t.relLevel[1], t.id).toBeLessThanOrEqual(place?.relLevel[1] ?? 0);
    }
    // At least one route or town trainer in every outdoor area.
    for (const p of FJORD_PLACES)
      expect(
        FJORD_ROUTE_TRAINERS.some((x) => x.areaId === p.areaId),
        p.areaId,
      ).toBe(true);
    expect(FJORD_ROUTE_TRAINERS.length).toBeGreaterThanOrEqual(30);
  });

  it('list the habitats each place holds, matching the world’s habitat ids', () => {
    const habitats = new Set(FJORD_PLACES.flatMap((p) => p.habitats));
    expect(habitats.size).toBe(FJORD_PLACES.flatMap((p) => p.habitats).length);
    expect([...habitats].sort()).toEqual(FJORD_HABITATS.map((h) => h.id).sort());
  });

  it('rise along the walk: story positions grow and band positions never fall', () => {
    for (let i = 1; i < FJORD_PLACES.length; i++) {
      const a = FJORD_PLACES[i - 1];
      const b = FJORD_PLACES[i];
      expect(b?.storyPos ?? 0).toBeGreaterThan(a?.storyPos ?? 0);
      expect(b?.relLevel[1] ?? 0, b?.areaId).toBeGreaterThanOrEqual(a?.relLevel[1] ?? 0);
    }
  });
});

describe('Fjord Isles halls', () => {
  it('give every hall building a HallDef with a master and 2–4 hall trainers placed inside', () => {
    expect(FJORD_HALLS.map((h) => h.id).sort()).toEqual(FJORD_HALL_BUILDINGS.map((h) => h.hall).sort());
    for (const h of FJORD_HALLS) {
      expect(h.areaId).toBe(h.id);
      const master = FJORD_TRAINERS_BY_ID.get(h.hallMasterId);
      expect(master?.role, h.id).toBe('hallMaster');
      // Owner decision v0.76: the HallDef's size is the Normal team's (Hard and Master add members).
      expect(master ? membersOn(master, 'normal').length : 0).toBe(h.leaderTeamSize);
      expect(h.leaderTeamSize).toBeGreaterThanOrEqual(HALL_LEADER_TEAM_MIN);
      expect(h.leaderTeamSize).toBeLessThanOrEqual(HALL_LEADER_TEAM_MAX);
      expect(h.juniorTrainerIds.length).toBeGreaterThanOrEqual(2);
      expect(h.juniorTrainerIds.length).toBeLessThanOrEqual(4);
      expect(h.storyPos).toBe(master?.storyPos);
      for (const id of [h.hallMasterId, ...h.juniorTrainerIds]) {
        const t = FJORD_TRAINERS_BY_ID.get(id);
        expect(t, id).toBeDefined();
        expect(t?.storyPos, id).toBe(h.storyPos);
        expect(t?.format, id).toBe(h.format);
        expect(FJORD_HALL_TRAINERS.find((p) => p.trainer.id === id)?.areaId, id).toBe(h.areaId);
        // Hall trainers are weaker than their master.
        if (id !== h.hallMasterId) expect(t?.relLevel[1] ?? 0, id).toBeLessThan(h.relLevel[0]);
      }
    }
    // Every hall area has exactly one master.
    for (const b of FJORD_HALL_BUILDINGS)
      expect(
        FJORD_HALL_TRAINERS.filter((p) => p.areaId === b.hall && p.trainer.role === 'hallMaster'),
        b.hall,
      ).toHaveLength(1);
  });

  it('pass the hall engine’s region validator with the halls in story order', () => {
    const halls = new Map(FJORD_HALLS.map((h) => [h.id, h]));
    const region = { ...FJORD_REGION, hallIds: FJORD_HALLS.map((h) => h.id) };
    expect(validateRegionHalls(region, halls, FJORD_TRAINERS_BY_ID)).toEqual([]);
    for (let i = 1; i < FJORD_HALLS.length; i++) {
      expect(FJORD_HALLS[i]?.storyPos ?? 0).toBeGreaterThan(FJORD_HALLS[i - 1]?.storyPos ?? 0);
      expect(FJORD_HALLS[i]?.relLevel[0] ?? 0).toBeGreaterThan(FJORD_HALLS[i - 1]?.relLevel[1] ?? 0);
    }
  });

  it('specialise by element: most of a master’s families carry the hall’s type; the last hall is doubles', () => {
    for (const h of FJORD_HALLS) {
      const master = FJORD_TRAINERS_BY_ID.get(h.hallMasterId) as TrainerDef;
      if (!h.identity) {
        expect(h.format).toBe('doubles');
        continue;
      }
      const typed = master.team.members.filter((mem) =>
        familyForms(mem.familyId).some((f) => f.types.includes(h.identity as TypeId)),
      );
      expect(typed.length * 2, h.id).toBeGreaterThanOrEqual(master.team.members.length);
    }
    expect(new Set(FJORD_HALLS.map((h) => h.identity ?? h.format)).size).toBe(FJORD_HALLS.length);
    expect(FJORD_HALLS.at(-1)?.format).toBe('doubles');
  });

  it('leave no hall trainer unplaced and no hall trainer outside a hall', () => {
    for (const { areaId, trainer: t } of FJORD_HALL_TRAINERS) {
      const h = hallOf.get(areaId);
      expect(h, t.id).toBeDefined();
      expect([h?.hallMasterId, ...(h?.juniorTrainerIds ?? [])]).toContain(t.id);
    }
  });
});

describe('Fjord Isles faction battles', () => {
  it('belong to the region’s factions from the story bible, at the story’s beats', () => {
    const fjordFactions = new Set(FACTIONS.filter((f) => f.home === 'fjord').map((f) => f.id as string));
    expect(fjordFactions).toEqual(new Set(['liberation-front', 'copperhold']));
    for (const { trainer: t, beat, areaId } of FJORD_FACTION_TRAINERS) {
      expect(fjordFactions.has(t.factionId as string), t.id).toBe(true);
      expect(['factionGrunt', 'factionAdmin', 'factionLeader']).toContain(t.role);
      expect(t.storyPos).toBe(FJORD_FACTION_BEATS[beat].storyPos);
      expect(areaId).toBe(FJORD_FACTION_BEATS[beat].areaId);
    }
    for (const t of FJORD_TRAINERS)
      if (!t.role.startsWith('faction')) expect(t.factionId, t.id).toBeUndefined();
  });

  it('match the economy’s expected counts: 10 grunts, 2 admins, 1 leader; Hale leads the Front', () => {
    const n = (role: string) => FJORD_FACTION_TRAINERS.filter((x) => x.trainer.role === role).length;
    expect(n('factionGrunt')).toBe(10);
    expect(n('factionAdmin')).toBe(2);
    expect(n('factionLeader')).toBe(1);
    const leader = FJORD_FACTION_TRAINERS.find((x) => x.trainer.role === 'factionLeader')?.trainer;
    expect(leader?.name).toBe('Tamsin Hale');
    expect(leader?.factionId).toBe('liberation-front');
    expect(FJORD_FACTION_TRAINERS.some((x) => x.trainer.format === 'doubles')).toBe(true);
    // The bible's order: premise at the lighthouse, the mine, the drowned church, then Hale.
    const b = FJORD_FACTION_BEATS;
    expect(b.frontLighthouse.storyPos).toBeLessThan(b.copperholdMine.storyPos);
    expect(b.copperholdCaptain.storyPos).toBeLessThan(b.frontLieutenant.storyPos);
    expect(b.frontLieutenant.storyPos).toBeLessThan(b.hale.storyPos);
  });
});

describe('Fjord Isles championship', () => {
  it('has a High Council of four at the council band positions and the champion at its ruled position', () => {
    expect(FJORD_COUNCIL).toHaveLength(4);
    FJORD_COUNCIL.forEach((t, i) => {
      expect(t.role).toBe('councillor');
      expect(t.relLevel).toEqual([COUNCIL_BAND_POS[i], COUNCIL_BAND_POS[i]]);
      expect(t.storyPos).toBe(FJORD_CHAMPIONSHIP_STORY_POS);
      expect(t.team.members.length).toBeGreaterThanOrEqual(6);
    });
    expect(FJORD_CHAMPION.role).toBe('champion');
    expect(FJORD_CHAMPION.relLevel).toEqual([REGIONAL_CHAMPION_BAND_POS, REGIONAL_CHAMPION_BAND_POS]);
    expect(FJORD_CHAMPION.team.members.length).toBeGreaterThanOrEqual(6);
    // Every placed trainer stands below the council.
    for (const p of FJORD_PLACED_TRAINERS)
      expect(p.trainer.relLevel[1], p.trainer.id).toBeLessThan(COUNCIL_BAND_POS[0] ?? 0);
  });

  it('names about 12 returning trainers and enough culture names for the generated entrants', () => {
    expect(FJORD_RETURNING_ENTRANTS.length).toBeGreaterThanOrEqual(10);
    expect(FJORD_RETURNING_ENTRANTS.length).toBeLessThanOrEqual(14);
    for (const r of FJORD_RETURNING_ENTRANTS) {
      const t = FJORD_TRAINERS_BY_ID.get(r.trainerId);
      expect(t?.role, r.trainerId).toBe('route');
    }
    expect(new Set(FJORD_ENTRANT_NAMES).size).toBe(FJORD_ENTRANT_NAMES.length);
    expect(FJORD_ENTRANT_NAMES.length).toBeGreaterThanOrEqual(46);
    const used = new Set(FJORD_TRAINERS.flatMap((t) => t.name.split(/ and | /)));
    for (const n of FJORD_ENTRANT_NAMES) expect(used.has(n), n).toBe(false);
    for (const n of FJORD_ENTRANT_NAMES) expect(LEAGUE_TERMS.test(n), n).toBe(false);
  });

  it('feeds the roster generator a legal 63-entrant field at k = 0 and k = 7', () => {
    const fjordFamilies = new Set(
      [...CATALOG_FORMS].map((f) => CONTENT.forms.get(f)?.familyId).filter((x): x is FamilyId => !!x),
    );
    const typesOf = new Map(
      [...CONTENT.families.values()].map((fam) => [
        fam.id,
        [
          ...new Set(
            familyForms(fam.id)
              .filter((f) => f.stage === 1)
              .flatMap((f) => f.types),
          ),
        ] as TypeId[],
      ]),
    );
    const regionFamilies = [...fjordFamilies]
      .filter((id) => !familyForms(id).some((f) => f.legendary))
      .map((familyId) => ({ familyId, types: typesOf.get(familyId) ?? [] }));
    const travel = [...CONTENT.families.keys()]
      .filter((id) => !fjordFamilies.has(id))
      .filter((id) => !familyForms(id).some((f) => f.legendary))
      .map((familyId) => ({ familyId, types: typesOf.get(familyId) ?? [] }));
    for (const k of [0, 7]) {
      const entrants = generateEntrants({
        regionId: 'fjord',
        band: bandFor(k),
        k,
        saveSeed: 1234,
        regionFamilies,
        travelFamilies: k === 0 ? [] : travel,
        rivals: [],
        returning: FJORD_RETURNING_ENTRANTS.map((r) => ({
          trainer: FJORD_TRAINERS_BY_ID.get(r.trainerId) as TrainerDef,
          tier: r.tier,
        })),
        names: FJORD_ENTRANT_NAMES,
        archetypes: defaultArchetypes(),
      });
      expect(entrants).toHaveLength(63);
      const issues = validateRoster(entrants, typesOf);
      expect(issues, `k ${k}`).toEqual([]);
      expect(entrants.filter((e) => e.source === 'returning')).toHaveLength(FJORD_RETURNING_ENTRANTS.length);
    }
    expect(TYPE_IDS.length).toBe(19);
  });
});

describe('Fjord Isles trainers: AI tier and kit by completed regions', () => {
  it('builds every team at each k and difficulty with the scaling tables’ AI tier and kit', () => {
    for (const t of FJORD_TRAINERS)
      for (const k of [0, 3, 7])
        for (const difficulty of DIFFICULTIES) {
          const team = buildNpcTeam(t, { k, difficulty, saveSeed: 99 }, { db: CONTENT });
          expect(team.aiTier, `${t.id} k ${k} ${difficulty}`).toBe(npcAiTierOf(t, { k, difficulty }));
          expect(team.kitTier, `${t.id} k ${k} ${difficulty}`).toBe(kitTierFor(t.role, k, difficulty));
          for (const kd of team.kindrels)
            expect(CATALOG_FORMS.has(kd.formId), `${t.id}: ${kd.formId}`).toBe(true);
        }
  });

  it('gives the expected sophistication at the ends: route k0 (1, 0), hall master k0 (1, 2: the eased first leg, curve1), champion k7 (4, 9)', () => {
    const route = FJORD_ROUTE_TRAINERS[0]?.trainer as TrainerDef;
    const master = FJORD_TRAINERS_BY_ID.get(FJORD_HALLS[0]?.hallMasterId as never) as TrainerDef;
    const at = (t: TrainerDef, k: number) =>
      buildNpcTeam(t, { k, difficulty: 'normal', saveSeed: 5 }, { db: CONTENT });
    expect([at(route, 0).aiTier, at(route, 0).kitTier]).toEqual([1, 0]);
    expect([at(master, 0).aiTier, at(master, 0).kitTier]).toEqual([1, 2]);
    expect([at(FJORD_CHAMPION, 7).aiTier, at(FJORD_CHAMPION, 7).kitTier]).toEqual([4, 9]);
    // Kit 0 carries no class; class perks arrive with kit 2.
    expect(at(route, 0).classId).toBeUndefined();
    expect(at(master, 0).classId).toBe(master.classId);
  });
});
