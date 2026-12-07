/** Stamina (combat draft §3.2; REVIEW C7). */
import { describe, expect, it } from 'vitest';
import type { BattleAction, SideView } from '../../../src/contracts/battle';
import {
  type CoreOwnKindrelView,
  comboStaminaCost,
  IllegalCommandError,
  legalActionsFromView,
  tierCost,
} from '../../../src/engine/battle/core';
import { agent, type FixtureMove, kindrel, mid, ofKind, rester, run, setup } from './helpers/fixtures';

/** A foe that can take hundreds of hits and only rests. */
const tank = () => kindrel('tank', { stats: { hp: 100000, def: 5000 } });

const myStamina = (v: SideView) => (v.own.active[0] as CoreOwnKindrelView).kindrel.stamina;
const canUse = (v: SideView, m: FixtureMove) =>
  legalActionsFromView(v).some((a) => a.kind === 'move' && a.moveId === mid(m));

/** Uses `m` every turn while it is legal; records the stamina seen at each turn start. */
function spamUntilBlocked(m: FixtureMove, others: FixtureMove[] = []) {
  const seen: number[] = [];
  let blockedAt = 0;
  const a = agent('spam', (view, req) => {
    seen.push(myStamina(view));
    if (canUse(view, m)) return { kind: 'move', slot: 0, moveId: mid(m) };
    if (!blockedAt) blockedAt = req.turn;
    return { kind: 'rest', slot: 0 };
  });
  run(setup([kindrel('me', { moves: [m, ...others] })], [tank()], 1, { turnLimit: 10 }), [a, rester()]);
  return { seen, blockedAt };
}

describe('stamina sequences', () => {
  it('advanced every turn: 100 → 85 → 70 → 55 → 40 → 25 → 10, six uses', () => {
    const { seen, blockedAt } = spamUntilBlocked('surge');
    expect(seen.slice(0, 7)).toEqual([100, 85, 70, 55, 40, 25, 10]);
    expect(blockedAt).toBe(7);
  });

  it('powerful every turn: 100 → 70 → 40 → 10, three uses', () => {
    const { seen, blockedAt } = spamUntilBlocked('blast');
    expect(seen.slice(0, 4)).toEqual([100, 70, 40, 10]);
    expect(blockedAt).toBe(4);
  });

  it('tier costs and mastery: basic 10, defensive 15, advanced 25, powerful 40; −20% at most', () => {
    expect(['basic', 'defensive', 'advanced', 'powerful'].map((t) => tierCost(t as 'basic'))).toEqual([
      10, 15, 25, 40,
    ]);
    expect(tierCost('advanced', 0.8)).toBe(20);
    expect(tierCost('powerful', 0.5)).toBe(32);
  });

  it('combo costs: max(50, round(0.8 × (a + b))); signature 75', () => {
    expect(comboStaminaCost(25, 25)).toBe(50);
    expect(comboStaminaCost(40, 40)).toBe(64);
    expect(comboStaminaCost(10, 10)).toBe(50);
    expect(comboStaminaCost(40, 25, true)).toBe(75);
  });
});

describe('Strain, the fallback', () => {
  it('is legal only when no equipped move is affordable', () => {
    const legal: BattleAction[][] = [];
    const a = agent('a', (view) => {
      legal.push(legalActionsFromView(view));
      return canUse(view, 'blast')
        ? { kind: 'move', slot: 0, moveId: mid('blast') }
        : { kind: 'strain', slot: 0 };
    });
    run(setup([kindrel('me', { moves: ['blast'] })], [tank()], 1, { turnLimit: 5 }), [a, rester()]);
    const hasStrain = legal.map((l) => l.some((x) => x.kind === 'strain'));
    // 100 → 70 → 40 → 10: blast unaffordable from turn 4; Strain costs 0, so 10 + 10 = 20 < 40.
    expect(hasStrain).toEqual([false, false, false, true, true]);
  });

  it('is rejected while a move is affordable', () => {
    const a = agent('a', () => ({ kind: 'strain', slot: 0 }));
    expect(() => run(setup([kindrel('me')], [tank()]), [a, rester()])).toThrow(IllegalCommandError);
  });

  it('is typeless, 40 power, costs nothing and recoils 1/8 of max HP', () => {
    const me = kindrel('me', { moves: ['blast'], stamina: 0 });
    const s = setup([me], [kindrel('ghost', { types: ['ghost'], stats: { hp: 10000 } })], 1, {
      turnLimit: 1,
      carryStamina: true,
    });
    const { events } = run(s, [agent('a', () => ({ kind: 'strain', slot: 0 })), rester()]);
    expect(ofKind(events, 'immune')).toEqual([]);
    expect(ofKind(events, 'damage')).toHaveLength(1);
    expect(ofKind(events, 'stamina')).toEqual([]);
    expect(ofKind(events, 'recoil')[0]?.amount).toBe(Math.floor(me.stats.hp / 8));
  });
});

