import { describe, expect, it } from 'vitest';
import { deviceClock } from './clock';

describe('the device clock', () => {
  it('gives local minutes and a local calendar day', () => {
    const at = new Date(2026, 11, 7, 21, 30);
    const c = deviceClock(
      () => false,
      () => at,
    );
    expect(c.minuteOfDay()).toBe(21 * 60 + 30);
    const next = deviceClock(
      () => true,
      () => new Date(2026, 11, 8, 0, 5),
    );
    expect(next.day() - c.day()).toBe(1);
    expect(next.alwaysDay()).toBe(true);
  });
});
