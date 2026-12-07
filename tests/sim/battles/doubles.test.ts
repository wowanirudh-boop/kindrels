/** Doubles (combat draft §3.7): targeting, spread, retargeting, redirection, allies, controllers. */
import { describe, expect, it } from 'vitest';
import type {
  BattleAction,
  BattleAgent,
  SideView,
  SlotRef,
  TurnCommand,
} from '../../../src/contracts/battle';
import {
  hashEvents,
  IllegalCommandError,
  legalActionsFromView,
  replacementOptions,
} from '../../../src/engine/battle/core';
import { cooperativeAgent } from '../../../src/engine/battle/doubles';
import { FX_DATA, type FxMove, fk, fxId, fxRun, fxSetup, idle, scripted, slotAgent } from './helpers/effects';
import { ofKind } from './helpers/fixtures';

const uid = (w: unknown) => (w as { uid: string }).uid;
const sturdy = (u: string, o: Parameters<typeof fk>[1] = {}) =>
  fk(u, { ...o, stats: { hp: 100000, ...o.stats } });
const doubles = { format: 'doubles' as const };
const foe = (slot: 0 | 1): SlotRef => ({ side: 1, slot });
const damageTo = (events: readonly { kind: string }[], target: string) =>
  ofKind(events, 'damage').filter((e) => uid(e.target) === target);

describe('spread moves', () => {
  it('×0.75 only with more than one target', () => {
    const two = fxRun(
      fxSetup([sturdy('a', { moves: ['wave'] })], [sturdy('f1'), sturdy('f2')], {
        ...doubles,
        rules: { turnLimit: 1 },
      }),
      [scripted('a', [['wave']]), idle('b')],
    ).events;
    const one = fxRun(
      fxSetup([sturdy('a', { moves: ['wave'] })], [sturdy('f1')], { ...doubles, rules: { turnLimit: 1 } }),
      [scripted('a', [['wave']]), idle('b')],
    ).events;
    const d2 = damageTo(two, 'f1')[0]?.amount as number;
    const d1 = damageTo(one, 'f1')[0]?.amount as number;
    expect(damageTo(two, 'f2')).toHaveLength(1);
    expect(Math.abs(d2 - d1 * 0.75)).toBeLessThanOrEqual(1);
    expect(d2).toBeLessThan(d1);
  });

  it('an allOthers move also hits the ally (friendly fire)', () => {
    const s = fxSetup([sturdy('a', { moves: ['quake'] }), sturdy('ally')], [sturdy('f1'), sturdy('f2')], {
      ...doubles,
      rules: { turnLimit: 1 },
    });
    const { events, result } = fxRun(s, [scripted('a', [['quake']]), idle('b')]);
    expect(ofKind(events, 'damage').map((e) => uid(e.target))).toEqual(['ally', 'f1', 'f2']);
    // Friendly fire is not a foe pair: it feeds no expertise.
    expect(result.perKindrel.find((p) => p.uid === 'a')?.pairs.map((p) => p.foeUid)).toEqual(['f1', 'f2']);
  });

  it('applies expertise per attacker–defender pair', () => {
    const hits = (expertise: Partial<Record<'fire', number>>) => {
      const s = fxSetup(
        [sturdy('a', { moves: ['wave'], expertise })],
        [sturdy('fire', { types: ['fire'] }), sturdy('grass', { types: ['grass'] })],
        { ...doubles, rules: { turnLimit: 1 } },
      );
      const { events } = fxRun(s, [scripted('a', [['wave']]), idle('b')]);
      return [damageTo(events, 'fire')[0]?.amount, damageTo(events, 'grass')[0]?.amount] as number[];
    };
    const [fire0, grass0] = hits({});
    const [fire30, grass30] = hits({ fire: 0.3 });
    expect(Math.abs((fire30 as number) - (fire0 as number) * 1.3)).toBeLessThanOrEqual(2);
    expect(grass30).toBe(grass0);
  });
});

