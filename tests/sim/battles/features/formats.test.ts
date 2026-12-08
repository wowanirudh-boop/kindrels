/** Formats and presets (REVIEW C10, P6; gate M1c; track T13): items, capture, run, objectives, bosses. */
import { describe, expect, it } from 'vitest';
import { BATTLE_KINDS, type BattleAction, type BattleRules } from '../../../../src/contracts/battle';
import { rulesPresetId } from '../../../../src/contracts/ids';
import { IllegalCommandError } from '../../../../src/engine/battle/core';
import {
  BOSS_ACTIONS_PER_TURN,
  DEFAULT_CP,
  ITEM_CAP_PER_BATTLE,
  KIND_RULES,
  presetIdFor,
  RULES_PRESETS,
  rulesFor,
  SURVIVE_TURNS,
  UnknownPresetError,
} from '../../../../src/engine/battle/features';
import { CP_RULES } from '../../../../src/engine/trainers/calls';
import { ofKind } from '../helpers/fixtures';
import { fRun, fSetup, ITEMS, k, planned, rest, resting, script, use } from './helpers';

const tonic = (target = 0): BattleAction => ({ kind: 'item', itemId: ITEMS.tonic.id, target });
const wall = (uid = 'w', o = {}) => k(uid, { stats: { hp: 1_000_000, def: 200 }, moves: ['tap'], ...o });

describe('rules presets', () => {
  it('has a preset per battle kind and per variant; rulesFor gives a copy', () => {
    for (const kind of BATTLE_KINDS) expect(RULES_PRESETS.get(presetIdFor(kind))).toBe(KIND_RULES[kind]);
    for (const id of ['championship-endurance', 'story-guard-ally', 'story-survive'])
      expect(RULES_PRESETS.has(rulesPresetId(id))).toBe(true);
    const r = rulesFor(presetIdFor('trainer'));
    r.turnLimit = 1;
    expect(rulesFor(presetIdFor('trainer')).turnLimit).not.toBe(1);
    expect(() => rulesFor(rulesPresetId('nowhere'))).toThrow(UnknownPresetError);
  });

  it('item caps per preset (GDD §17 v0.56: capped in hall and championship battles only)', () => {
    const caps = Object.fromEntries(BATTLE_KINDS.map((kind) => [kind, KIND_RULES[kind].itemPolicy]));
    expect(caps).toEqual({
      wild: { kind: 'unlimited' },
      trainer: { kind: 'unlimited' },
      hall: { kind: 'capped', perBattle: ITEM_CAP_PER_BATTLE },
      championship: { kind: 'capped', perBattle: ITEM_CAP_PER_BATTLE },
      rival: { kind: 'unlimited' },
      story: { kind: 'unlimited' },
      boss: { kind: 'unlimited' },
      facility: { kind: 'unlimited' },
    });
    // The championship's endurance stages are championship battles too.
    expect(rulesFor(rulesPresetId('championship-endurance')).itemPolicy).toEqual({
      kind: 'capped',
      perBattle: ITEM_CAP_PER_BATTLE,
    });
    for (const id of ['story-guard-ally', 'story-survive'])
      expect(rulesFor(rulesPresetId(id)).itemPolicy).toEqual({ kind: 'unlimited' });
    expect(ITEM_CAP_PER_BATTLE).toBe(2);
    expect(DEFAULT_CP).toBe(CP_RULES);
    expect(KIND_RULES.wild.canRun && KIND_RULES.wild.canCapture).toBe(true);
    expect(KIND_RULES.boss.actionsPerTurn).toBe(BOSS_ACTIONS_PER_TURN);
    expect(rulesFor(rulesPresetId('championship-endurance')).carryStamina).toBe(true);
  });
});

