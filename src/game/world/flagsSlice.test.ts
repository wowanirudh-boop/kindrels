import { describe, expect, it } from 'vitest';
import { sliceVersionConsistent } from '../../contracts/save';
import { FLAGS_SLICE } from './flagsSlice';

describe('flags slice', () => {
  it('is a consistent version-1 slice that starts empty', () => {
    expect(FLAGS_SLICE.key).toBe('flags');
    expect(sliceVersionConsistent(FLAGS_SLICE)).toBe(true);
    expect(FLAGS_SLICE.init()).toEqual({});
    expect(FLAGS_SLICE.validate(FLAGS_SLICE.init())).toBe(true);
  });

  it('accepts booleans and finite numbers under content ids only', () => {
    expect(FLAGS_SLICE.validate({ 'tw-arrived': true, 'tw-ferry-trips': 3 })).toBe(true);
    expect(FLAGS_SLICE.validate({ 'Bad Key': true })).toBe(false);
    expect(FLAGS_SLICE.validate({ 'tw-arrived': 'yes' })).toBe(false);
    expect(FLAGS_SLICE.validate({ 'tw-count': Number.NaN })).toBe(false);
    expect(FLAGS_SLICE.validate([])).toBe(false);
    expect(FLAGS_SLICE.validate(null)).toBe(false);
  });
});
