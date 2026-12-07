/**
 * Track T13b goal 3, re-tuned by T13c for full-power combos: combo effects, tier-3
 * conditional and reactive combos (cheaper, not stronger), and cooperative combos through
 * Coordinate.
 */
import { describe, expect, it } from 'vitest';
import type { TurnCommand } from '../../../../src/contracts/battle';
import type { ComboDef } from '../../../../src/contracts/move';
import {
  CONDITIONAL_COMBO_COST_MUL,
  COOP_COMBO_POWER_MUL,
  REACTIVE_COMBO_COST_MUL,
} from '../../../../src/engine/battle/features';
import { ofKind } from '../helpers/fixtures';
import { fm, fSetup, k, rest, resting, script, use, useCombo } from './helpers';
import { byUid, pc, RECIPE, T_DATA, total, tRun } from './t13b';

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
      cost: total(events, 'stamina', 'cost', byUid('a')),
    };
  };

  it('cost less when their condition holds, and hit the same', () => {
    const low = run(20);
    const full = run(1000);
    expect(low.met).toBe(true);
    expect(full.met).toBe(false);
    // tap (10) + hammer (25), discounted when the condition holds.
    expect(full.cost).toBe(35);
    expect(low.cost).toBe(Math.round(35 * CONDITIONAL_COMBO_COST_MUL));
    expect(low.dmg / full.dmg).toBeGreaterThan(0.85);
    expect(low.dmg / full.dmg).toBeLessThan(1.18);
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
    expect(ofKind(events, 'charge')).toEqual([]);
    expect(total(events, 'stamina', 'cost', byUid('a'))).toBe(Math.round(35 * REACTIVE_COMBO_COST_MUL));
  });

  it('when the trigger never comes, act at the end of the turn at full price (owner decision P7)', () => {
    const c = reactive('hit');
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c], stats: { spe: 500 } })], [wall()]);
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    const combos = ofKind(events, 'combo');
    expect(combos).toEqual([expect.objectContaining({ who: expect.objectContaining({ uid: 'a' }) })]);
    expect(combos[0]?.trigger).toBeUndefined();
    // After every queued action (the slower foe's Rest), with both components on the foe.
    const kinds = events.map((e) => e.kind);
    expect(kinds.indexOf('combo')).toBeGreaterThan(kinds.indexOf('rest'));
    expect(ofKind(events, 'damage').filter((e) => (e.who as { uid: string }).uid === 'a')).toHaveLength(2);
    // The reactive discount pays only for reacting: tap (10) + hammer (25) in full.
    expect(total(events, 'stamina', 'cost', byUid('a'))).toBe(35);
  });

  it('the refunded action needs the stamina, and an able Kindrel still in', () => {
    const c = reactive('hit');
    const s = fSetup([k('a', { moves: ['tap', 'hammer'], combos: [c], stamina: 30 })], [wall()], {
      rules: { turnLimit: 1, carryStamina: true },
    });
    const { events } = tRun(s, [script('a', [useCombo(c)]), resting('w')]);
    // 30 stamina: the discounted 28 would be legal, the full 35 is not.
    expect(ofKind(events, 'combo')).toEqual([]);
    expect(ofKind(events, 'comboStopped')).toEqual([expect.objectContaining({ comboId: c.comboId })]);
    expect(total(events, 'stamina', 'cost', byUid('a'))).toBe(0);
  });

  it('answer a foe that begins charging, before its charge resolves', () => {
    const mine = reactive('foeCharge');
    const s = fSetup(
      [k('a', { moves: ['tap', 'hammer'], combos: [mine], stats: { spe: 10 } })],
      [k('x', { moves: ['heave'], stats: { hp: 100_000, spe: 500 } })],
      { rules: { turnLimit: 2 } },
    );
    const { events } = tRun(s, [script('a', [useCombo(mine)]), script('x', [use('heave')])]);
    const kinds = events.map((e) => `${e.kind}:${(e.who as { uid?: string } | undefined)?.uid ?? ''}`);
    expect(kinds.indexOf('charge:x')).toBeLessThan(kinds.indexOf('combo:a'));
    expect(kinds.indexOf('combo:a')).toBeLessThan(kinds.indexOf('move:x'));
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
    // b hits x: x answers and hits b, which would set off a's allyHit, but a reaction does not;
    // a's combo, never set off, then acts at the end of the turn (owner decision P7).
    expect(run('tap')).toEqual(['x:hit', 'a:undefined']);
    // y hits b: a answers its ally's attacker; x, never hit, acts at the end of the turn (P7).
    expect(run('shell')).toEqual(['a:allyHit', 'x:undefined']);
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

  it('two allies’ moves that form a known combo resolve it: the second hits ×COOP_COMBO_POWER_MUL and the recipe applies', () => {
    const coop = run('hammer');
    const fallback = run('pound');
    expect(coop.coop).toEqual([
      expect.objectContaining({ comboId: RECIPE.id, first: expect.objectContaining({ uid: 'a' }) }),
    ]);
    expect(coop.burned).toBe(true);
    expect(fallback.coop).toEqual([]);
    expect(fallback.burned).toBe(false);
    // ×COOP_COMBO_POWER_MUL instead of the +15% fallback.
    const want = COOP_COMBO_POWER_MUL / 1.15;
    expect(coop.second / fallback.second).toBeGreaterThan(want - 0.05);
    expect(coop.second / fallback.second).toBeLessThan(want + 0.05);
  });
});

