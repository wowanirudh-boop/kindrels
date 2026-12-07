import { describe, expect, it } from 'vitest';
import { FloatingStick, radialDeadzone } from './stick';

describe('radialDeadzone', () => {
  it('zeroes small and non-finite input and rescales the rest into the unit circle', () => {
    expect(radialDeadzone(0.1, 0.1, 0.25)).toEqual({ x: 0, y: 0 });
    expect(radialDeadzone(Number.NaN, 0, 0.25)).toEqual({ x: 0, y: 0 });
    const v = radialDeadzone(1, 1, 0.25);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(1);
    expect(radialDeadzone(0.625, 0, 0.25).x).toBeCloseTo(0.5);
  });
});

describe('FloatingStick', () => {
  it('starts where the finger lands and belongs to that pointer', () => {
    const s = new FloatingStick(50, 0);
    expect(s.begin(1, 100, 100)).toBe(true);
    expect(s.begin(2, 0, 0)).toBe(false);
    s.move(2, 200, 100);
    expect(s.vector()).toEqual({ x: 0, y: 0 });
    s.move(1, 125, 100);
    expect(s.vector().x).toBeCloseTo(0.5);
  });

  it('drags the origin along past the radius, so reversing responds at once', () => {
    const s = new FloatingStick(50, 0);
    s.begin(1, 0, 0);
    s.move(1, 200, 0);
    expect(s.origin.x).toBeCloseTo(150);
    expect(s.vector().x).toBeCloseTo(1);
    s.move(1, 150, 0);
    expect(s.vector().x).toBeCloseTo(0);
    s.move(1, 100, 0);
    expect(s.vector().x).toBeCloseTo(-1);
  });

  it('releases on end or cancel', () => {
    const s = new FloatingStick(50, 0.1);
    s.begin(7, 0, 0);
    s.move(7, 0, 40);
    expect(s.vector().y).toBeGreaterThan(0);
    s.end(7);
    expect(s.active).toBe(false);
    expect(s.vector()).toEqual({ x: 0, y: 0 });
    s.begin(8, 0, 0);
    s.cancel();
    expect(s.begin(9, 0, 0)).toBe(true);
  });
});