describe('items in battle', () => {
  const hurt = () => k('a', { hp: 20 });
  const run = (rules: Partial<BattleRules>, turns: number, wild = false) =>
    fRun(
      fSetup([hurt()], [wall()], {
        wild,
        items: [{ [ITEMS.tonic.id]: 9 }, {}],
        rules: { turnLimit: turns, ...rules },
      }),
      [script('a', Array(turns).fill(tonic())), resting('w')],
    );

  it('hall and championship presets allow ITEM_CAP_PER_BATTLE uses, then refuse', () => {
    for (const kind of ['hall', 'championship'] as const) {
      const capped = rulesFor(presetIdFor(kind));
      expect(ofKind(run(capped, 2).events, 'item')).toHaveLength(2);
      expect(() => run(capped, 3)).toThrow(/item/);
    }
    expect(() => run({ itemPolicy: { kind: 'none' } }, 1)).toThrow(IllegalCommandError);
  });

  it('a trainer battle is not capped: items are bounded only by the bag, and each takes the action', () => {
    const { events } = run(rulesFor(presetIdFor('trainer')), 5);
    expect(ofKind(events, 'item')).toHaveLength(5);
    expect(ofKind(events, 'move').filter((e) => (e.who as { uid: string }).uid === 'a')).toHaveLength(0);
  });

  it('unlimited in wild battles (bounded by the bag), and an item takes the action', () => {
    const { events } = run(rulesFor(presetIdFor('wild')), 5, true);
    expect(ofKind(events, 'item')).toHaveLength(5);
    expect(ofKind(events, 'move').filter((e) => (e.who as { uid: string }).uid === 'a')).toHaveLength(0);
    const heal = ofKind(events, 'heal')[0];
    expect(heal).toBeDefined();
  });

  it('a revive brings a fainted bench Kindrel back; healing items cannot target the fainted', () => {
    const s = fSetup([k('a'), k('b', { hp: 0 })], [wall()], {
      items: [{ [ITEMS.spark.id]: 1, [ITEMS.tonic.id]: 1 }, {}],
      rules: { turnLimit: 1, itemPolicy: { kind: 'unlimited' } },
    });
    const revive: BattleAction = { kind: 'item', itemId: ITEMS.spark.id, target: 1 };
    const { events, result } = fRun(s, [script('a', [revive]), resting('w')]);
    expect(ofKind(events, 'revive')).toHaveLength(1);
    expect(result.perKindrel.find((p) => p.uid === 'b')?.finalHp).toBeGreaterThan(0);
    expect(() => fRun(s, [script('a', [tonic(1)]), resting('w')])).toThrow(IllegalCommandError);
  });
});

describe('wild battles: capture and run', () => {
  const orb: BattleAction = { kind: 'capture', orbId: ITEMS.orb.id, target: { side: 1, slot: 0 } };

  it('an orb can capture the wild Kindrel and ends the battle', () => {
    const s = fSetup([k('a')], [k('wildling')], {
      wild: true,
      items: [{ [ITEMS.orb.id]: 5 }, {}],
      rules: rulesFor(presetIdFor('wild')),
    });
    const { result, events } = fRun(s, [script('a', Array(5).fill(orb)), resting('wildling')]);
    expect(ofKind(events, 'capture').length).toBeGreaterThan(0);
    expect(result.endReason).toBe('capture');
    expect(result.winner).toBe(0);
    expect(result.captured).toMatchObject({ level: 50, orbId: ITEMS.orb.id });
  });

  it('capture and run are refused against a trainer', () => {
    const s = fSetup([k('a')], [k('b')], {
      items: [{ [ITEMS.orb.id]: 1 }, {}],
      rules: rulesFor(presetIdFor('trainer')),
    });
    expect(() => fRun(s, [script('a', [orb]), resting('b')])).toThrow(IllegalCommandError);
    expect(() => fRun(s, [script('a', [{ kind: 'run' }]), resting('b')])).toThrow(IllegalCommandError);
  });

  it('running away eventually works (each attempt raises the odds)', () => {
    const s = fSetup([k('a')], [wall()], {
      wild: true,
      rules: { ...rulesFor(presetIdFor('wild')), turnLimit: 10 },
    });
    const { result, events } = fRun(s, [script('a', Array(10).fill({ kind: 'run' })), resting('w')]);
    expect(result.endReason).toBe('run');
    expect(result.winner).toBe('draw');
    expect(ofKind(events, 'run').at(-1)?.escaped).toBe(true);
  });
});