describe('targeting', () => {
  it('a single-target move retargets the other foe when its target has fainted', () => {
    const s = fxSetup(
      [
        sturdy('fast', { moves: ['tap'], stats: { spe: 200 } }),
        sturdy('slow', { moves: ['tap'], stats: { spe: 10 } }),
      ],
      [fk('weak', { hp: 1, stats: { spe: 50 } }), sturdy('other', { stats: { spe: 50 } })],
      { ...doubles, rules: { turnLimit: 1 } },
    );
    const { events } = fxRun(s, [scripted('a', [[['tap', foe(0)]], [['tap', foe(0)]]]), idle('b')]);
    expect(ofKind(events, 'damage').map((e) => [uid(e.who), uid(e.target)])).toEqual([
      ['fast', 'weak'],
      ['slow', 'other'],
    ]);
  });

  it('drawFire pulls single-target foe moves but not spread moves', () => {
    const s = fxSetup(
      [sturdy('a', { moves: ['tap'] }), sturdy('b', { moves: ['wave'] })],
      [sturdy('lure', { moves: ['lure'] }), sturdy('mark')],
      { ...doubles, rules: { turnLimit: 1 } },
    );
    const { events } = fxRun(s, [scripted('a', [[['tap', foe(1)]], ['wave']]), scripted('b', [['lure']])]);
    expect(ofKind(events, 'redirect')).toMatchObject([{ cause: 'drawFire' }]);
    expect(uid(ofKind(events, 'redirect')[0]?.to)).toBe('lure');
    const byA = ofKind(events, 'damage').filter((e) => uid(e.who) === 'a');
    const byB = ofKind(events, 'damage').filter((e) => uid(e.who) === 'b');
    expect(byA.map((e) => uid(e.target))).toEqual(['lure']);
    expect(byB.map((e) => uid(e.target))).toEqual(['lure', 'mark']);
  });

  it('Guard Ally: the guardian takes the next single-target hit on its ally at ×0.5', () => {
    const run = (guard: boolean) => {
      const s = fxSetup([sturdy('a', { moves: ['tap'] })], [sturdy('g', { moves: ['cover'] }), sturdy('h')], {
        ...doubles,
        rules: { turnLimit: 1 },
      });
      return fxRun(s, [scripted('a', [[['tap', foe(1)]]]), scripted('b', [[guard ? 'cover' : 'rest']])])
        .events;
    };
    const guarded = run(true);
    const open = run(false);
    expect(ofKind(guarded, 'redirect')).toMatchObject([{ cause: 'guardAlly' }]);
    const took = damageTo(guarded, 'g')[0]?.amount as number;
    const base = damageTo(open, 'h')[0]?.amount as number;
    expect(damageTo(guarded, 'h')).toEqual([]);
    expect(Math.abs(took - base / 2)).toBeLessThanOrEqual(1);
  });

  it('an ally-targeted move with no able ally fails', () => {
    const s = fxSetup([sturdy('a', { moves: ['cheer'] })], [sturdy('f')], {
      ...doubles,
      rules: { turnLimit: 1 },
    });
    expect(ofKind(fxRun(s, [scripted('a', [['cheer']]), idle('b')]).events, 'noTarget')).toHaveLength(1);
    const s2 = fxSetup([sturdy('a', { moves: ['cheer'] }), sturdy('mate')], [sturdy('f')], {
      ...doubles,
      rules: { turnLimit: 1 },
    });
    expect(ofKind(fxRun(s2, [scripted('a', [['cheer']]), idle('b')]).events, 'stages')).toMatchObject([
      { who: { uid: 'mate' }, stat: 'atk', by: 1 },
    ]);
  });

  it('randomFoe picks either able foe', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const s = fxSetup([sturdy('a', { moves: ['pick'] })], [sturdy('f1'), sturdy('f2')], {
        ...doubles,
        seed,
        rules: { turnLimit: 1 },
      });
      for (const e of ofKind(fxRun(s, [scripted('a', [['pick']]), idle('b')]).events, 'damage'))
        seen.add(uid(e.target));
    }
    expect([...seen].sort()).toEqual(['f1', 'f2']);
  });

  it('the view lists one action per legal target; commands name legal targets only', () => {
    const s = fxSetup(
      [sturdy('a', { moves: ['tap', 'hit', 'wave'] }), sturdy('b2')],
      [sturdy('f1'), sturdy('f2')],
      {
        ...doubles,
        rules: { turnLimit: 1 },
      },
    );
    let legal: BattleAction[] = [];
    const a = slotAgent('a', (view, slot) => {
      if (slot === 0) legal = legalActionsFromView(view, { slot, data: FX_DATA });
      return { kind: 'rest', slot };
    });
    fxRun(s, [a, idle('b')]);
    const targetsOf = (m: FxMove) =>
      legal
        .filter((x) => x.kind === 'move' && x.moveId === fxId(m))
        .map((x) => (x as { target?: SlotRef }).target);
    expect(targetsOf('tap')).toEqual([foe(0), foe(1)]);
    expect(targetsOf('hit')).toEqual([{ side: 0, slot: 1 }, foe(0), foe(1)]);
    expect(targetsOf('wave')).toEqual([undefined]);
    const bad = scripted('a', [[['tap', { side: 0, slot: 1 }]]]);
    expect(() => fxRun(s, [bad, idle('b')])).toThrow(IllegalCommandError);
  });

  it('a command needs one action per active slot and no shared switch target', () => {
    const s = fxSetup([sturdy('a'), sturdy('b2'), sturdy('c')], [sturdy('f1'), sturdy('f2')], {
      ...doubles,
      rules: { turnLimit: 1 },
    });
    const one: BattleAgent = { ...idle('a'), chooseTurn: () => ({ actions: [{ kind: 'rest', slot: 0 }] }) };
    expect(() => fxRun(s, [one, idle('b')])).toThrow(IllegalCommandError);
    const same: BattleAgent = {
      ...idle('a'),
      chooseTurn: () => ({
        actions: [
          { kind: 'switch', slot: 0, rosterIndex: 2 },
          { kind: 'switch', slot: 1, rosterIndex: 2 },
        ],
      }),
    };
    expect(() => fxRun(s, [same, idle('b')])).toThrow(/same Kindrel/);
  });
});

