/** The effect registry: validation and deterministic handler order (combat draft §3.9). */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { BattleData } from '../../../src/contracts/battle';
import { BattleSetupError } from '../../../src/engine/battle/core';
import {
  createEffectRegistry,
  DEFAULT_EFFECTS,
  type Handler,
  orderHandlers,
  validateBattleData,
} from '../../../src/engine/battle/effects';
import { FX, FX_DATA, fk, fxId, fxRun, fxSetup, idle, scripted, wall } from './helpers/effects';
import { ofKind } from './helpers/fixtures';

const withMove = (effects: { kind: string; [k: string]: unknown }[]): BattleData => ({
  ...FX_DATA,
  moves: new Map([...FX_DATA.moves, [fxId('tap'), { ...FX.tap, effects }]]),
});

describe('validation', () => {
  it('the fixture catalog is valid', () => {
    expect(validateBattleData(FX_DATA, DEFAULT_EFFECTS)).toEqual([]);
    expect(validateBattleData({ ...FX_DATA, typeChart: CONTENT.typeChart }, DEFAULT_EFFECTS)).toEqual([]);
  });

  it('an unknown effect kind fails validation, and the battle refuses to start', () => {
    const data = withMove([{ kind: 'teleport' }]);
    expect(validateBattleData(data, DEFAULT_EFFECTS)).toEqual([
      'move tap[0]: unknown effect kind "teleport"',
    ]);
    const s = fxSetup([fk('a')], [fk('b')]);
    expect(() => fxRun(s, [idle('a'), idle('b')], { data })).toThrow(BattleSetupError);
    expect(() => fxRun(s, [idle('a'), idle('b')], { data })).toThrow(/unknown effect kind "teleport"/);
  });

  it('bad parameters and wrong sources fail', () => {
    expect(validateBattleData(withMove([{ kind: 'inflict', status: 'frozen' }]), DEFAULT_EFFECTS)).toEqual([
      'move tap[0]: inflict: status must be a major status',
    ]);
    expect(
      validateBattleData(withMove([{ kind: 'stages', stat: 'atk', by: 9 }]), DEFAULT_EFFECTS),
    ).toHaveLength(1);
    expect(
      validateBattleData(withMove([{ kind: 'heal', num: 1, den: 2, extra: true }]), DEFAULT_EFFECTS),
    ).toEqual(['move tap[0]: heal: unknown parameter(s) extra']);
    expect(validateBattleData(withMove([{ kind: 'airborne' }]), DEFAULT_EFFECTS)).toEqual([
      'move tap[0]: effect kind "airborne" is not allowed on a move',
    ]);
  });

  it('an unknown talent effect fails the setup', () => {
    const s = fxSetup([fk('a', { talents: [[{ kind: 'mystery' }]] })], [fk('b')]);
    expect(() => fxRun(s, [idle('a'), idle('b')])).toThrow(/unknown effect kind "mystery"/);
  });

  it('a registry accepts new kinds; a kind cannot be registered twice', () => {
    const r = createEffectRegistry();
    r.register({
      kind: 'shout',
      sources: ['move'],
      order: 5,
      validate: () => [],
      apply: (ctx) => ctx.host.changeStage(ctx.user, 'spe', 1),
    });
    expect(() => r.register({ kind: 'shout', sources: [], order: 0, validate: () => [] })).toThrow();
    expect(() =>
      DEFAULT_EFFECTS.register({ kind: 'other', sources: [], order: 0, validate: () => [] }),
    ).toThrow(/frozen/);
    const data = withMove([{ kind: 'shout' }]);
    expect(validateBattleData(data, DEFAULT_EFFECTS)).toHaveLength(1);
    expect(validateBattleData(data, r)).toEqual([]);
    const s = fxSetup([fk('a')], [wall('t')], { rules: { turnLimit: 1 } });
    const { events } = fxRun(s, [scripted('a', [['tap']]), idle()], { data, effects: r });
    expect(ofKind(events, 'stages')).toMatchObject([{ stat: 'spe', by: 1 }]);
  });
});

describe('handler order', () => {
  it('sorts by order, then Speed (high first), then field before sides, then side, slot and position', () => {
    const h = (
      value: string,
      order: number,
      speed: number,
      side: 0 | 1 | null,
      slot = 0,
      seq = 0,
    ): Handler<string> => ({
      order,
      speed,
      side,
      slot,
      seq,
      value,
    });
    const handlers = [
      h('late', 20, 999, 0),
      h('slow', 10, 50, 0),
      h('fast', 10, 100, 1),
      h('tie-side1', 10, 75, 1),
      h('tie-side0-slot1', 10, 75, 0, 1),
      h('tie-side0-slot0-b', 10, 75, 0, 0, 1),
      h('tie-side0-slot0-a', 10, 75, 0, 0, 0),
      h('field', 10, 75, null),
    ];
    const expected = [
      'fast',
      'field',
      'tie-side0-slot0-a',
      'tie-side0-slot0-b',
      'tie-side0-slot1',
      'tie-side1',
      'slow',
      'late',
    ];
    expect(orderHandlers(handlers).map((x) => x.value)).toEqual(expected);
    // Any input order gives the same result.
    for (let k = 0; k < 20; k++) {
      const shuffled = [...handlers].sort(
        (a, b) => ((a.value.length * 7 + k) % 5) - ((b.value.length * 3 + k) % 5),
      );
      expect(orderHandlers(shuffled).map((x) => x.value)).toEqual(expected);
    }
  });

  it('end of turn: weather before status damage, faster Kindrels first within each step', () => {
    const s = fxSetup(
      [wall('slow', { status: 'poison', stats: { spe: 10, hp: 100000, def: 5000, spd: 5000 } })],
      [wall('fast', { status: 'burn', stats: { spe: 90, hp: 100000, def: 5000, spd: 5000 } })],
      { environment: { weather: 'sandstorm' }, rules: { turnLimit: 1 } },
    );
    const { events } = fxRun(s, [idle('a'), idle('b')]);
    const order = events
      .filter((e) => e.kind === 'effectDamage' || e.kind === 'statusDamage')
      .map((e) => `${e.kind}:${(e.who as { uid: string }).uid}`);
    expect(order).toEqual([
      'effectDamage:fast',
      'effectDamage:slow',
      'statusDamage:fast',
      'statusDamage:slow',
    ]);
  });

  it('a move’s effects resolve per target, then once per use, each in kind order', () => {
    const data = withMove([
      { kind: 'recoil', num: 1, den: 3 },
      { kind: 'stages', stat: 'def', by: -1 },
      { kind: 'drain', num: 1, den: 2 },
      { kind: 'inflict', status: 'burn' },
    ]);
    const s = fxSetup([fk('a', { hp: 10 })], [wall('t')], { rules: { turnLimit: 1 } });
    const { events } = fxRun(s, [scripted('a', [['tap']]), idle()], { data });
    const kinds = events.map((e) => e.kind).filter((k) => ['heal', 'status', 'stages', 'recoil'].includes(k));
    expect(kinds).toEqual(['status', 'stages', 'heal', 'recoil']);
    expect(ofKind(events, 'stages')).toMatchObject([{ stat: 'def', by: -1, stage: -1 }]);
  });
});
