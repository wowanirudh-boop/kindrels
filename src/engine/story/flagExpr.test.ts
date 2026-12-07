import { describe, expect, it } from 'vitest';
import { evalFlagExpr, flagsReadBy, parseFlagExpr } from './flagExpr';

describe('flag expressions', () => {
  const flags = { 'tidewater-hall-1': true, 'front-met': false, 'story-count': 3, 'rival-a-beat-1': 2 };

  it('evaluates the contract example and the operators', () => {
    expect(evalFlagExpr('tidewater-hall-1 && !front-met', flags)).toBe(true);
    expect(evalFlagExpr('front-met || missing', flags)).toBe(false);
    expect(evalFlagExpr('!(front-met || tidewater-hall-1)', flags)).toBe(false);
    expect(evalFlagExpr('a || b && c', { a: true })).toBe(true); // && binds tighter
    expect(evalFlagExpr('(a || b) && c', { a: true })).toBe(false);
    expect(evalFlagExpr('', {})).toBe(true);
    expect(evalFlagExpr('true && !false', {})).toBe(true);
  });

  it('compares numbers; booleans read as 0 or 1 and missing flags as 0', () => {
    expect(evalFlagExpr('story-count >= 2', flags)).toBe(true);
    expect(evalFlagExpr('story-count < 3', flags)).toBe(false);
    expect(evalFlagExpr('story-count == 3 && rival-a-beat-1 != 0', flags)).toBe(true);
    expect(evalFlagExpr('tidewater-hall-1 == 1', flags)).toBe(true);
    expect(evalFlagExpr('missing > -1', flags)).toBe(true);
    expect(evalFlagExpr('rival-a-beat-1', flags)).toBe(true);
    expect(evalFlagExpr('zero', { zero: 0 })).toBe(false);
  });

  it('lists the flags read, once each', () => {
    expect(flagsReadBy('a && !b || a >= 2 || (c)')).toEqual(['a', 'b', 'c']);
    expect(flagsReadBy('true')).toEqual([]);
  });

  it('rejects malformed expressions with the source in the message', () => {
    for (const bad of ['a &&', '(a', 'a b', 'A', 'a > b', '3 > a', 'a & b', 'a =='])
      expect(() => parseFlagExpr(bad), bad).toThrow(/flag expression/);
  });
});