describe('controllers and replacement', () => {
  it('a cooperative side with two controllers: each chooses only for its own slot', () => {
    const asked: Record<string, number[][]> = { p1: [], p2: [] };
    const partner = (id: 'p1' | 'p2', target: SlotRef): BattleAgent => ({
      id,
      chooseTurn: (_view, req) => {
        asked[id]?.push([...req.slots]);
        return { actions: req.slots.map((slot) => ({ kind: 'move', slot, moveId: fxId('tap'), target })) };
      },
      chooseReplacements: (view, req) => {
        asked[id]?.push(req.slots.map((s) => -1 - s));
        return replacementOptions(view).slice(0, req.slots.length);
      },
    });
    const side0 = cooperativeAgent('allies', ['p1', 'p2'], [partner('p1', foe(0)), partner('p2', foe(1))]);
    const s = fxSetup(
      [sturdy('x', { stats: { spe: 10 } }), fk('y', { hp: 1, stats: { spe: 10 } }), sturdy('z')],
      [sturdy('f1', { moves: ['tap'], stats: { spe: 200 } }), sturdy('f2')],
      { ...doubles, controllers: [['p1', 'p2'], ['b']], rules: { turnLimit: 2 } },
    );
    const { events, result } = fxRun(s, [side0, scripted('b', [[['tap', { side: 0, slot: 1 }]]])]);
    expect(asked.p1).toEqual([[0], [0]]);
    // p2 chose for slot 1, lost y, replaced it (slot 1 → -2), then chose again.
    expect(asked.p2).toEqual([[1], [-2], [1]]);
    expect(result.replacementLog).toEqual([{ turn: 1, side: 0, slot: 1, rosterIndex: 2 }]);
    const hits = ofKind(events, 'damage').filter((e) => (e.who as { side: number }).side === 0);
    // Turn 1: y is knocked out before it acts. Turn 2: z (faster) then x.
    expect(hits.map((e) => [uid(e.who), uid(e.target)])).toEqual([
      ['x', 'f1'],
      ['z', 'f2'],
      ['x', 'f1'],
    ]);
  });

  it('both sides refill fainted slots at once, from views built before either chooses', () => {
    const seen: [SideView | null, SideView | null] = [null, null];
    const replacer = (id: string, side: 0 | 1): BattleAgent => ({
      ...idle(id),
      chooseTurn: (_v, req) => ({
        actions: req.slots.map((slot) =>
          slot === 0
            ? { kind: 'move', slot, moveId: fxId('tap'), target: { side: side === 0 ? 1 : 0, slot: 0 } }
            : { kind: 'rest', slot },
        ),
      }),
      chooseReplacements: (view, req) => {
        seen[side] = structuredClone(view);
        return replacementOptions(view).slice(0, req.slots.length);
      },
    });
    const both = fxSetup(
      [fk('a1', { hp: 1, moves: ['wave'] }), sturdy('a2'), sturdy('a3')],
      [fk('b1', { hp: 1, moves: ['wave'] }), sturdy('b2'), sturdy('b3')],
      { ...doubles, rules: { turnLimit: 2 } },
    );
    const strike = (id: string, side: 0 | 1): BattleAgent => ({
      ...replacer(id, side),
      chooseTurn: (_v, req) => ({
        actions: req.slots.map((slot) =>
          slot === 1 ? { kind: 'move', slot, moveId: fxId('quake') } : { kind: 'rest', slot },
        ),
      }),
    });
    both.sides[0].roster[1] = sturdy('a2', { moves: ['quake'] });
    both.sides[1].roster[1] = sturdy('b2', { moves: ['quake'] });
    const out = fxRun(both, [strike('a', 0), strike('b', 1)]);
    // Each side's quake knocks out both slot-0 leads (friendly fire and foe) on turn 1.
    expect(out.result.replacementLog.map((e) => [e.turn, e.side, e.slot, e.rosterIndex])).toEqual([
      [1, 0, 0, 2],
      [1, 1, 0, 2],
    ]);
    // Neither side saw the other's choice: the foe's slot 0 was still empty in both views.
    expect(seen[0]?.foe.active[0]).toBeNull();
    expect(seen[1]?.foe.active[0]).toBeNull();
  });
});

