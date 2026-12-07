/**
 * Track T13b goal 5: the contract and view fields T13 and T8 proposed — the guarding-ally
 * volatile, turns and hazard layers, per-side actions per turn, the survive objective's side,
 * slots on item actions, rules, items, costs and recovery in the view, CP events, `koUids`.
 */
import { describe, expect, it } from 'vitest';
import type { SideView } from '../../../../src/contracts/battle';
import { itemId } from '../../../../src/contracts/ids';
import { buildSideView } from '../../../../src/engine/battle/core/view';
import { determinize } from '../../../../src/engine/battle/view';
import { createRng } from '../../../../src/engine/rng';
import { ofKind } from '../helpers/fixtures';
import { fm, fSetup, k, planned, rest, resting, script, use, useCombo } from './helpers';
import { cls, pc, T_DATA, tRun, watcher, withClass } from './t13b';

const wall = (uid = 'w') => k(uid, { stats: { hp: 100_000 } });

describe('view fields', () => {
  it('guardingAlly is a volatile in the view', () => {
    const views: SideView[] = [];
    tRun(fSetup([k('a'), k('b')], [wall('x'), wall('y')], { format: 'doubles', rules: { turnLimit: 1 } }), [
      watcher('a', views),
      resting('x'),
    ]);
    const v = views[0] as SideView;
    const active = v.own.active[1];
    if (!active) throw new Error('no ally');
    active.volatiles = ['guardingAlly'];
    const { state } = determinize(v, createRng(1), T_DATA);
    const again = buildSideView(state, 0, T_DATA, { kind: v.kind, format: v.format });
    expect(again.own.active[1]?.volatiles).toEqual(['guardingAlly']);
    expect(again.own.active[0]?.volatiles).toEqual([]);
  });

  it('timed side conditions and hazard layers have their own fields', () => {
    const views: SideView[] = [];
    const s = fSetup([k('a', { moves: ['barrier', 'tacks'] })], [wall()], { rules: { turnLimit: 3 } });
    tRun(s, [
      planned('a', (view, req) => {
        views.push(view);
        return { actions: [req.turn === 1 ? use('barrier') : req.turn === 2 ? use('tacks') : rest()] };
      }),
      resting('w'),
    ]);
    const f = (views[2] as SideView).field;
    expect(f.sideConditionTurns).toEqual([{ barrier: 3 }, {}]);
    expect(f.hazardLayers).toEqual([{}, { caltrops: 1 }]);
    expect(f.sideConditions).toEqual([{ barrier: 3 }, { caltrops: 1 }]);
  });

  it('rules, items left, Call and combo costs, actions per turn, class and the repeat lock', () => {
    const c = pc('tap', 'hammer');
    const salve = itemId('mending-salve');
    let s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c] })], [wall()], {
      calls: [['analyse' as never, 'rally' as never], []],
      items: [{ [salve]: 2 }, {}],
      rules: { itemPolicy: { kind: 'capped', perBattle: 2 }, turnLimit: 3 },
    });
    s = withClass(s, 0, cls('combat-specialist'));
    s.sides[1].actionsPerTurn = 2;
    const views: SideView[] = [];
    tRun(s, [
      planned('a', (view, req) => {
        views.push(view);
        return {
          actions: [
            req.turn === 1
              ? useCombo(c)
              : req.turn === 2
                ? { kind: 'item', itemId: salve, target: 0 }
                : rest(),
          ],
        };
      }),
      resting('w'),
    ]);
    const [v1, v2, v3] = views as [SideView, SideView, SideView];
    expect(v1.rules).toEqual(s.rules);
    expect(v1.rules).not.toBe(s.rules);
    expect(v1.own.callCosts).toEqual([
      { callId: 'analyse', cp: 1 },
      { callId: 'rally', cp: 2 },
    ]);
    // The sum of both moves (10 + 25), then the Combat Specialist's ×0.8.
    expect(v1.own.active[0]?.comboCosts).toEqual([{ comboId: c.comboId, cost: 28 }]);
    expect(v1.own.trainerClass?.classId).toBe('combat-specialist');
    expect([v1.own.actionsPerTurn, v1.foe.actionsPerTurn]).toEqual([1, 2]);
    expect([v1.own.itemsLeft, v1.own.itemUsesLeft]).toEqual([{ [salve]: 2 }, 2]);
    expect(v1.own.active[0]?.comboLocked).toBeUndefined();
    expect(v2.own.active[0]?.comboLocked).toBe(c.comboId);
    expect(v3.own.active[0]?.comboLocked).toBeUndefined();
    expect([v3.own.itemsLeft, v3.own.itemUsesLeft]).toEqual([{ [salve]: 1 }, 1]);
  });
});

