/** Persistent rivals (TC7; owner answer M3b: five rivals). */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import type { BattleData, BattleResult } from '../../../src/contracts/battle';
import type { ContentDb } from '../../../src/contracts/content';
import { familyId, REGION_IDS, type RegionId, type RivalId, trainerId } from '../../../src/contracts/ids';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { presetIdFor } from '../../../src/engine/battle/features';
import {
  beginBattle,
  createBracket,
  drawBracket,
  finalStageRivals,
  matchSeed,
  openMatches,
  PLAYER_ENTRANT,
  placings,
  recordWinner,
  register,
  reportBattle,
  simulateMatch,
} from '../../../src/engine/competition';
import { toBattleKindrel } from '../../../src/engine/progression/kindrel';
import {
  advanceRivalCareer,
  advanceRivalCareers,
  applyPlayerBattle,
  buildRivalTeam,
  initRivals,
  RIVAL_COUNT,
  RIVAL_TEAM_MAX,
  RivalError,
  type RivalState,
  rivalLevelCap,
} from '../../../src/engine/rivals';
import { createRng } from '../../../src/engine/rng';
import {
  createSliceRegistry,
  decode,
  encode,
  isKindrelUid,
  newGame,
  sliceHandle,
} from '../../../src/engine/save';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { buildBattleSetup, PLAYER_CONTROLLER } from '../../../src/game/battle/launcher';
import { RIVALS_SLICE } from '../../../src/game/competition';
import { fixtureDb, member, trainer } from '../trainers/fixture';
import { CAREER_DEPS, championship, REGION, rivalDefs, rivalsAtChampionship, roster } from './fixtures';

const band0 = bandFor(0);

