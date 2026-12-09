/**
 * First Wilds trainers and halls (track T24): catalog-only teams, NPC stage by story position,
 * pinned forms only where a branch leaves the region, every hall area with a master, hall
 * rules, faction battles, placements on free walkable tiles, prizes, classes and AI profiles.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import { FIRST_WILDS_HALL_AREAS, FIRST_WILDS_REGION } from '../../../../content/regions/first-wilds/region';
import {
  DOMINION,
  DOMINION_DOCTRINE,
  FACTION_BATTLE_KINDS,
  FIRST_WILDS_CHAMPION,
  FIRST_WILDS_COUNCIL,
  FIRST_WILDS_FACTION_BATTLES,
  FIRST_WILDS_FACTION_TRAINERS,
  FIRST_WILDS_HALL_DEFS,
  FIRST_WILDS_HALL_IDS,
  FIRST_WILDS_HALLS,
  FIRST_WILDS_PLACED,
  FIRST_WILDS_REGION_WITH_HALLS,
  FIRST_WILDS_ROUTE_TRAINERS,
  FIRST_WILDS_TRAINER_MAP,
  FIRST_WILDS_TRAINER_SPOTS,
  FIRST_WILDS_TRAINERS,
} from '../../../../content/regions/first-wilds/trainers';
import { BATTLE_FORMATS } from '../../../../src/contracts/battle';
import type { AreaId, ClassId, FormId, HallId, RivalId } from '../../../../src/contracts/ids';
import { DIFFICULTIES, type TrainerDef } from '../../../../src/contracts/trainer';
import { isArchetype } from '../../../../src/engine/ai/profiles';
import { prizeFor } from '../../../../src/engine/economy/prizes';
import {
  doctrineCtx,
  type FactionDoctrine,
  HALL_LEADER_TEAM_MIN,
  validateRegionHalls,
} from '../../../../src/engine/halls';
import { npcStage } from '../../../../src/engine/scaling';
import { teamOnDifficulty } from '../../../../src/engine/trainers';
import { TILE_FLAGS } from '../../../../src/engine/world/format';
import { floodFill } from '../../../../src/engine/world/validate';
import { CATALOG, compileAreas, FAMILIES, form, stageCount } from './region';

const AREAS = compileAreas();
const RIVALS = ['cassia', 'theo', 'nadia', 'kasimir', 'rafe'];

/** The forms a member can field at its story position (all branches of that stage). */
function formsAtStage(t: TrainerDef, familyId: string, stageBias = 0): { stage: number; forms: FormId[] } {
  const fam = CONTENT.families.get(familyId as never);
  if (!fam) throw new Error(`unknown family ${familyId}`);
  const n = stageCount(fam.id);
  const stage = npcStage(n, t.storyPos, t.role, stageBias);
  const best = Math.max(...fam.forms.map((id) => form(id).stage).filter((s) => s <= stage));
  return { stage: best, forms: fam.forms.filter((id) => form(id).stage === best) };
}