describe('determinism in doubles', () => {
  const team = (p: string) => [
    fk(`${p}1`, { level: 30, types: ['fire'], moves: ['tap', 'wave', 'burnIt', 'lure', 'quake'] }),
    fk(`${p}2`, { level: 32, types: ['water'], moves: ['hit', 'cover', 'sleepIt', 'daze'] }),
    fk(`${p}3`, { level: 28, types: ['ghost'], moves: ['cinch', 'pick', 'rainCall', 'tacks'] }),
    fk(`${p}4`, { level: 31, types: ['air'], moves: ['jab', 'grove', 'barrier', 'venomIt'] }),
  ];
  /** Random legal choices from the agent's own stream; never two switches to one Kindrel. */
  const randomDoubles = (id: string): BattleAgent => ({
    id,
    chooseTurn: (view, req, rng) => {
      const used = new Set<number>();
      const actions = req.slots.map((slot) => {
        const legal = legalActionsFromView(view, { slot, data: FX_DATA }).filter(
          (a) => a.kind !== 'switch' || !used.has(a.rosterIndex),
        );
        const a = rng.pick(legal);
        if (a.kind === 'switch') used.add(a.rosterIndex);
        return a;
      });
      return { actions };
    },
    chooseReplacements: (view, req) => replacementOptions(view).slice(0, req.slots.length),
  });
  const battle = (seed: number) => fxSetup(team('a'), team('b'), { ...doubles, seed });

  it('pins the golden hash of one doubles battle and replays it from the logs', () => {
    const original = fxRun(battle(7), [randomDoubles('a'), randomDoubles('b')]);
    // Track T13b added only the CP change events: without them the log is T13's.
    expect(hashEvents(original.events.filter((e) => e.kind !== 'cp'))).toBe('3223fb54');
    expect({
      hash: hashEvents(original.events),
      turns: original.result.turns,
      winner: original.result.winner,
    }).toMatchInlineSnapshot(`
      {
        "hash": "aaf14147",
        "turns": 26,
        "winner": 1,
      }
    `);
    const { commandLog } = original.result;
    const player = (id: string, side: 0 | 1): BattleAgent => {
      let t = 0;
      return {
        id,
        chooseTurn: () => (commandLog[t++] as [TurnCommand, TurnCommand])[side],
        chooseReplacements: (view, req) => replacementOptions(view).slice(0, req.slots.length),
      };
    };
    const replay = fxRun(battle(7), [player('a', 0), player('b', 1)]);
    expect(hashEvents(replay.events)).toBe(hashEvents(original.events));
  });

  it('random doubles battles with every effect finish without errors', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { result } = fxRun(battle(seed), [randomDoubles('a'), randomDoubles('b')]);
      expect(result.turns).toBeGreaterThan(0);
    }
  });
});
