/** C5 acceptance (combat draft §6 C5; track T13): Calls, combos, talents, expertise. */
import { describe, expect, it } from 'vitest';
import type { SideView } from '../../../../src/contracts/battle';
import { IllegalCommandError } from '../../../../src/engine/battle/core';
import { computeDamage, expertiseAgainst } from '../../../../src/engine/battle/core/damage';
import { ofKind } from '../helpers/fixtures';
import { cid, combo, fm, fRun, fSetup, k, planned, rest, resting, script, use, useCombo } from './helpers';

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

describe('combos (owner answer M1b)', () => {
  const pair = combo('hammer', 'pound');
  const user = (o = {}) =>
    k('u', { moves: ['hammer', 'pound', 'tap'], combos: [pair], stats: { atk: 400 }, ...o });
  const uidOf = (e: Record<string, unknown>) => (e.who as { uid: string } | undefined)?.uid;
  const turnsOf = (
    events: readonly Record<string, unknown>[],
    pred: (e: Record<string, unknown>) => boolean,
  ) => {
    const out: number[] = [];
    let turn = 0;
    for (const e of events) {
      if (e.kind === 'turnStart') turn = e.turn as number;
      if (pred(e)) out.push(turn);
    }
    return out;
  };

  it('is one action in which both moves resolve at full power', () => {
    const big = { stats: { atk: 20000 } };
    const single = fRun(fSetup([user(big)], [wall()], { seed: 5, rules: { turnLimit: 2 } }), [
      script('u', [use('hammer'), use('pound')]),
      resting('w'),
    ]);
    const both = fRun(fSetup([user(big)], [wall()], { seed: 5, rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      resting('w'),
    ]);
    const a = ofKind(single.events, 'damage').map((e) => e.amount as number);
    const b = ofKind(both.events, 'damage').map((e) => e.amount as number);
    expect(b).toHaveLength(2);
    // Damage rolls differ by at most 85..100 %; a ×0.7 combo would sit far below.
    for (const i of [0, 1]) {
      expect((b[i] as number) / (a[i] as number)).toBeGreaterThan(0.84);
      expect((b[i] as number) / (a[i] as number)).toBeLessThan(1.18);
    }
    expect(ofKind(both.events, 'charge')).toEqual([]);
    expect(both.result.perKindrel.find((p) => p.uid === 'u')?.comboUses).toEqual([
      { comboId: pair.comboId, count: 1 },
    ]);
  });

  it('costs the sum of both moves’ stamina costs', () => {
    const { events } = fRun(fSetup([user()], [wall()], { rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      resting('w'),
    ]);
    // hammer and pound are advanced moves: 25 + 25.
    expect(ofKind(events, 'stamina')[0]?.cost).toBe(50);
    const cheap = combo('tap', 'hammer');
    const r = fRun(
      fSetup([k('u', { moves: ['tap', 'hammer'], combos: [cheap] })], [wall()], { rules: { turnLimit: 1 } }),
      [script('u', [useCombo(cheap)]), resting('w')],
    );
    expect(ofKind(r.events, 'stamina')[0]?.cost).toBe(10 + 25);
  });

  it('acts at the higher priority of its moves: a quick move lets the heavy hit go first', () => {
    const quickHammer = combo('quick', 'hammer');
    const slow = k('u', { moves: ['quick', 'hammer'], combos: [quickHammer], stats: { spe: 10 } });
    const fast = () => k('f', { moves: ['tap'], stats: { hp: 1_000_000, spe: 500 } });
    const order = (a: ReturnType<typeof use>) =>
      fRun(fSetup([slow], [fast()], { rules: { turnLimit: 1 } }), [
        script('u', [a]),
        script('f', [use('tap')]),
      ])
        .events.filter((e) => e.kind === 'damage')
        .map((e) => `${uidOf(e)}`);
    // Alone, the heavy hit goes after the faster foe; in the combo, both hits land first.
    expect(order(use('hammer'))).toEqual(['f', 'u']);
    expect(order(useCombo(quickHammer))).toEqual(['u', 'u', 'f']);
  });

  it('resolves a support move before the attack, whatever the recipe order', () => {
    const boosted = combo('hammer', 'rouse');
    const { events } = fRun(
      fSetup([k('u', { moves: ['hammer', 'rouse'], combos: [boosted] })], [wall()], {
        rules: { turnLimit: 1 },
      }),
      [script('u', [useCombo(boosted)]), resting('w')],
    );
    const kinds = events.map((e) => e.kind);
    expect(kinds.indexOf('stages')).toBeGreaterThan(-1);
    expect(kinds.indexOf('stages')).toBeLessThan(kinds.indexOf('damage'));
    expect(ofKind(events, 'move').map((e) => e.moveId)).toEqual([fm('rouse'), fm('hammer')]);
  });

  it('refuses illegal pairs: two powerful attacks, or two attacks with no shared type or tag', () => {
    for (const [a, b] of [
      ['crush', 'smash'],
      ['splash', 'tap'],
    ] as const) {
      const c = combo(a, b);
      const s = fSetup([k('u', { moves: [a, b], combos: [c] })], [wall()], { rules: { turnLimit: 1 } });
      expect(() => fRun(s, [script('u', [useCombo(c)]), resting('w')])).toThrow(IllegalCommandError);
    }
    // One powerful attack with another of its type is fine.
    const ok = combo('crush', 'tap');
    const s = fSetup([k('u', { moves: ['crush', 'tap'], combos: [ok] })], [wall()], {
      rules: { turnLimit: 1 },
    });
    expect(() => fRun(s, [script('u', [useCombo(ok)]), resting('w')])).not.toThrow();
  });

  it('cannot be used two turns in a row; it shows as locked; no recovery turn follows', () => {
    const other = combo('tap', 'hammer');
    const u = () => user({ combos: [pair, other] });
    const s = fSetup([u()], [wall()], { rules: { turnLimit: 3 } });
    expect(() => fRun(s, [script('u', [useCombo(pair), useCombo(pair)]), resting('w')])).toThrow(
      IllegalCommandError,
    );
    // Another combo the next turn, or the same one a turn later, is fine.
    expect(() => fRun(s, [script('u', [useCombo(pair), useCombo(other)]), resting('w')])).not.toThrow();
    expect(() =>
      fRun(s, [script('u', [useCombo(pair), use('tap'), useCombo(pair)]), resting('w')]),
    ).not.toThrow();
    const locks: (string | undefined)[] = [];
    const { events } = fRun(s, [
      planned('u', (v, req) => {
        locks.push(v.own.active[0]?.comboLocked);
        return { actions: [req.turn === 1 ? useCombo(pair) : use('tap')] };
      }),
      planned('w', (v) => {
        locks.push(v.foe.active[0]?.comboLocked);
        return { actions: [rest()] };
      }),
    ]);
    // Own and foe views alike, turns 1..3.
    expect(locks).toEqual([undefined, undefined, pair.comboId, pair.comboId, undefined, undefined]);
    // Regeneration every turn: no recovery turn.
    expect(turnsOf(events, (e) => e.kind === 'regen' && e.uid === 'u')).toEqual([1, 2, 3]);
  });

  it('a charge move takes its extra turn, inside a combo too', () => {
    const alone = fRun(fSetup([k('u', { moves: ['heave', 'tap'] })], [wall()], { rules: { turnLimit: 2 } }), [
      // Turn 2's command is replaced by the release.
      script('u', [use('heave'), use('tap')]),
      resting('w'),
    ]);
    expect(turnsOf(alone.events, (e) => e.kind === 'charge')).toEqual([1]);
    expect(turnsOf(alone.events, (e) => e.kind === 'damage')).toEqual([2]);
    expect(ofKind(alone.events, 'move').map((e) => e.moveId)).toEqual([fm('heave')]);
    const c = combo('quick', 'heave');
    const views: (string | undefined)[] = [];
    const { events } = fRun(
      fSetup([k('u', { moves: ['quick', 'heave', 'tap'], combos: [c] })], [wall()], {
        rules: { turnLimit: 3 },
      }),
      [
        planned('u', (v, req) => {
          views.push(JSON.stringify(v.own.active[0]?.charging ?? null));
          return { actions: [req.turn === 1 ? useCombo(c) : use('tap')] };
        }),
        resting('w'),
      ],
    );
    expect(turnsOf(events, (e) => e.kind === 'charge')).toEqual([1]);
    expect(turnsOf(events, (e) => e.kind === 'combo')).toEqual([2]);
    expect(turnsOf(events, (e) => e.kind === 'damage' && uidOf(e) === 'u')).toEqual([2, 2, 3]);
    expect(views[1]).toBe(JSON.stringify({ ...useCombo(c), slot: 0 }));
    // Paid once, on release: quick (10) + heave (25).
    expect(ofKind(events, 'stamina').filter((e) => uidOf(e) === 'u')[0]?.cost).toBe(35);
  });

  it('an interrupt move or Disrupt breaks a charge; the user pays half', () => {
    const charger = () => k('u', { moves: ['heave', 'tap'], stats: { spe: 10 } });
    const hit = fRun(fSetup([charger()], [wall('f', { moves: ['jolt'] })], { rules: { turnLimit: 2 } }), [
      script('u', [use('heave')]),
      script('f', [rest(), use('jolt')]),
    ]);
    expect(ofKind(hit.events, 'chargeInterrupted')[0]?.cause).toBe('interrupt');
    expect(ofKind(hit.events, 'damage').filter((e) => uidOf(e) === 'u')).toEqual([]);
    expect(ofKind(hit.events, 'stamina').filter((e) => uidOf(e) === 'u')[0]?.cost).toBe(13);
    // Disrupt (a command Call, before moves) breaks the charge before its release: nothing resolves.
    const ds = fSetup([charger()], [wall('f')], { calls: [[], [cid('disrupt')]], rules: { turnLimit: 2 } });
    const df = planned('f', (_v, req) => ({
      actions: [rest()],
      call: req.turn === 2 ? { callId: cid('disrupt') } : undefined,
    }));
    const disrupted = fRun(ds, [script('u', [use('heave'), use('tap')]), df]);
    expect(ofKind(disrupted.events, 'chargeInterrupted')[0]?.cause).toBe('disrupt');
    expect(ofKind(disrupted.events, 'move')).toEqual([]);
    // As a reaction on the charge itself (trigger foeCharge): broken on the turn it began, so
    // the next turn is free (tap resolves).
    const rs = fSetup([charger()], [wall('f')], { calls: [[], [cid('counter')]], rules: { turnLimit: 2 } });
    const rf = planned('f', (_v, req) => ({
      actions: [rest()],
      call: req.turn === 1 ? { callId: cid('counter') } : undefined,
    }));
    const reacted = fRun(rs, [script('u', [use('heave'), use('tap')]), rf]);
    expect(ofKind(reacted.events, 'chargeInterrupted')[0]?.cause).toBe('disrupt');
    expect(ofKind(reacted.events, 'call')[0]?.reaction).toBe(true);
    expect(ofKind(reacted.events, 'move').map((e) => e.moveId)).toEqual([fm('tap')]);
    // A reaction Call that never triggers is not paid for.
    const idle = fSetup([k('u')], [wall('f')], { calls: [[], [cid('counter')]], rules: { turnLimit: 1 } });
    const r = fRun(idle, [
      resting('u'),
      planned('f', () => ({ actions: [rest()], call: { callId: cid('counter') } })),
    ]);
    expect(r.result.perSide[1].cpSpent).toBe(0);
    // Combos have no windup: an interrupt move does not stop one.
    const { events } = fRun(fSetup([user()], [wall('f', { moves: ['jolt'] })], { rules: { turnLimit: 1 } }), [
      script('u', [useCombo(pair)]),
      script('f', [use('jolt')]),
    ]);
    expect(ofKind(events, 'combo')).toHaveLength(1);
    expect(ofKind(events, 'chargeInterrupted')).toEqual([]);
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
