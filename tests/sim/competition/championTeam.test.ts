/**
 * Track CHAMP v3 (owner decision v0.67): regional champions field eight Kindrels, matching the
 * party of eight (v0.65), under the P6 level rule (the ace at most two levels above the
 * player's expected ace; no level rises).
 */
import { describe, expect, test } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { FamilyId, TypeId } from '../../../src/contracts/ids';
import type { TrainerDef } from '../../../src/contracts/trainer';
import {
  CHAMPION_ADDED_OFFSET,
  CHAMPION_EXTRA_SPREAD_PER_MILLE,
  CHAMPION_PLAN_CORE_MAX,
  CHAMPION_SPREAD_FLOOR,
  championIdentity,
  championOfEight,
  championSpread,
  REGIONAL_CHAMPION_BAND_POS,
  REGIONAL_CHAMPION_TEAM,
  type RosterFamily,
} from '../../../src/engine/competition';
import { memberPosition, npcMemberLevel } from '../../../src/engine/scaling/level';
import { buildNpcTeam, teamOnDifficulty } from '../../../src/engine/trainers';
import { regionPacks } from '../../../src/game/campaign/regions';
import { PLACEHOLDER_CHAMPION_TEAM, placeholderStaff } from '../../../src/game/endgame/global';
import { createSliceSaveSystem, SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const t = (s: string) => s as TypeId;
const f = (id: string, ...types: string[]): RosterFamily => ({
  familyId: id as FamilyId,
  types: types.map(t),
});
const def = (members: string[]): TrainerDef =>
  ({
    id: 'x-champion',
    name: 'X',
    title: 'Champion',
    role: 'champion',
    regionId: 'canopy',
    relLevel: [930, 930],
    storyPos: 900,
    aiProfile: 'adaptive',
    team: { members: members.map((familyId) => ({ familyId: familyId as FamilyId })) },
    format: 'singles',
    intro: [],
    defeat: [],
  }) as unknown as TrainerDef;

describe('championOfEight (engine)', () => {
  const types: Record<string, string[]> = {
    a: ['fire'],
    b: ['fire', 'rock'],
    c: ['fire'],
    d: ['water'],
    e: ['grass'],
    g: ['bug'],
  };
  const typesOf = (id: string) => types[id]?.map(t);

  test('a dominant type adds families of that type, after the authored six, in their order', () => {
    const pool = [
      f('p1', 'water'),
      f('p2', 'fire'),
      f('p3', 'ice'),
      f('p4', 'fire', 'metal'),
      f('p5', 'fire'),
    ];
    expect(championIdentity(['a', 'b', 'c', 'd', 'e', 'g'].map((m) => typesOf(m) ?? []))).toBe('fire');
    const out = championOfEight(def(['a', 'b', 'c', 'd', 'e', 'g']), pool, typesOf);
    const ids = out.team.members.map((m) => m.familyId);
    expect(ids).toHaveLength(REGIONAL_CHAMPION_TEAM);
    expect(ids.slice(0, 6)).toEqual(['a', 'b', 'c', 'd', 'e', 'g']);
    for (const id of ids.slice(6)) expect(pool.find((p) => p.familyId === id)?.types).toContain('fire');
  });

  test('a mixed team adds the types it lacks', () => {
    const mixed: Record<string, string[]> = { ...types, a: ['electric'], c: ['dark'] };
    const typesOf2 = (id: string) => mixed[id]?.map(t);
    const pool = [
      f('p1', 'water'),
      f('p2', 'fire'),
      f('p3', 'ice', 'metal'),
      f('p4', 'grass'),
      f('p5', 'ghost'),
    ];
    expect(championIdentity(['a', 'b', 'c', 'd', 'e', 'g'].map((m) => typesOf2(m) ?? []))).toBeNull();
    const added = championOfEight(def(['a', 'b', 'c', 'd', 'e', 'g']), pool, typesOf2).team.members.slice(6);
    expect(added.map((m) => m.familyId)).toEqual(['p3', 'p5']);
  });

  test('excluded (council) families are used only when nothing else is left; an eight stays as is', () => {
    const pool = [f('p1', 'fire'), f('p2', 'fire')];
    const out = championOfEight(def(['a', 'b', 'c', 'd', 'e', 'g']), pool, typesOf, new Set(['p1']));
    expect(out.team.members.map((m) => m.familyId).slice(6)).toEqual(['p2', 'p1']);
    expect(championOfEight(out, pool, typesOf)).toBe(out);
  });
});

describe('championSpread (v4 balance)', () => {
  test('the ace never moves; the others drop extra per rank; the added ones further; a floor holds', () => {
    const d = def(['a', 'b', 'c', 'd', 'e', 'g', 'h', 'i']);
    const out = championSpread(d, 6, 90, -60, 300).team.members;
    // Usual positions 930 − 30·i; the spread puts rank r at 930 − 30·r − 90·r, not below 300.
    expect(out[0]?.offset).toBeUndefined();
    expect(out[1]?.offset).toBe(-90);
    expect(out[4]?.offset).toBe(-360);
    // Rank 5: 930 − 150 − 450 = 330.
    expect(out[5]?.offset).toBe(-450);
    // The added ones would fall below 300: held at the floor (offset = 300 − usual position).
    expect(out[6]?.offset).toBe(300 - (930 - 180));
    expect(out[7]?.offset).toBe(300 - (930 - 210));
  });

  test('an authored ace that is not first keeps its position; ranks follow authored strength', () => {
    const d = def(['a', 'b', 'c']);
    d.team.members[2] = { ...d.team.members[2], offset: 100 } as never; // 930 − 60 + 100 = 970: the ace
    const out = championSpread(d, 3, 90, 0, 300).team.members;
    expect(out[2]?.offset).toBe(100);
    expect(out[0]?.offset).toBe(-90); // rank 1
    expect(out[1]?.offset).toBe(-180); // rank 2
  });

  test('the plan core (lead and win condition, at most coreMax) keeps its authored position', () => {
    const d = def(['a', 'b', 'c', 'd', 'e']);
    d.plan = { archetype: 'weather', lead: 'c' as never, winCondition: ['e', 'd'] as never };
    const three = championSpread(d, 5, 90, 0, 300, 3).team.members;
    expect(three[1]?.offset).toBe(-90);
    expect(three[2]?.offset).toBeUndefined();
    expect(three[3]?.offset).toBeUndefined();
    expect(three[4]?.offset).toBeUndefined();
    const one = championSpread(d, 5, 90, 0, 300, 1).team.members;
    expect(one[2]?.offset).toBeUndefined();
    expect(one[4]?.offset).toBe(-360);
    // The shipped core is 2 (integrator ruling: reduced from 3 when champion8 fell to 0.667).
    expect(CHAMPION_PLAN_CORE_MAX).toBe(2);
    const two = championSpread(d, 5, 90, 0, 300).team.members;
    expect(two[2]?.offset).toBeUndefined();
    expect(two[4]?.offset).toBeUndefined();
    expect(two[3]?.offset).toBe(-270);
  });

  test('the shipped values', () => {
    expect(CHAMPION_ADDED_OFFSET).toBe(0);
    expect(CHAMPION_SPREAD_FLOOR).toBe(250);
    expect(CHAMPION_EXTRA_SPREAD_PER_MILLE).toBeGreaterThan(0);
  });
});

describe('every regional champion fields eight (v0.67)', () => {
  const packs = [...regionPacks().values()].filter((p) => p.championId);

  test('eight members: the authored six first, two from the region’s own families, none from its council', () => {
    expect(packs.length).toBe(8);
    for (const p of packs) {
      const champ = p.trainers.find((x) => x.id === p.championId);
      if (!champ) throw new Error(`${p.id}: no champion`);
      // The members Normal fields (v0.76: Hard and Master alternates are tagged).
      const ids = teamOnDifficulty(champ, 'normal').map((m) => m.familyId);
      expect(ids, p.id).toHaveLength(8);
      expect(new Set(ids).size, p.id).toBe(8);
      const pool = new Set((p.rosterFamilies?.(CONTENT) ?? []).map((x) => x.familyId as string));
      const council = new Set(
        p.trainers
          .filter((x) => p.councilIds.includes(x.id))
          .flatMap((x) => x.team.members.map((m) => m.familyId)),
      );
      for (const id of ids.slice(6)) {
        expect(pool.has(id), `${p.id}: ${id} in the region`).toBe(true);
        expect(council.has(id), `${p.id}: ${id} not a council family`).toBe(false);
      }
    }
  });

  test('the P6 level rule holds: the ace stays at the champion position; every other member is below it', () => {
    for (const p of packs) {
      const champ = p.trainers.find((x) => x.id === p.championId) as TrainerDef;
      expect(champ.relLevel).toEqual([REGIONAL_CHAMPION_BAND_POS, REGIONAL_CHAMPION_BAND_POS]);
      const pos = champ.team.members.map((m, i) =>
        memberPosition(REGIONAL_CHAMPION_BAND_POS, i, m.offset ?? 0),
      );
      const aceIndex = pos.indexOf(Math.max(...pos));
      for (const k of [0, 4, 7]) {
        const band = bandFor(k);
        const ctx = { k, band, difficulty: 'normal' as const, saveSeed: 3 };
        const eight = buildNpcTeam(champ, ctx, { db: CONTENT });
        expect(eight.kindrels, `${p.id} k${k}`).toHaveLength(8);
        const ace = npcMemberLevel(
          band,
          REGIONAL_CHAMPION_BAND_POS,
          aceIndex,
          champ.team.members[aceIndex]?.offset ?? 0,
          'normal',
        );
        // The ace sits at the regional champion position (P6), as before v0.67.
        expect(pos[aceIndex], p.id).toBe(REGIONAL_CHAMPION_BAND_POS);
        expect(Math.max(...eight.kindrels.map((x) => x.level)), `${p.id} k${k}`).toBe(ace);
        // The floor: no member below the band position a region's first hall uses.
        for (const x of pos) expect(x, p.id).toBeGreaterThanOrEqual(CHAMPION_SPREAD_FLOOR);
      }
    }
  });

  test('a placeholder champion (World Arena, a region without its own) fields eight too', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 4);
    expect(PLACEHOLDER_CHAMPION_TEAM).toBe(8);
    expect(placeholderStaff(g, 'canopy', 'champion').team.members).toHaveLength(8);
    expect(placeholderStaff(g, 'canopy', 'councillor', 1).team.members).toHaveLength(6);
  });
});