describe('rivals (TC7)', () => {
  it('there are exactly five', () => {
    expect(RIVAL_COUNT).toBe(5);
    expect(initRivals(rivalDefs(), 1, band0)).toHaveLength(5);
    expect(() => initRivals(rivalDefs().slice(0, 3), 1, band0)).toThrow(RivalError);
  });

  it('careers advance per milestone, once each', () => {
    const deps = CAREER_DEPS(3);
    const [r0] = initRivals(rivalDefs(), 3, band0) as [RivalState];
    expect(r0.members.every((m) => isKindrelUid(m.uid))).toBe(true);
    const entered = advanceRivalCareer(
      r0,
      { kind: 'regionEntered', regionId: REGION, k: 0, band: band0 },
      deps,
    );
    expect(entered.members).toHaveLength(r0.members.length + 1);
    expect(entered.members[0]?.level).toBeGreaterThan(r0.members[0]?.level ?? 0);
    expect(entered.milestones).toEqual(['regionEntered:tidewater']);
    // Applying the same milestone again changes nothing.
    expect(
      advanceRivalCareer(entered, { kind: 'regionEntered', regionId: REGION, k: 0, band: band0 }, deps),
    ).toBe(entered);
    const crest = advanceRivalCareer(
      entered,
      { kind: 'crest', regionId: REGION, hallIndex: 0, hallCount: 6, k: 0, band: band0 },
      deps,
    );
    expect(crest.careerTenths).toBe(entered.careerTenths + 1);
    expect(crest.members[0]?.level).toBeGreaterThanOrEqual(entered.members[0]?.level ?? 0);
    const end = advanceRivalCareer(
      crest,
      { kind: 'championshipEnd', regionId: REGION, k: 0, band: band0, finishes: { [crest.id]: 1 } },
      deps,
    );
    expect(end.record.titles).toEqual([REGION]);
    expect(end.record.finishes).toEqual([{ regionId: REGION, rank: 1 }]);
    expect(end.careerTenths).toBe(crest.careerTenths + 15);
    expect(end.members).toHaveLength(crest.members.length + 1);
  });

  it('is deterministic for the save seed', () => {
    expect(rivalsAtChampionship(9)).toEqual(rivalsAtChampionship(9));
    expect(rivalsAtChampionship(9)).not.toEqual(rivalsAtChampionship(10));
  });

  it('never levels past the champion level + 3, and never shrinks a level', () => {
    const deps = CAREER_DEPS(4);
    let rivals = initRivals(rivalDefs(), 4, band0).map((r) => ({ ...r, careerTenths: 100 }));
    for (let k = 0; k <= 7; k++) {
      const band = bandFor(k);
      const regionId = REGION_IDS[k] as RegionId;
      const before = rivals.map((r) => r.members.map((m) => m.level));
      rivals = advanceRivalCareers(rivals, { kind: 'regionEntered', regionId, k, band }, deps);
      for (let h = 0; h < 7; h++)
        rivals = advanceRivalCareers(
          rivals,
          { kind: 'crest', regionId, hallIndex: h, hallCount: 7, k, band },
          deps,
        );
      rivals = advanceRivalCareers(
        rivals,
        { kind: 'championshipEnd', regionId, k, band, finishes: {} },
        deps,
      );
      for (const [i, r] of rivals.entries()) {
        expect(r.members.length).toBeLessThanOrEqual(RIVAL_TEAM_MAX);
        for (const m of r.members) expect(m.level).toBeLessThanOrEqual(rivalLevelCap(band));
        for (const [j, l] of (before[i] ?? []).entries())
          expect(r.members[j]?.level).toBeGreaterThanOrEqual(l);
      }
      expect(Math.max(...rivals.flatMap((r) => r.members.map((m) => m.level)))).toBe(levelAt(band, 1000) + 3);
    }
  });

  it('P(at least one rival in the top three) is between 0.75 and 0.9 over 1000 seeds', () => {
    let hits = 0;
    const sims = 1000;
    for (let seed = 1; seed <= sims; seed++) {
      const npcs = roster(seed);
      const ratings = new Map<string, { rating: number }>(npcs.map((e) => [e.id, e]));
      ratings.set(PLAYER_ENTRANT, { rating: 1300 });
      let b = createBracket(drawBracket(npcs, PLAYER_ENTRANT, createRng(seed).fork('draw')));
      for (;;) {
        const m = openMatches(b)[0];
        if (!m) break;
        const w = simulateMatch(
          ratings.get(m.a) as never,
          ratings.get(m.b) as never,
          matchSeed(seed, REGION, 1, m.id),
        );
        b = recordWinner(b, m.id, w === 'a' ? m.a : m.b);
      }
      const rivalIds = new Set(npcs.filter((e) => e.source === 'rival').map((e) => e.id as string));
      if ((placings(b) ?? []).some((id) => rivalIds.has(id))) hits++;
    }
    const p = hits / sims;
    expect(p).toBeGreaterThanOrEqual(0.75);
    expect(p).toBeLessThanOrEqual(0.9);
  }, 120_000);

  it('the final stage always holds at least one rival (minor resolution m7)', () => {
    for (let seed = 1; seed <= 100; seed++) {
      let s = register(championship(seed));
      // Simulate the whole bracket by the rating model, the player winning every match.
      while (s.stage === 'bracket') {
        s = reportBattle(beginBattle(s, ['k']), true).state;
      }
      expect(s.finalOrder.filter((f) => f.role === 'rival').length).toBeGreaterThanOrEqual(1);
      expect(finalStageRivals(s.bracket as never, s.entrants).length).toBeGreaterThanOrEqual(1);
    }
  });
});

/** The trainers fixture world as a full content database. */
function fxContent(): ContentDb {
  return { ...CONTENT, ...fixtureDb(), items: CONTENT.items } as ContentDb;
}

