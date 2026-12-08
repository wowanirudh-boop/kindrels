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
  championIdentity,
  championOfEight,
  REGIONAL_CHAMPION_BAND_POS,
  REGIONAL_CHAMPION_TEAM,
  type RosterFamily,
} from '../../../src/engine/competition';
import { buildNpcTeam } from '../../../src/engine/trainers';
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

describe('every regional champion fields eight (v0.67)', () => {
  const packs = [...regionPacks().values()].filter((p) => p.championId);

  test('eight members: the authored six first, two from the region’s own families, none from its council', () => {
    expect(packs.length).toBe(8);
    for (const p of packs) {
      const champ = p.trainers.find((x) => x.id === p.championId);
      if (!champ) throw new Error(`${p.id}: no champion`);
      const ids = champ.team.members.map((m) => m.familyId);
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

  test('the P6 level rule holds: the ace and the first six keep their levels; members 7–8 sit below the ace', () => {
    for (const p of packs) {
      const champ = p.trainers.find((x) => x.id === p.championId) as TrainerDef;
      const six = { ...champ, team: { ...champ.team, members: champ.team.members.slice(0, 6) } };
      for (const k of [0, 4, 7]) {
        const ctx = { k, band: bandFor(k), difficulty: 'normal' as const, saveSeed: 3 };
        const eight = buildNpcTeam(champ, ctx, { db: CONTENT });
        const before = buildNpcTeam(six, ctx, { db: CONTENT });
        expect(eight.kindrels, `${p.id} k${k}`).toHaveLength(8);
        const ace = Math.max(...before.kindrels.map((x) => x.level));
        expect(Math.max(...eight.kindrels.map((x) => x.level)), `${p.id} k${k}`).toBe(ace);
        expect(eight.kindrels.slice(0, 6).map((x) => x.level)).toEqual(before.kindrels.map((x) => x.level));
        for (const x of eight.kindrels.slice(6)) expect(x.level).toBeLessThanOrEqual(ace);
      }
      expect(champ.relLevel).toEqual([REGIONAL_CHAMPION_BAND_POS, REGIONAL_CHAMPION_BAND_POS]);
    }
  });

  test('a placeholder champion (World Arena, a region without its own) fields eight too', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 4);
    expect(PLACEHOLDER_CHAMPION_TEAM).toBe(8);
    expect(placeholderStaff(g, 'canopy', 'champion').team.members).toHaveLength(8);
    expect(placeholderStaff(g, 'canopy', 'councillor', 1).team.members).toHaveLength(6);
  });
});
