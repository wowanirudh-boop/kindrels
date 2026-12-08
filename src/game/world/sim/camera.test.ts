import { describe, expect, it } from 'vitest';
import { avoidVoid, easeJump, viewCovered } from './camera';

// Two areas joined by a seam, offset as Glasswater Flats and Stiltmoor are: the neighbour on
// the left starts 6 tiles lower, so the corner above it is empty.
const T = 32;
const current = { x0: 0, y0: 0, x1: 50 * T, y1: 40 * T };
const neighbour = { x0: -30 * T, y0: 6 * T, x1: 0, y1: 40 * T };
const areas = [current, neighbour];
const view = { w: 20 * T, h: 12 * T };

describe('camera: no void beside a seam (FIX1)', () => {
  it('sees the void in the empty corner, and none lower down', () => {
    expect(viewCovered({ x: 0, y: 6 * T }, view, areas, T)).toBe(false);
    expect(viewCovered({ x: 0, y: 20 * T }, view, areas, T)).toBe(true);
  });

  it('holds the camera inside the current area while the corner would show', () => {
    const c = avoidVoid({ x: 2 * T, y: 6 * T }, view, current, areas, T);
    expect(viewCovered(c, view, areas, T)).toBe(true);
    expect(c.x).toBe(10 * T); // the view's left edge on the area's left edge
    expect(c.y).toBe(6 * T); // the other axis is left alone
  });

  it('leaves a camera that shows no void where it is', () => {
    const c = { x: 0, y: 20 * T };
    expect(avoidVoid(c, view, current, areas, T)).toEqual(c);
  });

  it('centres an area smaller than the view, as before', () => {
    const small = { x0: 0, y0: 0, x1: 10 * T, y1: 8 * T };
    expect(avoidVoid({ x: 3 * T, y: 3 * T }, view, small, [small], T)).toEqual({ x: 5 * T, y: 4 * T });
  });
});

describe('camera: easing a jump', () => {
  it('passes a short move through', () => {
    expect(easeJump({ x: 0, y: 0 }, { x: 40, y: -50 }, 96)).toEqual({ x: 40, y: -50 });
  });

  it('closes a long move over several frames', () => {
    let c = { x: 0, y: 0 };
    const target = { x: 600, y: 0 };
    let frames = 0;
    while (c.x !== target.x && frames < 100) {
      const next = easeJump(c, target, 96);
      expect(next.x - c.x).toBeLessThanOrEqual(600 * 0.18 + 1e-9);
      c = next;
      frames++;
    }
    expect(frames).toBeGreaterThan(3);
    expect(frames).toBeLessThan(30);
  });
});
