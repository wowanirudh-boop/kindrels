import { describe, expect, it } from 'vitest';
import { combineHints, defaultMoveId } from './hints';

describe('combineHints (doubles move-card tags, PERFBAL)', () => {
  it('one foe: its verdict', () => {
    expect(combineHints(['weak'])).toEqual({ kind: 'weak', mixed: false });
  });
  it('two foes that agree: that verdict, not mixed', () => {
    expect(combineHints(['strong', 'strong'])).toEqual({ kind: 'strong', mixed: false });
    expect(combineHints(['none', 'none'])).toEqual({ kind: 'none', mixed: false });
  });
  it('two foes that disagree: the best verdict, marked mixed', () => {
    expect(combineHints(['weak', 'strong'])).toEqual({ kind: 'strong', mixed: true });
    expect(combineHints(['none', 'even'])).toEqual({ kind: 'even', mixed: true });
    expect(combineHints(['none', 'weak'])).toEqual({ kind: 'weak', mixed: true });
  });
  it('no tag with no live foe or an unlearned matchup', () => {
    expect(combineHints([])).toBeNull();
    expect(combineHints(['strong', null])).toBeNull();
  });
});

describe('defaultMoveId (the Fight list focus, FIX2 + PERFBAL)', () => {
  const opts = [
    { id: 'stare', power: 0 },
    { id: 'jab', power: 40, kind: 'weak' as const },
    { id: 'gust', power: 35, kind: 'strong' as const },
    { id: 'tackle', power: 50, kind: 'even' as const },
  ];
  it('keeps the last Move while it is not Weak or No effect', () => {
    expect(defaultMoveId(opts, 'tackle')).toBe('tackle');
    expect(defaultMoveId(opts, 'gust')).toBe('gust');
    expect(
      defaultMoveId(
        opts.map((o) => ({ id: o.id, power: o.power })),
        'jab',
      ),
    ).toBe('jab');
  });
  it('drops a last Move tagged Weak against the foe now out, for the best tagged one', () => {
    expect(defaultMoveId(opts, 'jab')).toBe('gust');
    expect(defaultMoveId([{ id: 'nil', power: 60, kind: 'none' }, ...opts], 'nil')).toBe('gust');
  });
  it('with no last Move: the strongest damaging Move weighed by its tag, never a status Move', () => {
    expect(defaultMoveId(opts)).toBe('gust');
    expect(defaultMoveId([{ id: 'stare', power: 0 }])).toBeUndefined();
  });
  it('a Weak last Move stays when nothing better can be used', () => {
    expect(
      defaultMoveId(
        [
          { id: 'stare', power: 0 },
          { id: 'jab', power: 40, kind: 'weak' },
        ],
        'jab',
      ),
    ).toBe('jab');
  });
  it('never repeats a status last Move (FIX-MENUS: 0 stamina stalled on Bracing Stance)', () => {
    expect(defaultMoveId(opts, 'stare')).toBe('gust');
    expect(
      defaultMoveId(
        [
          { id: 'stare', power: 0 },
          { id: 'rest', power: 0, rest: true },
        ],
        'stare',
      ),
    ).toBe('rest');
  });
  it('with no affordable damaging Move: Rest before a status Move', () => {
    expect(
      defaultMoveId([
        { id: 'stare', power: 0 },
        { id: 'rest', power: 0, rest: true },
      ]),
    ).toBe('rest');
    expect(defaultMoveId([{ id: 'rest', power: 0, rest: true }, ...opts])).toBe('gust');
  });
});
