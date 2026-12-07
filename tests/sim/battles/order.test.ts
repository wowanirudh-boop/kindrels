/** Action order (combat draft §3.1). */
import { describe, expect, it } from 'vitest';
import { effectiveSpeed } from '../../../src/engine/battle/core';
import { agent, kindrel, mid, ofKind, rester, run, setup } from './helpers/fixtures';

const firstMover = (events: readonly { kind: string }[]) =>
  (ofKind(events, 'move')[0]?.who as { side: number } | undefined)?.side;

const uses = (id: string, m: 'tap' | 'quick') => agent(id, () => ({ kind: 'move', slot: 0, moveId: mid(m) }));
const sturdy = (uid: string, spe: number) =>
  kindrel(uid, { moves: ['tap', 'quick'], stats: { hp: 5000, spe } });

describe('action order', () => {
  it('the faster Kindrel moves first at equal priority', () => {
    const s = setup([sturdy('slow', 50)], [sturdy('fast', 90)], 1, { turnLimit: 1 });
    expect(firstMover(run(s, [uses('a', 'tap'), uses('b', 'tap')]).events)).toBe(1);
  });

  it('priority beats Speed', () => {
    const s = setup([sturdy('slow', 50)], [sturdy('fast', 90)], 1, { turnLimit: 1 });
    expect(firstMover(run(s, [uses('a', 'quick'), uses('b', 'tap')]).events)).toBe(0);
  });

  it('switches go before moves, whatever the Speed', () => {
    const s = setup([sturdy('slow', 10), sturdy('bench', 10)], [sturdy('fast', 90)], 1, { turnLimit: 1 });
    const { events } = run(s, [
      agent('a', () => ({ kind: 'switch', slot: 0, rosterIndex: 1 })),
      uses('b', 'quick'),
    ]);
    const kinds = events.filter((e) => ['switchOut', 'move'].includes(e.kind)).map((e) => e.kind);
    expect(kinds).toEqual(['switchOut', 'move']);
    // The foe's move hits the incoming Kindrel.
    expect(ofKind(events, 'damage')[0]?.target).toMatchObject({ uid: 'bench' });
  });

  it('splits Speed ties about 50/50 over 10⁴ seeds', () => {
    let side0 = 0;
    const N = 10_000;
    for (let seed = 1; seed <= N; seed++) {
      const s = setup([sturdy('x', 70)], [sturdy('y', 70)], seed, { turnLimit: 1 });
      if (firstMover(run(s, [uses('a', 'tap'), uses('b', 'tap')]).events) === 0) side0++;
    }
    // σ = 50 for N = 10⁴; ±300 is six σ.
    expect(Math.abs(side0 - N / 2)).toBeLessThan(300);
  });

  it('effective Speed applies stages, paralysis ×0.5 and exhaustion ×0.75', () => {
    const k = kindrel('k', { stats: { spe: 100 } });
    const base = {
      side: 0 as const,
      rosterIndex: 0,
      k,
      stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 },
      exhausted: false,
      guardChain: 0,
      healUses: 0,
      revealedMoves: [],
      revealed: true,
      switchedInTurn: -1,
      restedTurn: -1,
      activeTurn: -1,
      actedTurn: -1,
      actedTurns: 0,
      turnsActive: 0,
      kos: 0,
      moveUses: [],
      pairs: new Map(),
    };
    expect(effectiveSpeed(base)).toBe(100);
    expect(effectiveSpeed({ ...base, stages: { ...base.stages, spe: 2 } })).toBe(200);
    expect(effectiveSpeed({ ...base, stages: { ...base.stages, spe: -2 } })).toBe(50);
    expect(effectiveSpeed({ ...base, k: { ...k, status: 'paralysis' } })).toBe(50);
    expect(effectiveSpeed({ ...base, exhausted: true })).toBe(75);
  });

  it('a foe that rests still lets the attacker act', () => {
    const s = setup([sturdy('x', 70)], [sturdy('y', 70)], 1, { turnLimit: 1 });
    expect(firstMover(run(s, [uses('a', 'tap'), rester()]).events)).toBe(0);
  });
});
