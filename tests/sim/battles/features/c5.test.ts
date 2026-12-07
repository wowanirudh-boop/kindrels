/** C5 acceptance (combat draft §6 C5; track T13): Calls, combos, talents, expertise. */
import { describe, expect, it } from 'vitest';
import type { SideView } from '../../../../src/contracts/battle';
import { IllegalCommandError } from '../../../../src/engine/battle/core';
import { computeDamage, expertiseAgainst } from '../../../../src/engine/battle/core/damage';
import { COMBO_POWER_MUL, COMBO_RESOLUTION } from '../../../../src/engine/battle/features';
import { COMBO_POWER_MUL as PROGRESSION_COMBO_POWER_MUL } from '../../../../src/engine/progression/combos/rules';
import { ofKind } from '../helpers/fixtures';
import { cid, combo, fRun, fSetup, k, planned, rest, resting, script, use, useCombo } from './helpers';

const CP = { start: 2, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 };
const wall = (uid = 'wall', o = {}) => k(uid, { stats: { hp: 1_000_000, def: 200, spd: 200 }, ...o });
const rally = { callId: cid('rally') };

describe('Calls and CP', () => {
  it('allows one Call per turn, only from the side’s Calls, and none when the rules say so', () => {
    const s = fSetup([k('a')], [wall()], {
      calls: [[cid('rally'), cid('analyse')], []],
      rules: { turnLimit: 6, cp: { ...CP, start: 5, regenEveryTurns: 1 } },
    });
    const caller = planned('a', (v) => ({ actions: [rest()], call: v.own.cp >= 2 ? rally : undefined }));
    const { result, events } = fRun(s, [caller, resting('b')]);
    const perTurn = new Map<number, number>();
    let turn = 0;
    for (const e of events) {
      if (e.kind === 'turnStart') turn = e.turn as number;
      if (e.kind === 'call') perTurn.set(turn, (perTurn.get(turn) ?? 0) + 1);
    }
    expect([...perTurn.values()].every((n) => n === 1)).toBe(true);
    expect(result.perSide[0].callsUsed.length).toBe(perTurn.size);
    expect(result.perSide[0].cpSpent).toBe(2 * perTurn.size);
    // Not on the side's list, or Calls switched off.
    const other = planned('a', () => ({ actions: [rest()], call: { callId: cid('focus') } }));
    expect(() => fRun(s, [other, resting('b')])).toThrow(IllegalCommandError);
    const off = fSetup([k('a')], [wall()], {
      calls: [[cid('rally')], []],
      rules: { cp: { ...CP, maxCallsPerTurn: 0 } },
    });
    expect(() => fRun(off, [caller, resting('b')])).toThrow(/no Calls/);
  });

  it('the CP economy follows the rules and can be overridden', () => {
    const seen: number[] = [];
    const watch = planned('a', (v: SideView) => {
      seen.push(v.own.cp);
      return { actions: [rest()] };
    });
    fRun(fSetup([k('a')], [wall()], { rules: { turnLimit: 6, cp: CP } }), [watch, resting('b')]);
    expect(seen).toEqual([2, 2, 3, 3, 4, 4]);
    seen.length = 0;
    fRun(
      fSetup([k('a')], [wall()], {
        rules: { turnLimit: 5, cp: { ...CP, start: 0, max: 3, regenEveryTurns: 1 } },
      }),
      [watch, resting('b')],
    );
    expect(seen).toEqual([0, 1, 2, 3, 3]);
    // A 5-CP Call is out of reach at the default start, and fine when the economy starts at 5.
    const big = planned('a', () => ({ actions: [rest()], call: { callId: cid('big') } }));
    const calls: [never[], never[]] = [[cid('big')] as never[], []];
    expect(() => fRun(fSetup([k('a')], [wall()], { calls, rules: { cp: CP } }), [big, resting('b')])).toThrow(
      /not enough CP/,
    );
    const rich = fSetup([k('a')], [wall()], { calls, rules: { turnLimit: 1, cp: { ...CP, start: 5 } } });
    expect(fRun(rich, [big, resting('b')]).result.perSide[0].cpSpent).toBe(5);
  });

  it('a knockout gives the fainted side CP', () => {
    const seen: number[] = [];
    const watch = planned('b', (v: SideView) => {
      seen.push(v.own.cp);
      return { actions: [rest()] };
    });
    const s = fSetup(
      [k('a', { moves: ['blast'], level: 90 })],
      [k('b1', { level: 5 }), k('b2', { level: 5 })],
      {
        rules: { cp: { ...CP, regenEveryTurns: 0 } },
      },
    );
    fRun(s, [script('a', [use('blast'), use('blast')]), watch]);
    expect(seen.slice(0, 2)).toEqual([2, 3]);
  });

  it('Withdraw switches in the switch bracket and the incoming Kindrel acts', () => {
    const s = fSetup([k('a'), k('b', { moves: ['hammer'], stamina: 50 })], [wall()], {
      calls: [[cid('withdraw')], []],
      rules: { carryStamina: true, turnLimit: 1 },
    });
    const w = script('a', [
      {
        actions: [use('hammer')],
        call: { callId: cid('withdraw'), withdraw: { kind: 'switch', slot: 0, rosterIndex: 1 } },
      },
    ]);
    const { events } = fRun(s, [w, resting('w')]);
    const kinds = events.map((e) => e.kind);
    const i = kinds.indexOf('call');
    expect(kinds.slice(i, i + 4)).toEqual(['call', 'cp', 'switchOut', 'switchIn']);
    const acted = events.slice(i).find((e) => e.kind === 'move') as { who: { uid: string } } | undefined;
    expect(acted?.who.uid).toBe('b');
    // The switching cost is waived: the newcomer still regenerates this turn.
    expect(ofKind(events, 'regen').some((e) => e.uid === 'b')).toBe(true);
  });

  it('Analyse reveals the foe’s moves and talents; Rally restores stamina; Brace cuts damage', () => {
    const views: SideView[] = [];
    const a = planned('a', (v, req) => {
      views.push(v);
      return { actions: [rest()], call: req.turn === 1 ? { callId: cid('analyse') } : undefined };
    });
    const foe = k('f', { moves: ['tap', 'hammer'], talents: [[{ kind: 'staminaRegen', add: 5 }]] });
    fRun(fSetup([k('a')], [foe], { calls: [[cid('analyse')], []], rules: { turnLimit: 2 } }), [
      a,
      resting('f'),
    ]);
    expect(views[0]?.foe.active[0]?.revealedMoves).toEqual([]);
    expect(views[1]?.foe.active[0]?.revealedMoves).toEqual(['tap', 'hammer']);
    expect(views[1]?.foe.active[0]?.revealedTalents).toEqual(['t-f-0']);

    const tired = fSetup([k('a', { stamina: 20 })], [wall()], {
      calls: [[cid('rally')], []],
      rules: { carryStamina: true, turnLimit: 1 },
    });
    const { events } = fRun(tired, [
      planned('a', () => ({ actions: [use('tap')], call: rally })),
      resting('w'),
    ]);
    expect(ofKind(events, 'staminaChange')[0]).toMatchObject({ amount: 30, stamina: 50 });

    const hits = (braced: boolean) => {
      const s = fSetup([wall('me')], [k('f', { moves: ['hammer'], stats: { atk: 5000 } })], {
        calls: [[cid('brace')], []],
        rules: { turnLimit: 1 },
      });
      const me = planned('me', () => ({
        actions: [rest()],
        call: braced ? { callId: cid('brace') } : undefined,
      }));
      return ofKind(fRun(s, [me, script('f', [use('hammer')])]).events, 'damage')[0]?.amount as number;
    };
    expect(hits(true) / hits(false)).toBeGreaterThan(0.69);
    expect(hits(true) / hits(false)).toBeLessThan(0.71);
  });

  it('Focus: the focused Kindrel’s moves skip accuracy', () => {
    const s = fSetup([k('a', { moves: ['wisp'] })], [wall()], {
      calls: [[cid('focus')], []],
      rules: { turnLimit: 12, cp: { ...CP, start: 50, max: 50, regenEveryTurns: 1 } },
    });
    const focus = planned('a', (v) => ({
      actions: [use('wisp')],
      call: v.own.cp >= 2 ? { callId: cid('focus') } : undefined,
    }));
    const { events } = fRun(s, [focus, resting('w')]);
    expect(ofKind(events, 'miss')).toHaveLength(0);
    const plain = fRun(fSetup([k('a', { moves: ['wisp'] })], [wall()], { rules: { turnLimit: 12 } }), [
      script('a', Array(12).fill(use('wisp'))),
      resting('w'),
    ]);
    expect(ofKind(plain.events, 'miss').length).toBeGreaterThan(0);
  });
});