describe('anti-stall escalation', () => {
  function costs(script: FixtureMove[]) {
    let i = 0;
    const a = agent('a', () => ({ kind: 'move', slot: 0, moveId: mid(script[i++] as FixtureMove) }));
    const s = setup([kindrel('me', { moves: ['shell', 'mend', 'tap'] })], [tank()], 1, {
      turnLimit: script.length,
    });
    return ofKind(run(s, [a, rester()]).events, 'stamina').map((e) => e.cost);
  }

  it('guard: 15 → 30 → 45 on consecutive uses, back to 15 after another action', () => {
    expect(costs(['shell', 'shell', 'shell', 'tap', 'shell'])).toEqual([15, 30, 45, 10, 15]);
  });

  it('heal: +10 per use for the rest of the battle', () => {
    expect(costs(['mend', 'tap', 'mend', 'tap', 'mend'])).toEqual([15, 10, 25, 10, 35]);
  });
});

describe('regeneration and exhaustion', () => {
  it('active +10, benched +5, switched in +0, Rest +40, capped at the pool', () => {
    let turn = 0;
    const a = agent('a', () => {
      turn++;
      if (turn === 1) return { kind: 'move', slot: 0, moveId: mid('blast') };
      if (turn === 2) return { kind: 'switch', slot: 0, rosterIndex: 1 };
      if (turn === 3) return { kind: 'rest', slot: 0 };
      return { kind: 'move', slot: 0, moveId: mid('tap') };
    });
    const s = setup(
      [kindrel('one', { moves: ['blast', 'tap'] }), kindrel('two', { moves: ['tap'], stamina: 20 })],
      [tank()],
      1,
      { turnLimit: 3, carryStamina: true },
    );
    const regen = ofKind(run(s, [a, rester()]).events, 'regen').map((e) => [e.uid, e.amount, e.stamina]);
    expect(regen).toEqual([
      // turn 1: one used blast (100 → 60), active +10; two benched +5
      ['one', 10, 70],
      ['two', 5, 25],
      // turn 2: one switched out (benched +5); two switched in (+0)
      ['one', 5, 75],
      // turn 3: two rested (+40); one benched +5
      ['one', 5, 80],
      ['two', 40, 65],
    ]);
  });

  it('exhausted at 0 after paying (Speed ×0.75), lifted at 30 or more', () => {
    let turn = 0;
    const a = agent('a', () =>
      ++turn <= 3 ? { kind: 'move', slot: 0, moveId: mid('blast') } : { kind: 'rest', slot: 0 },
    );
    const s = setup([kindrel('me', { moves: ['blast'] })], [tank()], 1, { turnLimit: 4 });
    const { events } = run(s, [a, rester()]);
    const marks = events
      .filter((e) => ['exhausted', 'recovered', 'turnStart'].includes(e.kind))
      .map((e) => (e.kind === 'turnStart' ? `t${e.turn}` : e.kind));
    expect(marks).toEqual(['t1', 't2', 't3', 'exhausted', 't4', 'recovered']);
  });

  it('switching out keeps stamina', () => {
    let turn = 0;
    const seen: number[] = [];
    const a = agent('a', (view) => {
      turn++;
      const all = [...view.own.active, ...view.own.bench] as CoreOwnKindrelView[];
      seen.push(all.find((k) => k?.uid === 'one')?.kindrel.stamina as number);
      if (turn === 1) return { kind: 'move', slot: 0, moveId: mid('blast') };
      if (turn === 2) return { kind: 'switch', slot: 0, rosterIndex: 1 };
      if (turn === 3) return { kind: 'switch', slot: 0, rosterIndex: 0 };
      return { kind: 'rest', slot: 0 };
    });
    const s = setup([kindrel('one', { moves: ['blast'] }), kindrel('two')], [tank()], 1, { turnLimit: 4 });
    run(s, [a, rester()]);
    // 100 − 40 + 10 = 70; benched on turn 2 (+5) = 75; switched back in on turn 3 (+0) = 75.
    expect(seen).toEqual([100, 70, 75, 75]);
  });
});
