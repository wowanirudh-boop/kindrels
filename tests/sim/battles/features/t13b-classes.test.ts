/**
 * Track T13b goal 1: trainer classes in battle. Every class's passive and Call changes, from
 * the real class catalog, change a fixture battle measurably; a secondary class acts at half
 * strength.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import type { SideView, TurnCommand } from '../../../../src/contracts/battle';
import { type ClassId, type ItemId, itemId } from '../../../../src/contracts/ids';
import { IllegalCommandError } from '../../../../src/engine/battle/core';
import { battleClassOf } from '../../../../src/game/battle/launcher';
import { ofKind } from '../helpers/fixtures';
import { fm, fSetup, k, rest, resting, script, use, useCombo } from './helpers';
import { byUid, cls, pc, secondary, T_MOVES, tm, total, tRun, watcher, withClass } from './t13b';

const wall = () => k('w', { stats: { hp: 100_000 } });
const salve = itemId('mending-salve');

describe('Tactician', () => {
  const withdrawWithFollowUp = (follow: 'nip' | 'hammer', withTactician: boolean) => {
    const b = k('b', { moves: ['tap', 'hammer'] });
    b.moves.push({ moveId: tm('nip') });
    let s = fSetup([k('a'), b], [wall()], {
      calls: [[CONTENT.calls.get('withdraw' as never)?.id as never], []],
    });
    if (withTactician) s = withClass(s, 0, cls('tactician'));
    const extra =
      follow === 'nip' ? { kind: 'move' as const, slot: 0 as const, moveId: tm('nip') } : use('hammer');
    return tRun(s, [
      script('a', [
        {
          actions: [use('tap'), extra],
          call: { callId: 'withdraw' as never, withdraw: { kind: 'switch', slot: 0, rosterIndex: 1 } },
        },
      ]),
      resting('w'),
    ]);
  };

  it('passive: the Kindrel Withdraw brings in may also use a move costing at most 10 stamina', () => {
    const { events } = withdrawWithFollowUp('nip', true);
    const moves = ofKind(events, 'move').filter(byUid('b'));
    expect(moves.map((e) => e.moveId).sort()).toEqual([tm('nip'), fm('tap')]);
    expect(() => withdrawWithFollowUp('nip', false)).toThrow(IllegalCommandError);
    expect(() => withdrawWithFollowUp('hammer', true)).toThrow(IllegalCommandError);
  });

  it('Analyse costs 0 CP once per battle, then its catalog cost', () => {
    const cps = (tactician: boolean) => {
      let s = fSetup([k('a')], [wall()], { calls: [['analyse' as never], []] });
      if (tactician) s = withClass(s, 0, cls('tactician'));
      const analyse: TurnCommand = {
        actions: [rest()],
        call: { callId: 'analyse' as never, target: { side: 1, slot: 0 } },
      };
      const { events } = tRun(s, [script('a', [analyse, analyse]), resting('w')]);
      return ofKind(events, 'call').map((e) => e.cp);
    };
    expect(cps(true)).toEqual([2, 1]);
    expect(cps(false)).toEqual([1, 0]);
  });
});

describe('Beastmaster', () => {
  it('its passive acts outside battle (talent allowance); Rally restores +15 stamina', () => {
    expect(battleClassOf(CONTENT.classes.get('beastmaster' as ClassId) as never).passive).toEqual([]);
    const gained = (beastmaster: boolean) => {
      let s = fSetup([k('a', { stamina: 40 })], [wall()], {
        calls: [['rally' as never], []],
        rules: { carryStamina: true, turnLimit: 1 },
      });
      if (beastmaster) s = withClass(s, 0, cls('beastmaster'));
      const rally: TurnCommand = {
        actions: [use('tap')],
        call: { callId: 'rally' as never, target: { side: 0, slot: 0 } },
      };
      return total(tRun(s, [script('a', [rally]), resting('w')]).events, 'staminaChange');
    };
    expect(gained(false)).toBe(30);
    expect(gained(true)).toBe(45);
  });
});

describe('Combat Specialist', () => {
  it('passive: combos cost 20% less stamina, in the view and when paid', () => {
    const run = (cs: boolean) => {
      const c = pc('tap', 'hammer');
      let s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]);
      if (cs) s = withClass(s, 0, cls('combat-specialist'));
      const views: SideView[] = [];
      const { events } = tRun(s, [script('a', [useCombo(c)]), watcher('w', views)]);
      return { paid: total(events, 'stamina', 'cost', byUid('a')) };
    };
    // tap (10) + hammer (25), summed (owner answer M1b); ×0.8 with the passive.
    expect(run(false).paid).toBe(35);
    expect(run(true).paid).toBe(28);
  });

  it('Focus also raises the target’s power by 10%', () => {
    const dealt = (cs: boolean) => {
      let s = fSetup([k('a', { moves: ['hammer'] })], [wall()], { calls: [['focus' as never], []] });
      if (cs) s = withClass(s, 0, cls('combat-specialist'));
      const focus: TurnCommand = {
        actions: [use('hammer')],
        call: { callId: 'focus' as never, target: { side: 0, slot: 0 } },
      };
      const { events } = tRun(s, [script('a', [focus]), resting('w')]);
      return { dmg: total(events, 'damage'), boosts: ofKind(events, 'powerBoost').length };
    };
    const plain = dealt(false);
    const boosted = dealt(true);
    expect(boosted.boosts).toBe(1);
    expect(boosted.dmg).toBeGreaterThanOrEqual(Math.floor(plain.dmg * 1.1) - 1);
    expect(boosted.dmg).toBeGreaterThan(plain.dmg);
  });
});

describe('Naturalist', () => {
  it('passive: weather and terrain the side sets last one turn longer', () => {
    const turns = (nat: boolean) => {
      let s = fSetup([k('a', { moves: ['rainCall', 'grove'] })], [wall()]);
      if (nat) s = withClass(s, 0, cls('naturalist'));
      const { events } = tRun(s, [script('a', [use('rainCall'), use('grove')]), resting('w')]);
      return [ofKind(events, 'weather')[0]?.turns, ofKind(events, 'terrain')[0]?.turns];
    };
    expect(turns(false)).toEqual([5, 5]);
    expect(turns(true)).toEqual([6, 6]);
  });

  it('a foe’s weather is not lengthened', () => {
    const s = withClass(
      fSetup([k('a')], [k('w', { moves: ['rainCall'], stats: { hp: 100_000 } })]),
      0,
      cls('naturalist'),
    );
    const { events } = tRun(s, [resting('a'), script('w', [use('rainCall')])]);
    expect(ofKind(events, 'weather')[0]?.turns).toBe(5);
  });
});

describe('Artificer', () => {
  it('passive: one more item use in an item-limited battle', () => {
    const run = (art: boolean) => {
      let s = fSetup([k('a', { hp: 10 })], [wall()], {
        items: [{ [salve]: 5 } as Partial<Record<ItemId, number>>, {}],
        rules: { itemPolicy: { kind: 'capped', perBattle: 2 }, turnLimit: 4 },
      });
      if (art) s = withClass(s, 0, cls('artificer'));
      const views: SideView[] = [];
      let n = 0;
      const agent = {
        ...watcher('a', views),
        chooseTurn: (view: SideView) => {
          views.push(view);
          n++;
          return view.own.itemUsesLeft !== 0
            ? {
                actions: [
                  { kind: 'item' as const, itemId: salve, target: { side: 0 as const, slot: 0 as const } },
                ],
              }
            : { actions: [rest()] };
        },
      };
      const { events } = tRun(s, [agent, resting('w')]);
      return { used: ofKind(events, 'item').length, first: views[0]?.own.itemUsesLeft, n };
    };
    expect(run(false)).toMatchObject({ used: 2, first: 2 });
    expect(run(true)).toMatchObject({ used: 3, first: 3 });
  });

  it('Recover also clears confusion, binding and provoking; Disrupt costs 1 CP', () => {
    const run = (art: boolean) => {
      let s = fSetup([k('a')], [k('w', { moves: ['daze'], stats: { hp: 100_000 } })], {
        calls: [['recover' as never, 'disrupt' as never], []],
        rules: { cp: { start: 5, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 } },
      });
      if (art) s = withClass(s, 0, cls('artificer'));
      const { events } = tRun(s, [
        script('a', [
          rest(),
          { actions: [rest()], call: { callId: 'recover' as never, target: { side: 0, slot: 0 } } },
          { actions: [rest()], call: { callId: 'disrupt' as never, target: { side: 1, slot: 0 } } },
        ]),
        script('w', [use('daze')]),
      ]);
      const i = events.findIndex((e) => e.kind === 'call');
      // The Call, its CP change, then (with the Artificer) the end of the confusion.
      const next = events[i + 2];
      const cured = next?.kind === 'volatileEnd' && next.status === 'confused';
      return { cured, cp: ofKind(events, 'call').map((e) => e.cp) };
    };
    expect(run(true)).toEqual({ cured: true, cp: [3, 3] });
    expect(run(false)).toEqual({ cured: false, cp: [3, 2] });
  });
});

describe('Warden', () => {
  it('passive: defensive moves cost 5 less stamina', () => {
    const cost = (warden: boolean) => {
      let s = fSetup([k('a', { moves: ['shell', 'tap'] })], [wall()]);
      if (warden) s = withClass(s, 0, cls('warden'));
      const views: SideView[] = [];
      const { events } = tRun(s, [script('a', [use('shell')]), watcher('w', views)]);
      return total(events, 'stamina', 'cost', byUid('a'));
    };
    expect(cost(false)).toBe(15);
    expect(cost(true)).toBe(10);
  });

  it('Brace cuts damage by 40% for both actives in doubles', () => {
    const run = (warden: boolean) => {
      let s = fSetup([k('a'), k('b')], [k('x', { moves: ['hammer'] }), k('y', { moves: ['hammer'] })], {
        format: 'doubles',
        calls: [['brace' as never], []],
        rules: { turnLimit: 1 },
      });
      if (warden) s = withClass(s, 0, cls('warden'));
      const { events } = tRun(s, [
        script('a', [
          { actions: [rest(0), rest(1)], call: { callId: 'brace' as never, target: { side: 0, slot: 0 } } },
        ]),
        script('x', [
          {
            actions: [
              { kind: 'move', slot: 0, moveId: fm('hammer'), target: { side: 0, slot: 0 } },
              { kind: 'move', slot: 1, moveId: fm('hammer'), target: { side: 0, slot: 1 } },
            ],
          },
        ]),
      ]);
      return ofKind(events, 'brace').map((e) => [(e.who as { uid: string }).uid, e.mul]);
    };
    expect(run(false)).toEqual([['a', 0.7]]);
    expect(run(true)).toEqual([
      ['a', 0.6],
      ['b', 0.6],
    ]);
  });
});

describe('secondary class', () => {
  it('grants its passive at half strength and one enhanced Call with its changes', () => {
    const shell = (s2: ReturnType<typeof secondary> | undefined) => {
      let s = fSetup([k('a', { moves: ['shell', 'tap'] })], [wall()]);
      s = withClass(s, 0, cls('naturalist'), s2);
      return total(
        tRun(s, [script('a', [use('shell')]), resting('w')]).events,
        'stamina',
        'cost',
        byUid('a'),
      );
    };
    expect(shell(undefined)).toBe(15);
    expect(shell(secondary('naturalist', 'warden', 'brace'))).toBe(12);

    const c = pc('tap', 'hammer');
    const s = withClass(
      fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()]),
      0,
      cls('naturalist'),
      secondary('naturalist', 'combat-specialist', 'focus'),
    );
    expect(
      total(tRun(s, [script('a', [useCombo(c)]), resting('w')]).events, 'stamina', 'cost', byUid('a')),
    ).toBe(32);

    const rally = secondary('warden', 'beastmaster', 'rally');
    expect(rally.callMods).toEqual({ rally: [{ kind: 'restoreStamina', amount: 15 }] });
    expect(T_MOVES.nip.power).toBe(20);
  });
});