describe('combos (gate M1b: windup)', () => {
  const pair = combo('hammer', 'pound');
  const user = (o = {}) =>
    k('u', { moves: ['hammer', 'pound', 'tap'], combos: [pair], stats: { atk: 400 }, ...o });

  it('the recommended windup mode is the only one, at ×0.7 from progression’s combo rules', () => {
    expect(COMBO_RESOLUTION).toBe('windup');
    expect(COMBO_POWER_MUL).toBe(PROGRESSION_COMBO_POWER_MUL);
    expect(COMBO_POWER_MUL).toBe(0.7);
  });

  it('winds up publicly, then both components hit at ×0.7 each (1.4× in total)', () => {
    const big = { stats: { atk: 20000 } };
    const single = fRun(fSetup([user(big)], [wall()], { seed: 5, rules: { turnLimit: 2 } }), [
      script('u', [use('hammer'), use('pound')]),
      resting('w'),
    ]);
    const views: SideView[] = [];
    const watcher = planned('w', (v) => {
      views.push(v);
      return { actions: [rest()] };
    });
    const both = fRun(fSetup([user(big)], [wall()], { seed: 5, rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      watcher,
    ]);
    const kinds = both.events.map((e) => e.kind);
    expect(kinds.indexOf('windup')).toBeLessThan(kinds.indexOf('combo'));
    const a = ofKind(single.events, 'damage').map((e) => e.amount as number);
    const b = ofKind(both.events, 'damage').map((e) => e.amount as number);
    expect(b).toHaveLength(2);
    for (const i of [0, 1]) {
      expect((b[i] as number) / (a[i] as number)).toBeGreaterThan(0.69);
      expect((b[i] as number) / (a[i] as number)).toBeLessThan(0.71);
    }
    expect(both.result.perKindrel.find((p) => p.uid === 'u')?.comboUses).toEqual([
      { comboId: pair.comboId, count: 1 },
    ]);
    // Cost max(50, round(0.8 × (25 + 25))) = 50.
    expect(ofKind(both.events, 'stamina')[0]?.cost).toBe(50);
  });

  it('an interrupt move breaks the windup and the user pays half', () => {
    const { events } = fRun(fSetup([user()], [wall('f', { moves: ['jolt'] })], { rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      script('f', [use('jolt')]),
    ]);
    expect(ofKind(events, 'comboInterrupted')[0]?.cause).toBe('interrupt');
    expect(ofKind(events, 'combo')).toHaveLength(0);
    expect(ofKind(events, 'stamina').filter((e) => (e.who as { uid: string }).uid === 'u')[0]?.cost).toBe(25);
  });

  it('Disrupt (a command or a reaction Call) breaks the windup; so does a critical hit', () => {
    for (const c of ['disrupt', 'counter'] as const) {
      const s = fSetup([user()], [wall('f')], { calls: [[], [cid(c)]], rules: { turnLimit: 1 } });
      const f = planned('f', () => ({ actions: [rest()], call: { callId: cid(c) } }));
      const { events } = fRun(s, [script('u', [useCombo(pair)]), f]);
      expect(ofKind(events, 'comboInterrupted')[0]?.cause).toBe('disrupt');
      expect(ofKind(events, 'call')[0]?.reaction).toBe(c === 'counter');
    }
    // A reaction Call that never triggers is not paid for.
    const idle = fSetup([k('u')], [wall('f')], { calls: [[], [cid('counter')]], rules: { turnLimit: 1 } });
    const r = fRun(idle, [
      resting('u'),
      planned('f', () => ({ actions: [rest()], call: { callId: cid('counter') } })),
    ]);
    expect(r.result.perSide[1].cpSpent).toBe(0);
    // Crit stage 3 (move +1, talent +2) always crits.
    const critter = wall('f', { moves: ['keen'], talents: [[{ kind: 'critBoost', by: 2 }]] });
    const { events } = fRun(fSetup([user()], [critter], { rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      script('f', [use('keen')]),
    ]);
    expect(ofKind(events, 'comboInterrupted')[0]?.cause).toBe('crit');
  });

  it('a recovery turn follows: no regeneration and no new combo', () => {
    const s = fSetup([user()], [wall()], { rules: { turnLimit: 3 } });
    const { events } = fRun(s, [script('u', [useCombo(pair), use('tap'), use('tap')]), resting('w')]);
    const regenTurns: number[] = [];
    let turn = 0;
    for (const e of events) {
      if (e.kind === 'turnStart') turn = e.turn as number;
      if (e.kind === 'regen' && e.uid === 'u') regenTurns.push(turn);
    }
    expect(regenTurns).toEqual([1, 3]);
    expect(() => fRun(s, [script('u', [useCombo(pair), useCombo(pair)]), resting('w')])).toThrow(
      IllegalCommandError,
    );
    expect(() =>
      fRun(s, [script('u', [useCombo(pair), use('tap'), useCombo(pair)]), resting('w')]),
    ).not.toThrow();
  });
});

describe('expertise in damage (§3.4)', () => {
  it('uses the dual-type mean: 0.30 and 0.10 give 0.20', () => {
    expect(expertiseAgainst({ fire: 0.3, air: 0.1 }, ['fire', 'air'])).toBeCloseTo(0.2, 12);
    const plain = { power: 80, category: 'physical' as const, attackerLevel: 50, attack: 200, defence: 200 };
    const at = (e: number) =>
      computeDamage({ ...plain, expertiseA: e, stab: false, effectiveness: 1, crit: false, roll: 100 });
    expect(at(0.2)).toBe(at(expertiseAgainst({ fire: 0.3, air: 0.1 }, ['fire', 'air'])));
    const hit = (expertise: Record<string, number>) =>
      ofKind(
        fRun(
          fSetup(
            [k('a', { moves: ['hammer'], expertise, stats: { atk: 20000 } })],
            [wall('w', { types: ['fire', 'air'] })],
            {
              rules: { turnLimit: 1 },
            },
          ),
          [script('a', [use('hammer')]), resting('w')],
        ).events,
        'damage',
      )[0]?.amount as number;
    const ratio = hit({ fire: 0.3, air: 0.1 }) / hit({});
    expect(ratio).toBeGreaterThan(1.19);
    expect(ratio).toBeLessThan(1.21);
  });

  it('is never applied to Speed or critical hits', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = fSetup(
        [k('a', { expertise: { normal: 0.3 }, stats: { spe: 100 } })],
        [k('b', { stats: { spe: 101 } })],
        {
          seed,
          rules: { turnLimit: 1 },
        },
      );
      const first = ofKind(fRun(s, [script('a', [use('tap')]), script('b', [use('tap')])]).events, 'move')[0];
      expect((first?.who as { side: number } | undefined)?.side).toBe(1);
    }
    const crits = (expertise: Record<string, number>) =>
      Array.from({ length: 40 }, (_, i) =>
        ofKind(
          fRun(fSetup([k('a', { expertise })], [wall()], { seed: i, rules: { turnLimit: 3 } }), [
            script('a', [use('tap'), use('tap'), use('tap')]),
            resting('w'),
          ]).events,
          'damage',
        ).map((e) => e.crit),
      ).flat();
    const withE = crits({ normal: 0.3 });
    expect(withE).toEqual(crits({}));
    expect(withE.some(Boolean)).toBe(true);
  });
});

describe('talent effect kinds (P5)', () => {
  it('modifyStaminaCost changes what a move costs, in the view and in battle', () => {
    const costs: number[] = [];
    const a = planned('a', (v) => {
      costs.push(v.own.active[0]?.moveCosts[0]?.cost as number);
      return { actions: [use('hammer')] };
    });
    const s = fSetup(
      [k('a', { moves: ['hammer'], talents: [[{ kind: 'staminaCost', mul: 0.6 }]] })],
      [wall()],
      {
        rules: { turnLimit: 1 },
      },
    );
    const { events } = fRun(s, [a, resting('w')]);
    expect(costs[0]).toBe(15);
    expect(ofKind(events, 'stamina')[0]?.cost).toBe(15);
    // A filter limits it to matching moves.
    const filtered = fSetup(
      [
        k('a', {
          moves: ['hammer'],
          talents: [[{ kind: 'staminaCost', add: -5, filter: { type: 'fire' } }]],
        }),
      ],
      [wall()],
      { rules: { turnLimit: 1 } },
    );
    expect(ofKind(fRun(filtered, [a, resting('w')]).events, 'stamina')[0]?.cost).toBe(25);
  });

  it('staminaPool, staminaRegen and priorityBoost apply', () => {
    const s = fSetup(
      [
        k('a', {
          moves: ['hammer'],
          stats: { spe: 1 },
          talents: [
            [
              { kind: 'staminaPool', by: 20 },
              { kind: 'staminaRegen', add: 5 },
              { kind: 'priorityBoost', by: 1 },
            ],
          ],
        }),
      ],
      [wall('w', { moves: ['tap'] })],
      { rules: { turnLimit: 1 } },
    );
    const { events } = fRun(s, [script('a', [use('hammer')]), script('w', [use('tap')])]);
    expect(ofKind(events, 'switchIn')[0]?.stamina).toBe(120);
    expect((ofKind(events, 'move')[0]?.who as { uid: string } | undefined)?.uid).toBe('a');
    expect(ofKind(events, 'regen').find((e) => e.uid === 'a')?.amount).toBe(15);
  });
});