describe('cooperative combos made reachable (owner decision, GDD v0.59)', () => {
  const STATUS_RECIPE: ComboDef = {
    id: 'rouse-hammer' as never,
    name: 'Rouse Hammer',
    components: [fm('rouse'), fm('hammer')],
    resolution: 'sequential',
  };
  const data = { ...T_DATA, combos: new Map([...T_DATA.combos, [STATUS_RECIPE.id, STATUS_RECIPE]]) };
  const at = { side: 1 as const, slot: 0 as const };
  const coordinate = { callId: 'coordinate' as never };
  const setup = (fastMoves: string[], slowMoves: string[], cp = 2) =>
    fSetup(
      [
        k('a', { moves: fastMoves as never, stats: { spe: 500 } }),
        k('b', { moves: slowMoves as never, stats: { spe: 10 } }),
      ],
      [wall('x'), wall('y')],
      {
        format: 'doubles',
        calls: [['coordinate' as never], []],
        rules: {
          turnLimit: 1,
          cp: { start: cp, max: 5, regenEveryTurns: 2, onFaint: 1, maxCallsPerTurn: 1 },
        },
      },
    );
  const foeRests = script('x', [{ actions: [rest(0), rest(1)] }]);

  it('Coordinate costs 2 CP', () => {
    expect(T_DATA.calls.get('coordinate' as never)?.cpCost).toBe(2);
    const s = setup(['hammer'], ['tap'], 2);
    const cmd: TurnCommand = {
      actions: [
        { kind: 'move', slot: 0, moveId: fm('hammer'), target: at },
        { kind: 'move', slot: 1, moveId: fm('tap'), target: at },
      ],
      call: coordinate,
    };
    expect(() => tRun(s, [script('a', [cmd]), foeRests], data)).not.toThrow();
  });

  it('a recipe matches in either order: the second component may resolve first', () => {
    // The faster ally uses the recipe's second move (hammer), the slower its first (tap).
    const s = setup(['hammer'], ['tap']);
    const cmd: TurnCommand = {
      actions: [
        { kind: 'move', slot: 0, moveId: fm('hammer'), target: at },
        { kind: 'move', slot: 1, moveId: fm('tap'), target: at },
      ],
      call: coordinate,
    };
    const { events } = tRun(s, [script('a', [cmd]), foeRests], data);
    expect(ofKind(events, 'coopCombo')).toEqual([
      expect.objectContaining({ comboId: RECIPE.id, first: expect.objectContaining({ uid: 'a' }) }),
    ]);
    expect(ofKind(events, 'status').some((e) => e.status === 'burn')).toBe(true);
  });

  const supportCmd = (second: 'hammer' | 'pound', call = true): TurnCommand => ({
    actions: [
      { kind: 'move', slot: 0, moveId: fm('rouse'), target: { side: 0, slot: 1 } },
      { kind: 'move', slot: 1, moveId: fm(second), target: at },
    ],
    ...(call ? { call: coordinate } : {}),
  });

  it('a status-first recipe counts when its self-target support move is aimed at the ally', () => {
    const s = setup(['rouse'], ['hammer']);
    const { events } = tRun(s, [script('a', [supportCmd('hammer')]), foeRests], data);
    // The Attack raise lands on the ally, not the user, and the ally's hit completes the recipe.
    expect(ofKind(events, 'stages')).toEqual([
      expect.objectContaining({ who: expect.objectContaining({ uid: 'b' }), stat: 'atk', by: 2 }),
    ]);
    expect(ofKind(events, 'coopCombo')).toEqual([expect.objectContaining({ comboId: STATUS_RECIPE.id })]);
  });

  it('the support stays on its user when used plainly, and still completes the recipe', () => {
    const s = setup(['rouse'], ['hammer']);
    const cmd: TurnCommand = {
      actions: [
        { kind: 'move', slot: 0, moveId: fm('rouse') },
        { kind: 'move', slot: 1, moveId: fm('hammer'), target: at },
      ],
      call: coordinate,
    };
    const { events } = tRun(s, [script('a', [cmd]), foeRests], data);
    expect(ofKind(events, 'stages')).toEqual([
      expect.objectContaining({ who: expect.objectContaining({ uid: 'a' }) }),
    ]);
    expect(ofKind(events, 'coopCombo')).toHaveLength(1);
  });

  it('aiming a self move at the ally needs Coordinate and a recipe with the ally’s move', () => {
    expect(() =>
      tRun(setup(['rouse'], ['hammer']), [script('a', [supportCmd('hammer', false)]), foeRests], data),
    ).toThrow(/illegal action/);
    expect(() =>
      tRun(setup(['rouse'], ['pound']), [script('a', [supportCmd('pound')]), foeRests], data),
    ).toThrow(/illegal action/);
  });
});
