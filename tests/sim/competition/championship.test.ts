/**
 * The championship machine (TC5) with the owner's answers of 2026-12-07: item healing after
 * every trainer battle, endurance stages included; a loss restarts the current stage only.
 */
import { describe, expect, it } from 'vitest';
import type { TrainerBattleOutcome } from '../../../src/contracts/competition';
import {
  beginBattle,
  type ChampionshipBattle,
  ChampionshipError,
  type ChampionshipState,
  currentBattle,
  finalCheckpointOf,
  forfeitStage,
  isChampionshipState,
  midEnduranceStage,
  PLAYER_ENTRANT,
  progressOf,
  recoveryRules,
  register,
  reportBattle,
} from '../../../src/engine/competition';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../../src/engine/save';
import { CHAMPIONSHIP_SLICE } from '../../../src/game/competition';
import { CHAMPION, COUNCIL, championship, REGION } from './fixtures';

const ROSTER = ['ka', 'kb', 'kc', 'kd', 'ke', 'kf'];

interface Run {
  state: ChampionshipState;
  outcomes: TrainerBattleOutcome[];
  battles: ChampionshipBattle[];
  effects: string[];
  completed: string[][];
}

/** Plays battles while `win` gives an answer; stops when it returns undefined or at completion. */
function play(
  state: ChampionshipState,
  win: (b: ChampionshipBattle, n: number) => boolean | undefined,
  max = 100,
): Run {
  const run: Run = { state, outcomes: [], battles: [], effects: [], completed: [] };
  for (let n = 0; n < max; n++) {
    const b = currentBattle(run.state);
    if (!b) break;
    const w = win(b, n);
    if (w === undefined) break;
    run.battles.push(b);
    const r = reportBattle(beginBattle(run.state, ROSTER), w, {
      onBattleSettled: (o) => run.outcomes.push(o),
      onChampionshipComplete: (_region, roster) => run.completed.push([...roster]),
    });
    run.state = r.state;
    run.effects.push(r.effect);
  }
  return run;
}

const start = (seed: number, npcCount?: number) =>
  register(championship(seed, npcCount !== undefined ? { npcCount } : {}));

