/**
 * Track T13b goal 3: combo effects, tier-3 conditional and reactive combos, and cooperative
 * combos through Coordinate.
 */
import { describe, expect, it } from 'vitest';
import type { TurnCommand } from '../../../../src/contracts/battle';
import { ofKind } from '../helpers/fixtures';
import { fm, fSetup, k, rest, resting, script, use, useCombo } from './helpers';
import { byUid, pc, RECIPE, total, tRun } from './t13b';

const wall = (uid = 'w') => k(uid, { stats: { hp: 100_000 } });

describe('combo effects', () => {
  it('a catalog recipe’s own effects apply after its components', () => {
    const c = pc('tap', 'hammer', 1, undefined, RECIPE.id);
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]);
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    const kinds = events.map((e) => e.kind);
    expect(ofKind(events, 'status')).toEqual([expect.objectContaining({ status: 'burn' })]);
    expect(kinds.lastIndexOf('damage')).toBeLessThan(kinds.indexOf('status'));
  });

  it('a custom combo without a recipe has no extra effects', () => {
    const c = pc('tap', 'hammer', 2);
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]);
    expect(ofKind(tRun(s, [script('a', [useCombo(c)]), resting('w')]).events, 'status')).toEqual([]);
  });
});

describe('conditional combos (tier 3)', () => {
  const run = (hp: number) => {
    const c = pc('tap', 'hammer', 3, { on: 'userHpBelow', pct: 50 });
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c], hp })], [wall()]);
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    return {
      met: ofKind(events, 'comboCondition')[0]?.met,
      dmg: total(events, 'damage', 'amount', byUid('a')),
    };
  };

  it('resolve stronger when their condition holds', () => {
    const low = run(20);
    const full = run(1000);
    expect(low.met).toBe(true);
    expect(full.met).toBe(false);
    // ×0.85 per component instead of ×0.7.
    expect(low.dmg / full.dmg).toBeGreaterThan(1.15);
    expect(low.dmg / full.dmg).toBeLessThan(1.27);
  });

  it('a combo with an unknown trigger is never legal', () => {
    const c = pc('tap', 'hammer', 3, { on: 'fullMoon' });
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]);
    expect(() => tRun(s, [script('a', [useCombo(c)]), resting('w')])).toThrow(/illegal action/);
  });
});

