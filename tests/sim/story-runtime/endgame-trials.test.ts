/**
 * Grandmaster tactical trials through the game layer (track ENDGAME; GDD §23 v0.45): every
 * trial is solvable (a smart player clears it on its fixed seed, through the same battle the
 * view plays), the lent teams never touch the saved party, the reward is granted once, trials
 * open in order, and the hint shows after two failed attempts.
 */
import { describe, expect, it } from 'vitest';
import { TRIALS } from '../../../content/endgame/trials';
import { createAiAgent } from '../../../src/engine/ai';
import { simulateBattle } from '../../../src/engine/battle/core';
import { greedyAgent } from '../../../src/engine/battle/view';
import { judgeTrial } from '../../../src/engine/endgame';
import { countOf } from '../../../src/engine/progression/items/inventory';
import { createRng } from '../../../src/engine/rng';
import {
  createLateSave,
  ENDGAME_SLICE,
  prepareTrialBattle,
  reportTrialBattle,
  trialBoard,
  trialsRecord,
} from '../../../src/game/endgame';
import { createSliceSaveSystem, type SliceGame } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';

const fresh = () => createLateSave(createSliceSaveSystem(createMemoryStorage()), 5);

/** Opens every trial (as if each earlier one were cleared). */
function openAll(g: SliceGame): void {
  const h = g.system.handle(g.save, ENDGAME_SLICE);
  h.set({ ...h.get(), trials: { cleared: TRIALS.map((t) => t.id), attempts: {} } });
}

const smart = (g: SliceGame, tier: 2 | 3 | 4) => (data: Parameters<typeof greedyAgent>[1]) =>
  createAiAgent('player', { tier, data, forms: g.db.forms });

describe('grandmaster trials (ENDGAME)', () => {
  it('every trial is solvable on its fixed seed by a smart player', () => {
    const g = fresh();
    openAll(g);
    for (const def of TRIALS) {
      const b = prepareTrialBattle(g, def.id);
      // The trial's own rules: the lent teams, its seed, boss actions, objective, restriction.
      expect(b.setup.seed).toBe(def.seed);
      expect(b.setup.sides[0].roster.map((k) => k.formId)).toEqual(def.player.map((k) => k.formId));
      expect(b.setup.sides[1].roster.map((k) => k.level)).toEqual(def.foe.map((k) => k.level));
      expect(b.setup.rules.actionsPerTurn).toBe(def.foeActionsPerTurn ?? 1);
      expect(b.setup.rules.itemPolicy).toEqual({ kind: 'none' });
      if (def.restriction) expect(b.setup.rules.restriction).toEqual(def.restriction);
      const solved = ([4, 3, 2] as const).some((tier) => {
        const r = simulateBattle(b.setup, [smart(g, tier)(b.data), b.foe()], b.data, {
          createRng,
          features: b.features,
        }).result;
        return judgeTrial(def, r).cleared;
      });
      expect(solved, `${def.name} is not solvable by the smart tiers`).toBe(true);
    }
  });

  it('a cleared trial grants its reward once; the party and marks are untouched', () => {
    const g = fresh();
    const party0 = g.party();
    const marks0 = g.marks();
    const def = TRIALS[0] as (typeof TRIALS)[0];
    const before = countOf(g.items(), def.reward.itemId);
    for (const round of [1, 2]) {
      const b = prepareTrialBattle(g, def.id);
      const r = simulateBattle(b.setup, [smart(g, 4)(b.data), b.foe()], b.data, {
        createRng,
        features: b.features,
      });
      const rep = reportTrialBattle(g, b, r.result);
      expect(rep.verdict.cleared).toBe(true);
      expect(rep.firstClear).toBe(round === 1);
    }
    expect(countOf(g.items(), def.reward.itemId)).toBe(before + def.reward.count);
    expect(g.party()).toEqual(party0);
    expect(g.marks()).toBe(marks0);
    expect(trialsRecord(g).attempts[def.id]).toBe(2);
  });

  it('opens trials in order and shows the hint after two failed attempts', () => {
    const g = fresh();
    const board = trialBoard(g);
    expect(board.filter((t) => t.open).map((t) => t.def.id)).toEqual(
      TRIALS.filter((t) => t.requires === null).map((t) => t.id),
    );
    const closed = board.find((t) => !t.open);
    expect(() => prepareTrialBattle(g, closed?.def.id as string)).toThrow(/not open/);
    // Two losses: the greedy player falls short of the noFaints trial's condition or loses.
    const def = TRIALS[0] as (typeof TRIALS)[0];
    for (let i = 0; i < 2; i++) {
      const b = prepareTrialBattle(g, def.id);
      const r = simulateBattle(b.setup, [greedyAgent('player', b.data), b.foe()], b.data, {
        createRng,
        features: b.features,
      });
      expect(reportTrialBattle(g, b, r.result).verdict.cleared).toBe(false);
    }
    expect(trialBoard(g).find((t) => t.def.id === def.id)?.hint).toBe(true);
  });
});