describe('setup and action fields', () => {
  it('a side’s own actionsPerTurn asks it for more actions; the boss rule stays the default', () => {
    const slots = (own: number | undefined, rule: number) => {
      const s = fSetup([k('a')], [wall()], { rules: { actionsPerTurn: rule, turnLimit: 1 } });
      if (own !== undefined) s.sides[0].actionsPerTurn = own;
      const asked: number[][] = [];
      tRun(s, [
        planned('a', (_v, req) => {
          asked.push(req.slots);
          return { actions: req.slots.map((slot) => ({ kind: 'rest' as const, slot })) };
        }),
        planned('w', (_v, req) => {
          asked.push(req.slots);
          return { actions: req.slots.map((slot) => ({ kind: 'rest' as const, slot })) };
        }),
      ]);
      return asked;
    };
    expect(slots(undefined, 2)).toEqual([[0], [0, 0]]);
    expect(slots(2, 1)).toEqual([[0, 0], [0]]);
  });

  it('a survive objective can name side 1', () => {
    const s = fSetup([k('a')], [wall()], { rules: { objective: { kind: 'survive', turns: 2, side: 1 } } });
    const { result } = tRun(s, [resting('a'), resting('w')]);
    expect([result.winner, result.endReason, result.turns]).toEqual([1, 'objective', 2]);
  });

  it('an item action may name the slot whose action it uses', () => {
    const salve = itemId('mending-salve');
    const s = fSetup([k('a'), k('b', { hp: 10 })], [wall('x'), wall('y')], {
      format: 'doubles',
      items: [{ [salve]: 1 }, {}],
      rules: { itemPolicy: { kind: 'unlimited' }, turnLimit: 1 },
    });
    const { events } = tRun(s, [
      script('a', [
        {
          actions: [
            { kind: 'item', itemId: salve, target: { side: 0, slot: 1 }, slot: 1 },
            { kind: 'move', slot: 0, moveId: fm('tap'), target: { side: 1, slot: 0 } },
          ],
        },
      ]),
      script('x', [{ actions: [rest(0), rest(1)] }]),
    ]);
    expect(ofKind(events, 'item')).toHaveLength(1);
    expect(ofKind(events, 'move').map((e) => (e.who as { uid: string }).uid)).toEqual(['a']);
  });
});

describe('report and events', () => {
  it('CP changes are events: regeneration, a faint on the side, a Call', () => {
    const s = fSetup([k('a', { moves: ['hammer'], level: 90 })], [k('x', { level: 5 }), wall('y')], {
      calls: [['analyse' as never], []],
    });
    const { events } = tRun(s, [
      script('a', [
        { actions: [use('hammer')], call: { callId: 'analyse' as never, target: { side: 1, slot: 0 } } },
        rest(),
      ]),
      resting('x'),
    ]);
    const cp = ofKind(events, 'cp');
    expect(cp.slice(0, 2)).toEqual([
      { kind: 'cp', side: 0, delta: -1, cp: 1, cause: 'call' },
      { kind: 'cp', side: 1, delta: 1, cp: 3, cause: 'faint' },
    ]);
    expect(cp.filter((e) => e.cause === 'regen').slice(0, 2)).toEqual([
      { kind: 'cp', side: 0, delta: 1, cp: 2, cause: 'regen' },
      { kind: 'cp', side: 1, delta: 1, cp: 4, cause: 'regen' },
    ]);
  });

  it('koUids lists the foes each Kindrel knocked out', () => {
    const s = fSetup(
      [k('a', { moves: ['hammer'], level: 90 })],
      [k('x', { level: 5 }), k('y', { level: 5 })],
    );
    const { result } = tRun(s, [script('a', [use('hammer'), use('hammer'), use('hammer')]), resting('x')]);
    const a = result.perKindrel.find((r) => r.uid === 'a');
    expect(a?.koUids).toEqual(['x', 'y']);
    expect(a?.kos).toBe(2);
    expect(result.perKindrel.find((r) => r.uid === 'x')?.koUids).toEqual([]);
  });
});