describe('reactive combos (tier 3)', () => {
  const reactive = (on: string) => pc('tap', 'hammer', 3, { on });

  it('fire on their trigger: when the holder is hit, at the attacker', () => {
    const c = reactive('hit');
    const s = fSetup(
      [k('a', { moves: ['tap', 'hammer'], combos: [c] })],
      [k('x', { moves: ['tap'], stats: { hp: 100_000 } })],
    );
    const { events } = tRun(s, [script('a', [useCombo(c)]), script('x', [use('tap')])]);
    const fired = events.findIndex((e) => e.kind === 'combo');
    expect(events[fired]).toMatchObject({ trigger: 'hit', who: { uid: 'a' } });
    // After the foe's hit; then both components strike the attacker.
    const foeHit = events.findIndex((e) => e.kind === 'damage' && (e.who as { uid: string }).uid === 'x');
    expect(foeHit).toBeLessThan(fired);
    const after = events
      .slice(fired)
      .filter((e) => e.kind === 'damage' && (e.target as { uid: string }).uid === 'x');
    expect(after).toHaveLength(2);
    expect(ofKind(events, 'windup')).toEqual([]);
    expect(total(events, 'stamina', 'cost', byUid('a'))).toBe(50);
  });

  it('cost nothing when the trigger never comes', () => {
    const c = reactive('hit');
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]);
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    expect(ofKind(events, 'combo')).toEqual([]);
    expect(total(events, 'stamina', 'cost', byUid('a'))).toBe(0);
  });

  it('answer a foe’s windup before the foe acts', () => {
    const mine = reactive('foeWindup');
    const theirs = pc('tap', 'hammer');
    const s = fSetup(
      [k('a', { moves: ['tap', 'hammer'], combos: [mine] })],
      [k('x', { moves: ['tap', 'hammer'], combos: [theirs], stats: { hp: 100_000 } })],
    );
    const { events } = tRun(s, [script('a', [useCombo(mine)]), script('x', [useCombo(theirs)])]);
    const kinds = events.map((e) => `${e.kind}:${(e.who as { uid?: string } | undefined)?.uid ?? ''}`);
    expect(kinds.indexOf('windup:x')).toBeLessThan(kinds.indexOf('combo:a'));
    expect(kinds.indexOf('combo:a')).toBeLessThan(kinds.indexOf('combo:x'));
  });

  it('allyHit fires when the ally is hit; a reaction never sets off another', () => {
    const run = (bMove: 'tap' | 'shell') => {
      const ac = reactive('allyHit');
      const xc = reactive('hit');
      const s = fSetup(
        [k('a', { moves: ['tap', 'hammer'], combos: [ac] }), k('b', { moves: ['tap', 'shell'] })],
        [
          k('x', { moves: ['tap', 'hammer'], combos: [xc], stats: { hp: 100_000 } }),
          k('y', { moves: ['tap'], stats: { hp: 100_000 } }),
        ],
        { format: 'doubles', rules: { turnLimit: 1 } },
      );
      const bAct =
        bMove === 'tap'
          ? {
              kind: 'move' as const,
              slot: 1 as const,
              moveId: fm('tap'),
              target: { side: 1 as const, slot: 0 as const },
            }
          : use('shell', 1);
      const yAct = {
        kind: 'move' as const,
        slot: 1 as const,
        moveId: fm('tap'),
        target: { side: 0 as const, slot: 1 as const },
      };
      const { events } = tRun(s, [
        script('a', [{ actions: [useCombo(ac, 0), bAct] }]),
        script('x', [{ actions: [useCombo(xc, 0), bMove === 'shell' ? yAct : rest(1)] }]),
      ]);
      return ofKind(events, 'combo').map((e) => `${(e.who as { uid: string }).uid}:${e.trigger}`);
    };
    // b hits x: x answers and hits b, which would set off a's allyHit, but a reaction does not.
    expect(run('tap')).toEqual(['x:hit']);
    // y hits b: a answers its ally's attacker.
    expect(run('shell')).toEqual(['a:allyHit']);
  });
});

describe('cooperative combos (Coordinate, doubles)', () => {
  const run = (second: 'hammer' | 'pound') => {
    const fast = k('a', { moves: ['tap'], stats: { spe: 500 } });
    const slow = k('b', { moves: ['hammer', 'pound'], stats: { spe: 10 } });
    const s = fSetup([fast, slow], [wall('x'), wall('y')], {
      format: 'doubles',
      calls: [['coordinate' as never], []],
      rules: { turnLimit: 1, cp: { start: 3, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 } },
    });
    const at = { side: 1 as const, slot: 0 as const };
    const cmd: TurnCommand = {
      actions: [
        { kind: 'move', slot: 0, moveId: fm('tap'), target: at },
        { kind: 'move', slot: 1, moveId: fm(second), target: at },
      ],
      call: { callId: 'coordinate' as never },
    };
    const { events } = tRun(s, [script('a', [cmd]), script('x', [{ actions: [rest(0), rest(1)] }])]);
    return {
      coop: ofKind(events, 'coopCombo'),
      burned: ofKind(events, 'status').some((e) => e.status === 'burn'),
      second: total(events, 'damage', 'amount', byUid('b')),
    };
  };

  it('two allies’ moves that form a known combo resolve it: the second hits ×1.3 and the recipe applies', () => {
    const coop = run('hammer');
    const fallback = run('pound');
    expect(coop.coop).toEqual([
      expect.objectContaining({ comboId: RECIPE.id, first: expect.objectContaining({ uid: 'a' }) }),
    ]);
    expect(coop.burned).toBe(true);
    expect(fallback.coop).toEqual([]);
    expect(fallback.burned).toBe(false);
    // ×1.3 instead of the +15% fallback.
    expect(coop.second / fallback.second).toBeGreaterThan(1.08);
    expect(coop.second / fallback.second).toBeLessThan(1.18);
  });
});
