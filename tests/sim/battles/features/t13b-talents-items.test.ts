/**
 * Track T13b goals 2 and 4: held items reach the battle through `toBattleKindrel` and change
 * it; the talent kinds T14 asked for (Speed, end-of-turn healing, damage cut, contact damage,
 * weather and terrain boosts).
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../../content/index';
import type { BattleSetup } from '../../../../src/contracts/battle';
import { itemId } from '../../../../src/contracts/ids';
import type { EffectSpec } from '../../../../src/contracts/move';
import { DEFAULT_EFFECTS } from '../../../../src/engine/battle/effects';
import { heldItemTalentId, toBattleKindrel } from '../../../../src/engine/progression/kindrel';
import { fxKindrel, itemsDb, SCHOLAR } from '../../items/fixture';
import { ofKind } from '../helpers/fixtures';
import { fm, fSetup, k, resting, script, use } from './helpers';
import { byUid, T_MOVES, total, tRun } from './t13b';

const wall = (uid = 'w', talents: EffectSpec[][] = []) => k(uid, { stats: { hp: 100_000 }, talents });

describe('held items', () => {
  it('toBattleKindrel adds the held item as an always-on talent', () => {
    const db = itemsDb();
    const plain = fxKindrel(db, SCHOLAR, 30);
    const held = { ...plain, heldItem: itemId('bark-vest') };
    expect(toBattleKindrel(plain, db).talents.map((t) => t.id)).not.toContain(
      heldItemTalentId(itemId('bark-vest')),
    );
    const talents = toBattleKindrel(held, db).talents;
    expect(talents.at(-1)).toEqual({
      id: heldItemTalentId(itemId('bark-vest')),
      effects: [{ kind: 'statBoost', stat: 'def', mul: 1.1 }],
    });
    // A bag item that is not held gear adds nothing.
    expect(toBattleKindrel({ ...plain, heldItem: itemId('mending-salve') }, db).talents).toEqual(
      toBattleKindrel(plain, db).talents,
    );
  });

  it('a held item changes damage in battle (Bark Vest: −10% physical damage taken; a charm: +10%)', () => {
    const db = itemsDb();
    const vest = toBattleKindrel(
      { ...fxKindrel(db, SCHOLAR, 30), heldItem: itemId('bark-vest') },
      db,
    ).talents;
    const charm = toBattleKindrel(
      { ...fxKindrel(db, SCHOLAR, 30), heldItem: itemId('normal-charm') },
      db,
    ).talents;
    const taken = (defTalents: typeof vest, atkTalents: typeof vest) => {
      const a = { ...k('a', { moves: ['hammer'] }), talents: atkTalents };
      const w = { ...wall(), talents: defTalents };
      return total(
        tRun(fSetup([a], [w], { rules: { turnLimit: 1 } }), [script('a', [use('hammer')]), resting('w')])
          .events,
        'damage',
      );
    };
    const base = taken([], []);
    expect(taken(vest, [])).toBeLessThan(base);
    expect(taken([], charm)).toBeGreaterThan(base);
  });

  it('bag items resolve from BattleData.items without the features option', () => {
    const salve = itemId('mending-salve');
    const s = fSetup([k('a', { hp: 10 })], [wall()], {
      items: [{ [salve]: 1 }, {}],
      rules: { itemPolicy: { kind: 'unlimited' }, turnLimit: 1 },
    });
    const { events } = tRun(s, [script('a', [{ kind: 'item', itemId: salve, target: 0 }]), resting('w')]);
    expect(ofKind(events, 'heal')).toHaveLength(1);
    expect(CONTENT.items.get(salve)?.kind).toBe('healing');
  });
});

describe('talent kinds (track T13b)', () => {
  const firstMover = (s: BattleSetup) => {
    const { events } = tRun(s, [
      script('a', [use('tap'), use('tap'), use('tap')]),
      script('x', [use('tap'), use('tap'), use('tap')]),
    ]);
    return ofKind(events, 'move')
      .map((e) => (e.who as { uid: string }).uid)
      .filter((_, i) => i % 2 === 0);
  };
  const duel = (aTalents: EffectSpec[][], env: BattleSetup['environment'] = { weather: 'clear' }) => {
    const s = fSetup(
      [k('a', { stats: { hp: 100_000, spe: 100 }, talents: aTalents })],
      [k('x', { stats: { hp: 100_000, spe: 120 } })],
      { rules: { turnLimit: 3 } },
    );
    return { ...s, environment: env };
  };

  it('speedBoost multiplies Speed', () => {
    expect(firstMover(duel([]))).toEqual(['x', 'x', 'x']);
    expect(firstMover(duel([[{ kind: 'speedBoost', mul: 1.5 }]]))).toEqual(['a', 'a', 'a']);
  });

  it('fieldBoost raises Speed or damage while its weather or terrain is up', () => {
    const speed: EffectSpec[][] = [[{ kind: 'fieldBoost', weather: 'rain', on: 'speed', mul: 2 }]];
    expect(firstMover(duel(speed))).toEqual(['x', 'x', 'x']);
    expect(firstMover(duel(speed, { weather: 'rain' }))).toEqual(['a', 'a', 'a']);
    const dealt = (talents: EffectSpec[][], terrain?: 'charged') => {
      const s = fSetup([k('a', { moves: ['hammer'], talents })], [wall()], { rules: { turnLimit: 1 } });
      const env = terrain ? { weather: 'clear' as const, terrain } : { weather: 'clear' as const };
      return total(
        tRun({ ...s, environment: env }, [script('a', [use('hammer')]), resting('w')]).events,
        'damage',
      );
    };
    const boost: EffectSpec[][] = [[{ kind: 'fieldBoost', terrain: 'charged', on: 'damage', mul: 1.5 }]];
    expect(dealt(boost)).toBe(dealt([]));
    expect(dealt(boost, 'charged')).toBeGreaterThan(dealt([], 'charged') * 1.4);
  });

  it('damageCut cuts the damage the holder takes (of a category, if given)', () => {
    const taken = (talents: EffectSpec[][], move: 'hammer' | 'spark') =>
      total(
        tRun(fSetup([k('a', { moves: [move] })], [wall('w', talents)], { rules: { turnLimit: 1 } }), [
          script('a', [use(move)]),
          resting('w'),
        ]).events,
        'damage',
      );
    const cut: EffectSpec[][] = [[{ kind: 'damageCut', mul: 0.75, category: 'physical' }]];
    expect(taken(cut, 'hammer') / taken([], 'hammer')).toBeCloseTo(0.75, 1);
    expect(taken(cut, 'spark')).toBe(taken([], 'spark'));
  });

  it('endTurnHeal heals the holder at the end of each turn', () => {
    const s = fSetup([k('a', { hp: 50, talents: [[{ kind: 'endTurnHeal', num: 1, den: 16 }]] })], [wall()], {
      rules: { turnLimit: 2 },
    });
    const heals = ofKind(tRun(s, [resting('a'), resting('w')]).events, 'heal').filter(byUid('a'));
    expect(heals).toHaveLength(2);
  });

  it('contactDamage hurts a foe whose contact move hits the holder', () => {
    const run = (move: 'claw' | 'tap') => {
      const x = k('x', { stats: { hp: 1000 } });
      x.moves = [{ moveId: move === 'claw' ? T_MOVES.claw.id : fm('tap') }];
      const s = fSetup([wall('w', [[{ kind: 'contactDamage', num: 1, den: 8 }]])], [x], {
        rules: { turnLimit: 1 },
      });
      const { events } = tRun(s, [
        resting('w'),
        script('x', [{ kind: 'move', slot: 0, moveId: x.moves[0]?.moveId as never }]),
      ]);
      return ofKind(events, 'effectDamage').filter((e) => e.cause === 'contact');
    };
    expect(run('claw')).toEqual([
      expect.objectContaining({ amount: 125, who: expect.objectContaining({ uid: 'x' }) }),
    ]);
    expect(run('tap')).toEqual([]);
  });

  it('every new kind validates its parameters', () => {
    const bad: EffectSpec[] = [
      { kind: 'speedBoost', mul: 3 },
      { kind: 'damageCut', mul: 1 },
      { kind: 'endTurnHeal', num: 1, den: 2 },
      { kind: 'contactDamage', num: 0, den: 8 },
      { kind: 'fieldBoost', weather: 'rain', terrain: 'charged', on: 'damage', mul: 1.2 },
      { kind: 'fieldBoost', weather: 'rain', on: 'stamina', mul: 1.2 },
    ];
    for (const spec of bad) expect(DEFAULT_EFFECTS.problems(spec, 'talent'), spec.kind).not.toEqual([]);
    for (const spec of bad) expect(DEFAULT_EFFECTS.has(spec.kind)).toBe(true);
  });
});