describe('objectives', () => {
  const guard = rulesFor(rulesPresetId('story-guard-ally'));
  const doubles = (ward: ReturnType<typeof k>, foes: ReturnType<typeof k>[]) =>
    fSetup([k('me', { moves: ['blast'], level: 80 }), ward], foes, { format: 'doubles', rules: guard });

  it('guard an ally: won by defeating the foes with the ward standing', () => {
    const s = doubles(wall('ward'), [k('f1', { level: 5 }), k('f2', { level: 5 })]);
    const me = planned('x', (v) => ({
      actions: [
        { ...use('blast'), target: { side: 1, slot: (v.foe.active[0]?.hpPct ?? 0) > 0 ? 0 : 1 } },
        rest(1),
      ],
    }));
    const { result } = fRun(s, [me, resting('y')]);
    expect(result.winner).toBe(0);
    expect(result.endReason).toBe('allFainted');
  });

  it('guard an ally: lost the moment the ward faints, even with others standing', () => {
    const s = doubles(k('ward', { hp: 1 }), [k('f1', { moves: ['tap'], level: 90 }), wall('f2')]);
    const foe = planned('y', () => ({ actions: [{ ...use('tap'), target: { side: 0, slot: 1 } }, rest(1)] }));
    const { result } = fRun(s, [resting('x'), foe]);
    expect(result.winner).toBe(1);
    expect(result.endReason).toBe('objective');
  });

  it('survive: side 0 wins after SURVIVE_TURNS turns with a Kindrel standing', () => {
    const s = fSetup([wall('me')], [wall('f')], { rules: rulesFor(rulesPresetId('story-survive')) });
    const { result } = fRun(s, [resting('me'), script('f', Array(10).fill(use('tap')))]);
    expect(result).toMatchObject({ winner: 0, endReason: 'objective', turns: SURVIVE_TURNS });
  });
});

describe('boss sides', () => {
  it('actionsPerTurn 2: the boss acts twice a turn', () => {
    const s = fSetup([wall('me')], [k('boss', { moves: ['tap', 'hammer'] })], {
      kind: 'boss',
      rules: { ...rulesFor(presetIdFor('boss')), turnLimit: 3 },
    });
    const boss = planned('b', (_v, req) => {
      expect(req.slots).toEqual([0, 0]);
      return { actions: [use('tap'), use('hammer')] };
    });
    const { events } = fRun(s, [resting('me'), boss]);
    const perTurn = new Map<number, number>();
    let turn = 0;
    for (const e of events) {
      if (e.kind === 'turnStart') turn = e.turn as number;
      if (e.kind === 'move' && (e.who as { uid: string }).uid === 'boss')
        perTurn.set(turn, (perTurn.get(turn) ?? 0) + 1);
    }
    expect([...perTurn.values()]).toEqual([2, 2, 2]);
  });

  it('the boss may not switch twice or combine a switch with more actions out of order', () => {
    const s = fSetup([wall('me')], [k('boss'), k('minion')], {
      kind: 'boss',
      rules: rulesFor(presetIdFor('boss')),
    });
    const twoSwitches = script('b', [
      {
        actions: [
          { kind: 'switch', slot: 0, rosterIndex: 1 },
          { kind: 'switch', slot: 0, rosterIndex: 1 },
        ],
      },
    ]);
    expect(() => fRun(s, [resting('me'), twoSwitches])).toThrow(IllegalCommandError);
  });
});