describe('First Wilds trainers', () => {
  it('has unique ids, all in the region, all with lines', () => {
    const ids = FIRST_WILDS_TRAINERS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of FIRST_WILDS_TRAINERS) {
      expect(t.id.startsWith('first-wilds-'), t.id).toBe(true);
      expect(t.regionId).toBe('first-wilds');
      expect(t.intro.length + t.defeat.length, t.id).toBe(2);
      for (const line of [...t.intro, ...t.defeat]) {
        expect(line.length, `${t.id}: ${line}`).toBeGreaterThan(5);
        expect(line.length, `${t.id}: ${line}`).toBeLessThanOrEqual(90);
      }
    }
    expect(FIRST_WILDS_TRAINER_MAP.size).toBe(ids.length);
  });

  it('fields only families of the region catalog, never a legendary', () => {
    for (const t of FIRST_WILDS_TRAINERS) {
      const fams = t.team.members.map((m) => m.familyId);
      expect(new Set(fams).size, t.id).toBe(fams.length);
      for (const m of t.team.members) {
        expect(FAMILIES.has(m.familyId), `${t.id}: ${m.familyId}`).toBe(true);
        const fam = CONTENT.families.get(m.familyId);
        for (const id of fam?.forms ?? []) expect(form(id).legendary ?? false, id).toBe(false);
      }
    }
  });

  it('fields catalog forms at the stage its story position picks (pins only to keep in the region)', () => {
    for (const t of FIRST_WILDS_TRAINERS) {
      const bias = t.factionId === DOMINION ? DOMINION_DOCTRINE.stageBias : 0;
      for (const m of t.team.members) {
        const at = formsAtStage(t, m.familyId, bias);
        const inRegion = at.forms.filter((id) => CATALOG.has(id));
        if (m.formOverride !== undefined) {
          // A pin must be the in-region form of exactly the stage story position picks, and
          // is used only where that stage branches.
          expect(at.forms, `${t.id}: ${m.formOverride}`).toContain(m.formOverride);
          expect(CATALOG.has(m.formOverride), `${t.id}: ${m.formOverride}`).toBe(true);
          expect(at.forms.length, `${t.id}: ${m.familyId} pinned without a branch`).toBeGreaterThan(1);
        } else {
          expect(inRegion, `${t.id}: ${m.familyId} at stage ${at.stage}`).toEqual(at.forms);
        }
      }
    }
  });

  it('uses the six classes, the AI archetypes, legal formats and prize roles', () => {
    for (const t of FIRST_WILDS_TRAINERS) {
      if (t.classId !== undefined) expect(CONTENT.classes.has(t.classId as ClassId), t.id).toBe(true);
      expect(isArchetype(t.aiProfile), `${t.id}: ${t.aiProfile}`).toBe(true);
      expect(BATTLE_FORMATS).toContain(t.format);
      if (t.format === 'doubles') expect(t.team.members.length, t.id).toBeGreaterThanOrEqual(2);
      for (let k = 0; k <= 8; k++) expect(prizeFor(t, { k }), `${t.id} k=${k}`).toBeGreaterThan(0);
      const [p0, p1] = t.relLevel;
      expect(Number.isInteger(p0) && Number.isInteger(p1) && p0 <= p1 && p0 >= 0 && p1 <= 1000, t.id).toBe(
        true,
      );
      expect(Number.isInteger(t.storyPos) && t.storyPos >= 0 && t.storyPos <= 1000, t.id).toBe(true);
    }
    // Every class is used somewhere in the region.
    const used = new Set(FIRST_WILDS_TRAINERS.map((t) => t.classId));
    for (const id of CONTENT.classes.keys()) expect(used.has(id), id).toBe(true);
  });

  it('stands every placed trainer on its own free, reachable, walkable tile', () => {
    const campus = AREAS.get('campus' as AreaId);
    if (!campus) throw new Error('no campus');
    const reached = floodFill(
      { areaId: campus.meta.id as AreaId, x: campus.spawn.x, y: campus.spawn.y },
      AREAS,
      new Set(FIRST_WILDS_REGION.travelItems.map((t) => t.capability)),
      () => true,
    );
    const taken = new Set<string>();
    for (const s of FIRST_WILDS_TRAINER_SPOTS) {
      const a = AREAS.get(s.areaId);
      expect(a?.meta.regionId, s.trainerId).toBe('first-wilds');
      if (!a) continue;
      const i = s.y * a.width + s.x;
      expect(((a.flags[i] ?? 0) & TILE_FLAGS.SOLID) === 0, s.trainerId).toBe(true);
      expect(reached.get(s.areaId)?.has(i), s.trainerId).toBe(true);
      expect(
        a.objects.some((o) => o.x === s.x && o.y === s.y) || a.warps.some((w) => w.x === s.x && w.y === s.y),
        s.trainerId,
      ).toBe(false);
      const key = `${s.areaId}:${s.x},${s.y}`;
      expect(taken.has(key), key).toBe(false);
      taken.add(key);
    }
    // Everyone stands somewhere except the championship staff, who are met in the venue's scenes.
    const staff = new Set([...FIRST_WILDS_COUNCIL, FIRST_WILDS_CHAMPION].map((p) => p.def.id));
    for (const p of FIRST_WILDS_PLACED) expect(p.spot !== undefined, p.def.id).toBe(!staff.has(p.def.id));
    // Route and town trainers stand outdoors or underground, never in a hall.
    for (const p of FIRST_WILDS_ROUTE_TRAINERS)
      expect(AREAS.get(p.spot?.areaId as AreaId)?.meta.kind).not.toBe('hall');
  });
});