describe('championship machine (TC5)', () => {
  it('registers into the bracket against a low-tier first opponent', () => {
    const s = start(1);
    expect(s.stage).toBe('bracket');
    expect(s.attempt).toBe(1);
    const b = currentBattle(s) as ChampionshipBattle;
    expect(b.label).toBe('r64');
    expect(['entrantD', 'entrantC']).toContain(b.role);
    expect(b.prizeKey).toBe(`championship:${REGION}:bracket:r64`);
    expect(progressOf(s)).toEqual({
      regionId: REGION,
      stage: 'bracket',
      attempt: 1,
      councilIndex: 0,
      locked: false,
    });
  });

  it('a clean run: six bracket wins, the High Council, the final stage, then complete', () => {
    const run = play(start(2), () => true);
    expect(run.state.stage).toBe('complete');
    expect(run.state.placing).toBe(1);
    const labels = run.battles.map((b) => b.label);
    expect(labels.slice(0, 6)).toEqual(['r64', 'r32', 'r16', 'qf', 'sf', 'final']);
    expect(labels.slice(6, 10)).toEqual(['council-1', 'council-2', 'council-3', 'council-4']);
    expect(run.battles.slice(6, 10).map((b) => b.trainerId)).toEqual(COUNCIL);
    const final = run.battles.slice(10);
    expect(final.some((b) => b.trainerId === CHAMPION)).toBe(true);
    expect(final.filter((b) => b.role === 'rival').length).toBeGreaterThanOrEqual(1);
    expect(run.completed).toEqual([ROSTER]);
    // One settled outcome per battle, each with the fields the economy reads.
    expect(run.outcomes).toHaveLength(run.battles.length);
    for (const [i, o] of run.outcomes.entries()) {
      expect(o).toMatchObject({
        trainerId: run.battles[i]?.trainerId,
        role: run.battles[i]?.role,
        won: true,
      });
      expect(o.prizeKey).toBe(run.battles[i]?.prizeKey);
    }
  });

  it('a semifinal loss and a third-place win clear the bracket in six matches', () => {
    const run = play(start(3), (b) => (b.stage === 'bracket' ? b.label !== 'sf' : undefined));
    expect(run.battles.map((b) => b.label)).toEqual(['r64', 'r32', 'r16', 'qf', 'sf', 'third']);
    expect(run.state.stage).toBe('council');
    expect(run.state.placing).toBe(3);
    expect(run.state.attempt).toBe(1);
  });

  it('losing the final is runner-up and clears the bracket', () => {
    const run = play(start(4), (b) => (b.stage === 'bracket' ? b.label !== 'final' : undefined));
    expect(run.state.stage).toBe('council');
    expect(run.state.placing).toBe(2);
  });

  it('a semifinal loss and a third-place loss reset the bracket', () => {
    const run = play(start(5), (b, n) => (n < 6 ? b.label !== 'sf' && b.label !== 'third' : undefined));
    expect(run.effects.at(-1)).toBe('bracketReset');
    expect(run.state.stage).toBe('bracket');
    expect(run.state.attempt).toBe(2);
  });

  it('a quarterfinal loss resets the bracket with a new draw and the same entrants', () => {
    const before = start(6);
    const run = play(before, (b, n) => (n < 4 ? b.label !== 'qf' : undefined));
    expect(run.effects).toEqual(['advanced', 'advanced', 'advanced', 'bracketReset']);
    const after = run.state;
    expect(after.stage).toBe('bracket');
    expect(after.attempt).toBe(2);
    expect(after.entrants).toEqual(before.entrants);
    expect(after.bracket?.slots).not.toEqual(before.bracket?.slots);
    expect(currentBattle(after)?.label).toBe('r64');
    // The prize key names the round, not the attempt, so a retried round pays once.
    expect(currentBattle(after)?.prizeKey).toBe(run.outcomes[0]?.prizeKey);
    expect(run.outcomes.at(-1)).toMatchObject({ won: false, prizeKey: `championship:${REGION}:bracket:qf` });
  });

  it('a High Council loss on battle 3 restarts the High Council only', () => {
    const toCouncil = play(start(7), (b) => (b.stage === 'bracket' ? true : undefined)).state;
    const bracket = structuredClone(toCouncil.bracket);
    const order = structuredClone(toCouncil.finalOrder);
    const run = play(toCouncil, (b, n) => (n < 3 ? b.index !== 2 : undefined));
    expect(run.battles.map((b) => b.index)).toEqual([0, 1, 2]);
    expect(run.effects.at(-1)).toBe('stageRestarted');
    expect(run.state.stage).toBe('council');
    expect(run.state.councilIndex).toBe(0);
    expect(run.state.councilRestarts).toBe(1);
    expect(run.state.placing).toBe(1);
    expect(run.state.attempt).toBe(1);
    expect(run.state.bracket).toEqual(bracket);
    expect(run.state.finalOrder).toEqual(order);
  });

  it('a final-stage loss restarts only the lost battle: every final-stage battle is a checkpoint (v0.51)', () => {
    const toFinal = play(start(8), (b) => (b.stage === 'finalStage' ? undefined : true)).state;
    expect(toFinal.stage).toBe('finalStage');
    const last = toFinal.finalOrder.length - 1;
    const run = play(toFinal, (b, n) => (n <= last ? b.index !== last : undefined));
    expect(run.battles.map((b) => b.index)).toEqual([...Array(last + 1).keys()]);
    expect(run.effects.at(-1)).toBe('stageRestarted');
    expect(run.state.stage).toBe('finalStage');
    expect(run.state.finalIndex).toBe(last);
    expect(finalCheckpointOf(run.state)).toBe(last);
    expect(run.state.finalRestarts).toBe(1);
    expect(run.state.lockedRoster).toBeNull();
    expect(run.state.councilIndex).toBe(toFinal.councilIndex);
    expect(currentBattle(run.state)?.trainerId).toBe(toFinal.finalOrder[last]?.trainerId);
    // The restart is a fresh run: free recovery and reconfiguration before the lost battle.
    expect(recoveryRules(run.state)).toMatchObject({ freeRecovery: true, reconfigure: true });
    const again = play(run.state, () => true);
    expect(again.battles.map((b) => b.index)).toEqual([last]);
    expect(again.state.stage).toBe('complete');
  });

  it('a loss to the rival after the champion never sends the player back to the champion (v0.51)', () => {
    for (let seed = 1; seed < 400; seed++) {
      const toFinal = play(start(seed), (b) => (b.stage === 'finalStage' ? undefined : true)).state;
      const order = toFinal.finalOrder;
      const ci = order.findIndex((f) => f.role === 'champion');
      if (ci < 0 || ci === order.length - 1) continue;
      // Beat everyone up to and including the champion, then lose to the rival after them.
      const run = play(toFinal, (b, n) => (n <= ci + 1 ? b.index <= ci : undefined));
      expect(run.effects.at(-1)).toBe('stageRestarted');
      expect(currentBattle(run.state)?.role).toBe('rival');
      const rest = play(run.state, () => true);
      expect(rest.battles.some((b) => b.role === 'champion')).toBe(false);
      expect(rest.state.stage).toBe('complete');
      return;
    }
    throw new Error('no seed put a rival after the champion');
  });

  it('leaving an endurance stage between battles forfeits it back to the last checkpoint', () => {
    const toCouncil = play(start(14), (b) => (b.stage === 'bracket' ? true : undefined)).state;
    expect(forfeitStage(toCouncil)).toEqual(toCouncil);
    const mid = play(toCouncil, (_b, n) => (n < 2 ? true : undefined)).state;
    expect(midEnduranceStage(mid)).toBe(true);
    const left = forfeitStage(mid);
    expect(left.councilIndex).toBe(0);
    expect(left.councilRestarts).toBe(1);
    expect(left.lockedRoster).toBeNull();
    expect(recoveryRules(left).freeRecovery).toBe(true);
    const toFinal = play(left, (b) => (b.stage === 'finalStage' ? undefined : true)).state;
    const one = play(toFinal, (_b, n) => (n < 1 ? true : undefined)).state;
    if (one.stage === 'finalStage') {
      expect(recoveryRules(one).freeRecovery).toBe(false);
      const out = forfeitStage(one);
      expect(out.finalIndex).toBe(1);
      expect(finalCheckpointOf(out)).toBe(1);
      expect(recoveryRules(out).freeRecovery).toBe(true);
      expect(isChampionshipState(out)).toBe(true);
    }
  });

  it('loads a save written before final-stage checkpoints existed', () => {
    const toFinal = play(start(15), (b) => (b.stage === 'finalStage' ? undefined : true)).state;
    const { finalCheckpoint: _gone, ...old } = toFinal;
    expect(isChampionshipState(old)).toBe(true);
    expect(finalCheckpointOf(old as ChampionshipState)).toBe(0);
  });

  it('allows item healing after every battle, endurance stages included; free recovery and reconfiguration only at a stage start', () => {
    let s = start(9);
    const seen: { stage: string; index: number; rules: ReturnType<typeof recoveryRules> }[] = [];
    for (let n = 0; n < 40 && currentBattle(s); n++) {
      const inBattle = beginBattle(s, ROSTER);
      expect(recoveryRules(inBattle)).toEqual({
        itemHealing: false,
        freeRecovery: false,
        reconfigure: false,
        leaveVenue: false,
      });
      s = reportBattle(inBattle, true).state;
      const b = currentBattle(s);
      seen.push({ stage: s.stage, index: b?.index ?? -1, rules: recoveryRules(s) });
    }
    expect(s.stage).toBe('complete');
    for (const x of seen) {
      expect(x.rules.itemHealing).toBe(true);
      const endurance = x.stage === 'council' || x.stage === 'finalStage';
      const atStart = !endurance || x.index === 0;
      expect(x.rules.freeRecovery).toBe(atStart);
      expect(x.rules.reconfigure).toBe(atStart);
    }
    expect(seen.filter((x) => x.stage === 'council' && x.index > 0)).toHaveLength(3);
    expect(seen.some((x) => x.stage === 'finalStage' && x.index > 0)).toBe(true);
  });

  it('locks the roster inside an endurance stage and unlocks it when the stage restarts', () => {
    let s = play(start(10), (b) => (b.stage === 'bracket' ? true : undefined)).state;
    s = reportBattle(beginBattle(s, ROSTER), true).state;
    expect(s.lockedRoster).toEqual(ROSTER);
    expect(progressOf(s).locked).toBe(true);
    expect(() => beginBattle(s, ['other', ...ROSTER.slice(1)])).toThrow(ChampionshipError);
    s = reportBattle(beginBattle(s, ROSTER), false).state;
    expect(s.lockedRoster).toBeNull();
    expect(() => beginBattle(s, ['other', ...ROSTER.slice(1)])).not.toThrow();
  });

  it('rejects reports without a battle and battles after completion', () => {
    const s = start(11);
    expect(() => reportBattle(s, true)).toThrow(ChampionshipError);
    const done = play(s, () => true).state;
    expect(currentBattle(done)).toBeNull();
    expect(() => beginBattle(done, ROSTER)).toThrow(ChampionshipError);
  });

  it('is deterministic for a save seed', () => {
    const script = (b: ChampionshipBattle, n: number) => (n > 40 ? undefined : !(b.label === 'qf' && n < 8));
    const a = play(start(12), script);
    const b = play(start(12), script);
    expect(b.state).toEqual(a.state);
    expect(b.outcomes).toEqual(a.outcomes);
    const c = play(start(13), script);
    expect(c.state.entrants).not.toEqual(a.state.entrants);
  });

  it('saves and loads mid-stage and continues exactly', () => {
    const registry = createSliceRegistry([CHAMPIONSHIP_SLICE]);
    const script = (b: ChampionshipBattle) => !(b.stage === 'council' && b.index === 1);
    // Stop inside the High Council, after its first battle.
    const mid = play(start(14), (b) => (b.stage === 'council' && b.index === 1 ? undefined : true)).state;
    expect(mid.stage).toBe('council');
    expect(mid.councilIndex).toBe(1);
    const game = newGame(registry, 14);
    sliceHandle(game, CHAMPIONSHIP_SLICE).set({ byRegion: { [REGION]: mid } });
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    const loaded = sliceHandle(back.game, CHAMPIONSHIP_SLICE).get().byRegion[REGION] as ChampionshipState;
    expect(loaded).toEqual(mid);
    expect(isChampionshipState(loaded)).toBe(true);
    const a = play(mid, script, 3);
    const b = play(loaded, script, 3);
    expect(b.state).toEqual(a.state);
    expect(b.outcomes).toEqual(a.outcomes);
  });

  it('starts empty when a save from before the slice existed is loaded', () => {
    const old = createSliceRegistry([]);
    const text = encode(old, newGame(old, 1), { gameVersion: '0', savedAt: 'x' });
    const back = decode(createSliceRegistry([CHAMPIONSHIP_SLICE]), text);
    expect(back.ok).toBe(true);
    if (back.ok) expect(sliceHandle(back.game, CHAMPIONSHIP_SLICE).get()).toEqual({ byRegion: {} });
  });

  it('runs a 32-entrant field: five bracket rounds', () => {
    const run = play(start(15, 31), () => true);
    expect(run.state.stage).toBe('complete');
    expect(run.battles.filter((b) => b.stage === 'bracket').map((b) => b.label)).toEqual([
      'r32',
      'r16',
      'qf',
      'sf',
      'final',
    ]);
  });

  it('settles a bracket match against a rival with the rival role', () => {
    for (let seed = 20; seed < 60; seed++) {
      const run = play(start(seed), (b) => (b.stage === 'bracket' ? true : undefined));
      const r = run.battles.find((b) => b.role === 'rival');
      if (!r) continue;
      expect(r.kind).toBe('rival');
      expect(run.outcomes.find((o) => o.trainerId === r.trainerId)?.role).toBe('rival');
      return;
    }
    throw new Error('no seed met a rival in the bracket');
  });

  it('keeps the player out of the entrant ids', () => {
    for (const e of start(16).entrants) expect(e.id).not.toBe(PLAYER_ENTRANT);
  });
});
