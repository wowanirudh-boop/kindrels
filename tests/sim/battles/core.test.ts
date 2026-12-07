/** Core behaviour: hits, misses, immunity, fainting, replacement, the report, setup checks. */
import { describe, expect, it } from 'vitest';
import type { BattleKindrel } from '../../../src/contracts/battle';
import { callId } from '../../../src/contracts/ids';
import { BattleSetupError, IllegalCommandError, simulateBattle } from '../../../src/engine/battle/core';
import { agent, DATA, kindrel, mid, ofKind, prefers, rester, run, setup } from './helpers/fixtures';
import { createTestRng } from './helpers/testRng';

const uses = (m: 'tap' | 'wild' | 'strike' | 'spark') =>
  agent(m, () => ({ kind: 'move', slot: 0, moveId: mid(m) }));

describe('hits', () => {
  it('accuracy 0 always misses; a null accuracy never does', () => {
    const s = setup(
      [kindrel('a', { moves: ['wild', 'strike'] })],
      [kindrel('b', { stats: { hp: 9999 } })],
      1,
      {
        turnLimit: 1,
      },
    );
    expect(ofKind(run(s, [uses('wild'), rester()]).events, 'miss')).toHaveLength(1);
    expect(ofKind(run(s, [uses('strike'), rester()]).events, 'miss')).toHaveLength(0);
  });

  it('a 0× matchup deals nothing', () => {
    const s = setup([kindrel('a')], [kindrel('g', { types: ['ghost'] })], 1, { turnLimit: 1 });
    const { events } = run(s, [uses('tap'), rester()]);
    expect(ofKind(events, 'immune')).toHaveLength(1);
    expect(ofKind(events, 'damage')).toHaveLength(0);
  });

  it('applies type effectiveness and special stats', () => {
    const s = setup(
      [kindrel('a', { types: ['electric'], moves: ['spark'] })],
      [kindrel('w', { types: ['water', 'air'], stats: { hp: 9999 } })],
      1,
      { turnLimit: 1 },
    );
    expect(ofKind(run(s, [uses('spark'), rester()]).events, 'damage')[0]?.effectiveness).toBe(4);
  });
});

describe('fainting, replacement and the report', () => {
  const one = () => kindrel('one', { level: 50, moves: ['blast'], stats: { atk: 400 } });
  const foes = (): BattleKindrel[] => [kindrel('f1', { level: 20 }), kindrel('f2', { level: 20 })];

  it('replaces a fainted Kindrel and credits the knockout', () => {
    const s = setup([one()], foes(), 3);
    const { events, result } = run(s, [prefers('a', 'blast'), prefers('b', 'tap')]);
    expect(result.winner).toBe(0);
    expect(result.endReason).toBe('allFainted');
    const repl = ofKind(events, 'switchIn').filter((e) => e.reason === 'replacement');
    expect(repl.map((e) => (e.who as { uid: string }).uid)).toEqual(['f2']);
    const me = result.perKindrel.find((p) => p.uid === 'one');
    expect(me?.kos).toBe(2);
    expect(me?.pairs.map((p) => p.foeUid)).toEqual(['f1', 'f2']);
    expect(me?.moveUses.every((u) => u.moveId === mid('blast') && u.targetLevel === 20)).toBe(true);
    const dealt = ofKind(events, 'damage')
      .filter((e) => (e.who as { uid: string }).uid === 'one')
      .reduce((n, e) => n + (e.amount as number), 0);
    expect(me?.pairs.reduce((n, p) => n + p.dealt, 0)).toBe(dealt);
    const f1 = result.perKindrel.find((p) => p.uid === 'f1');
    expect(f1?.fainted).toBe(true);
    expect(f1?.pairs[0]?.taken).toBe(f1 ? kindrel('f1', { level: 20 }).stats.hp : -1);
    expect(result.turns).toBe(ofKind(events, 'turnStart').length);
    expect(result.commandLog).toHaveLength(result.turns);
    expect(events.at(-1)).toMatchObject({ kind: 'battleEnd', winner: 0, reason: 'allFainted' });
  });

  it('counts switches, turns active and turns faced', () => {
    let t = 0;
    const a = agent('a', () =>
      ++t === 2 ? { kind: 'switch', slot: 0, rosterIndex: 1 } : { kind: 'rest', slot: 0 },
    );
    const s = setup([kindrel('x'), kindrel('y')], [kindrel('z')], 1, { turnLimit: 3 });
    const { result } = run(s, [a, rester()]);
    expect(result.perSide[0].switches).toBe(1);
    const x = result.perKindrel.find((p) => p.uid === 'x');
    const y = result.perKindrel.find((p) => p.uid === 'y');
    expect([x?.turnsActive, y?.turnsActive]).toEqual([2, 2]);
    expect([x?.actedTurns, y?.actedTurns]).toEqual([1, 1]);
    expect(x?.pairs[0]?.turnsFaced).toBe(2);
    expect(y?.pairs[0]?.turnsFaced).toBe(2);
  });

  it('ends at the turn limit on the HP fraction', () => {
    const s = setup([kindrel('a', { stats: { hp: 9999 } })], [kindrel('b', { stats: { hp: 9999 } })], 1, {
      turnLimit: 2,
    });
    const { result } = run(s, [uses('tap'), rester()]);
    expect(result).toMatchObject({ winner: 0, endReason: 'turnLimit', turns: 2 });
    expect(run(s, [rester('a'), rester()]).result.winner).toBe('draw');
  });
});

describe('setup and command checks', () => {
  it('rejects formats and actions the core does not resolve yet', () => {
    const s = setup([kindrel('a')], [kindrel('b')]);
    const data = DATA;
    const opts = { createRng: createTestRng };
    // Doubles is supported since T7; triples never is (§17).
    const triples = { ...s, format: 'triples' as unknown as 'doubles' };
    expect(() => simulateBattle(triples, [rester('a'), rester()], data, opts)).toThrow(BattleSetupError);
    const caller = {
      ...rester('a'),
      chooseTurn: () => ({
        actions: [{ kind: 'rest' as const, slot: 0 as const }],
        call: { callId: callId('focus') },
      }),
    };
    expect(() => run(s, [caller, rester()])).toThrow(IllegalCommandError);
    const runner = agent('r', () => ({ kind: 'run' }));
    expect(() => run(s, [runner, rester()])).toThrow(IllegalCommandError);
    expect(() => run(setup([kindrel('a', { hp: 0 })], [kindrel('b')]), [rester('a'), rester()])).toThrow(
      BattleSetupError,
    );
    expect(() => run(setup([kindrel('a')], [kindrel('a')]), [rester('a'), rester()])).toThrow(
      BattleSetupError,
    );
  });

  it('rejects switching to a fainted or active Kindrel', () => {
    const s = setup([kindrel('a'), kindrel('b', { hp: 0 })], [kindrel('c')]);
    expect(() => run(s, [agent('a', () => ({ kind: 'switch', slot: 0, rosterIndex: 1 })), rester()])).toThrow(
      IllegalCommandError,
    );
    expect(() => run(s, [agent('a', () => ({ kind: 'switch', slot: 0, rosterIndex: 0 })), rester()])).toThrow(
      IllegalCommandError,
    );
  });

  it('does not mutate the setup', () => {
    const s = setup([kindrel('a', { moves: ['blast'] })], [kindrel('b', { level: 5 })]);
    const before = structuredClone(s);
    run(s, [prefers('a', 'blast'), rester()]);
    expect(s).toEqual(before);
  });
});