describe('First Wilds halls', () => {
  const halls = new Map<HallId, (typeof FIRST_WILDS_HALL_DEFS)[number]>(
    FIRST_WILDS_HALL_DEFS.map((h) => [h.id, h]),
  );

  it('gives every hall area a hall with a master, in story order', () => {
    expect(FIRST_WILDS_HALL_DEFS.map((h) => h.areaId)).toEqual(FIRST_WILDS_HALL_AREAS.map((h) => h.area));
    for (const h of FIRST_WILDS_HALLS) {
      expect(h.master.def.role).toBe('hallMaster');
      expect(h.master.spot?.areaId).toBe(h.def.areaId);
      for (const j of h.juniors) expect(j.spot?.areaId).toBe(h.def.areaId);
    }
  });

  it('passes the hall engine’s validator with the owner’s count of five', () => {
    expect(FIRST_WILDS_REGION_WITH_HALLS.hallIds).toEqual(FIRST_WILDS_HALL_IDS);
    // GDD v0.72 (owner decision 2026-12-09): the first two masters field three. The hall engine's
    // floor (`HALL_LEADER_TEAM_MIN`, LEADERS-CORE's) is still four, so exactly those two halls are
    // reported until it drops to three; then nothing may be reported, as before.
    const expected =
      HALL_LEADER_TEAM_MIN > 3
        ? ['first-wilds-emberroot', 'first-wilds-stonecircle'].map((id) => ({
            code: 'leaderTeamSize',
            message: `hall ${id} leader fields 3`,
          }))
        : [];
    expect(validateRegionHalls(FIRST_WILDS_REGION_WITH_HALLS, halls, FIRST_WILDS_TRAINER_MAP)).toEqual(
      expected,
    );
    expect(FIRST_WILDS_HALL_IDS).toHaveLength(5);
  });

  it('differs hall by hall in element, and climbs in band and story position', () => {
    expect(new Set(FIRST_WILDS_HALL_DEFS.map((h) => h.identity)).size).toBe(5);
    expect(new Set(FIRST_WILDS_HALL_DEFS.map((h) => h.crestId)).size).toBe(5);
    expect(new Set(FIRST_WILDS_HALL_DEFS.map((h) => h.format))).toEqual(new Set(['singles', 'doubles']));
    expect(new Set(FIRST_WILDS_HALLS.map((h) => h.master.def.aiProfile)).size).toBe(5);
    for (const [i, h] of FIRST_WILDS_HALLS.entries()) {
      expect(h.juniors.length, h.def.id).toBeGreaterThanOrEqual(2);
      expect(h.juniors.length, h.def.id).toBeLessThanOrEqual(4);
      // v0.76: Hard and Master alternates are listed beside their slot; the hall's size is Normal's.
      expect(h.def.leaderTeamSize).toBe(teamOnDifficulty(h.master.def, 'normal').length);
      expect(h.def.relLevel).toEqual(h.master.def.relLevel);
      expect(h.def.storyPos).toBe(h.master.def.storyPos);
      for (const j of h.juniors) {
        expect(j.def.format).toBe(h.def.format);
        expect(j.def.relLevel[1], j.def.id).toBeLessThan(h.def.relLevel[0]);
      }
      const prev = FIRST_WILDS_HALLS[i - 1];
      if (prev) {
        expect(h.def.relLevel[0], h.def.id).toBeGreaterThan(prev.def.relLevel[1]);
        expect(h.def.storyPos, h.def.id).toBeGreaterThan(prev.def.storyPos);
        expect(h.def.leaderTeamSize, h.def.id).toBeGreaterThanOrEqual(prev.def.leaderTeamSize);
      }
      // Most of the master's team carries the hall's element, on every difficulty.
      for (const d of DIFFICULTIES) {
        const team = teamOnDifficulty(h.master.def, d);
        const typed = team.filter((m) => {
          const fam = CONTENT.families.get(m.familyId);
          return fam?.forms.some((id) => form(id).types.includes(h.def.identity as never));
        });
        expect(typed.length * 2, `${h.def.id} ${d}`).toBeGreaterThan(team.length);
      }
    }
  });
});

describe('First Wilds faction battles', () => {
  it('uses Dominion trainers in the §17 formats, placed where they are fought', () => {
    const faction = new Set(FIRST_WILDS_FACTION_TRAINERS.map((p) => p.def.id));
    const fought = FIRST_WILDS_FACTION_BATTLES.flatMap((b) => b.trainerIds);
    expect(new Set(fought)).toEqual(faction);
    expect(new Set(fought).size).toBe(fought.length);
    for (const b of FIRST_WILDS_FACTION_BATTLES) {
      expect(FACTION_BATTLE_KINDS).toContain(b.kind);
      expect(b.factionId).toBe(DOMINION);
      const ts = b.trainerIds.map((id) => FIRST_WILDS_TRAINER_MAP.get(id) as TrainerDef);
      for (const t of ts) {
        expect(t.factionId, t.id).toBe(DOMINION);
        expect(['factionGrunt', 'factionAdmin', 'factionLeader']).toContain(t.role);
        expect(FIRST_WILDS_TRAINER_SPOTS.find((s) => s.trainerId === t.id)?.areaId, t.id).toBe(b.areaId);
        expect(t.storyPos, t.id).toBeGreaterThanOrEqual(b.storyPos);
      }
      if (b.kind === 'twoOnOne' || b.kind === 'coopRival') {
        expect(ts).toHaveLength(2);
        for (const t of ts) expect(t.format, t.id).toBe('doubles');
      }
      if (b.kind === 'endurance' || b.kind === 'guard') expect(ts.length).toBeGreaterThanOrEqual(2);
      if (b.kind === 'boss') expect(ts.map((t) => t.role)).toEqual(['factionLeader']);
      if (b.kind === 'coopRival') expect(RIVALS).toContain(b.allyRivalId as RivalId);
      else expect(b.allyRivalId).toBeUndefined();
    }
    // The Iron Fleet's commanders come before Kael (story bible §6.1).
    const kael = FIRST_WILDS_FACTION_BATTLES.find((b) => b.kind === 'boss');
    for (const b of FIRST_WILDS_FACTION_BATTLES) expect(b.storyPos).toBeLessThanOrEqual(kael?.storyPos ?? 0);
  });

  it('keeps a doctrine the hall engine accepts', () => {
    const doctrine: FactionDoctrine = DOMINION_DOCTRINE;
    expect(() => doctrineCtx({ k: 7, difficulty: 'normal', saveSeed: 1 }, doctrine)).not.toThrow();
    expect(CONTENT.calls.has(DOMINION_DOCTRINE.signatureCall as never)).toBe(true);
    expect(isArchetype(DOMINION_DOCTRINE.profileBias ?? '')).toBe(true);
  });
});