describe('rival battles and expertise (TC7)', () => {
  const db = fxContent();
  const data: BattleData = {
    moves: db.moves,
    combos: db.combos,
    calls: db.calls,
    typeChart: db.typeChart,
    items: db.items,
  };
  const deps = { db };

  function fxRival(saveSeed: number): RivalState {
    const defs = rivalDefs().map((d, i) => ({
      ...d,
      id: `fx-rival-${i}` as RivalId,
      trainerId: trainerId(`fx-rival-${i}`),
      startFamilies: [familyId('fx-tri'), familyId('fx-stone'), familyId('fx-drake')],
    }));
    const deps2 = {
      saveSeed,
      familiesOf: () => [{ familyId: familyId('fx-wisp'), types: ['ghost' as const] }],
    };
    const rivals = advanceRivalCareers(
      initRivals(defs, saveSeed, band0),
      { kind: 'regionEntered', regionId: REGION, k: 0, band: band0 },
      deps2,
    );
    return rivals[0] as RivalState;
  }

  function fight(r: RivalState, seed: number): BattleResult {
    const team = buildRivalTeam(
      r,
      { k: 0, difficulty: 'normal', saveSeed: seed, regionId: REGION, storyPos: 500 },
      deps,
    );
    const foe = buildNpcTeam(
      trainer('route', [member('fx-duo'), member('fx-solo'), member('fx-fork')]),
      { k: 0, difficulty: 'normal', saveSeed: seed },
      deps,
    );
    const setup = buildBattleSetup(
      {
        kind: 'rival',
        format: 'singles',
        trainerIds: [r.trainerId],
        rulesPreset: presetIdFor('rival'),
        environment: { weather: 'clear' },
      },
      {
        seed,
        player: { roster: foe.kindrels.map((k) => toBattleKindrel(k, db)), callIds: [] },
        trainerSide: () => ({
          trainerId: r.trainerId,
          roster: team.kindrels.map((k) => toBattleKindrel(k, db)),
          controllers: ['rival'],
          callIds: team.callIds,
          items: team.items,
        }),
        wildSide: () => {
          throw new Error('no wild side');
        },
      },
    );
    expect(setup.sides[0].controllers).toEqual([PLAYER_CONTROLLER]);
    const agents = [
      createAiAgent('player', { tier: 1, data, seed: seed * 2 + 1 }),
      createAiAgent('rival', { tier: team.aiTier, data, seed: seed * 2 + 2 }),
    ] as const;
    return simulateBattle(setup, agents, data, { createRng }).result;
  }

  it('builds the rival team at its own levels, uids, capture regions and expertise', () => {
    const r = fxRival(5);
    const withExp = {
      ...r,
      members: r.members.map((m, i) => (i === 0 ? { ...m, expertise: { fire: 40 } } : m)),
    };
    const team = buildRivalTeam(
      withExp,
      { k: 0, difficulty: 'normal', saveSeed: 5, regionId: REGION, storyPos: 500 },
      deps,
    );
    expect(team.kindrels.map((k) => k.level)).toEqual(r.members.map((m) => m.level));
    expect(team.kindrels.map((k) => k.uid)).toEqual(r.members.map((m) => m.uid));
    expect(team.kindrels.map((k) => k.capture.regionId)).toEqual(r.members.map((m) => m.captureRegion));
    expect(team.kindrels[0]?.expertise).toEqual({ fire: 40 });
    expect(team.aiTier).toBe(3);
  });

  it('persists expertise from battles against the player, through the save', () => {
    let r = fxRival(6);
    let result: BattleResult | undefined;
    for (
      let seed = 1;
      seed < 20 &&
      !result?.perKindrel.some((p) => p.side === 1 && p.pairs.some((x) => x.dealt > 0 && x.taken > 0));
      seed++
    )
      result = fight(r, seed);
    expect(result).toBeDefined();
    const after = applyPlayerBattle(r, result as BattleResult, 1);
    const gained = after.members.some(
      (m, i) => Object.keys(m.expertise).length > Object.keys(r.members[i]?.expertise ?? {}).length,
    );
    expect(gained).toBe(true);
    expect(after.record.vsPlayer.won + after.record.vsPlayer.lost).toBe(1);
    r = after;
    const registry = createSliceRegistry([RIVALS_SLICE]);
    const game = newGame(registry, 6);
    sliceHandle(game, RIVALS_SLICE).set({ rivals: [r] });
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    const loaded = sliceHandle(back.game, RIVALS_SLICE).get().rivals[0] as RivalState;
    expect(loaded).toEqual(r);
    const team = buildRivalTeam(
      loaded,
      { k: 0, difficulty: 'normal', saveSeed: 6, regionId: REGION, storyPos: 500 },
      deps,
    );
    expect(team.kindrels.map((k) => k.expertise)).toEqual(r.members.map((m) => m.expertise));
  }, 60_000);
});
