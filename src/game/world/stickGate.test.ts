import { describe, expect, it } from 'vitest';
import { FLICK_WINDOW_MS, STICK_HOLD_MS, StickGate } from './stickGate';

const gesture = (
  o: Partial<{ id: number; since: number; endedAt: number | null; peak: { x: number; y: number } }>,
) => ({
  id: 1,
  since: 0,
  endedAt: null,
  peak: { x: 1, y: 0 },
  ...o,
});

describe('StickGate', () => {
  it('passes keys and pads through untouched', () => {
    const gate = new StickGate();
    expect(gate.filter(null, 0, 'up', false)).toBe('up');
    expect(gate.filter(gesture({}), 10, 'up', false)).toBe('up');
  });

  it('a short drag walks exactly one tile', () => {
    const gate = new StickGate();
    expect(gate.filter(gesture({}), 10, 'right', true)).toBe('right');
    // The step ends while the finger is still down, inside the hold time: no second tile.
    expect(gate.filter(gesture({}), 200, 'right', true)).toBeNull();
    expect(gate.filter(gesture({}), STICK_HOLD_MS - 1, 'right', true)).toBeNull();
    // Released: nothing more.
    expect(gate.filter(gesture({ endedAt: 280 }), 290, null, false)).toBeNull();
  });

  it('a held stick walks on after the hold time', () => {
    const gate = new StickGate();
    expect(gate.filter(gesture({}), 10, 'down', true)).toBe('down');
    expect(gate.filter(gesture({}), STICK_HOLD_MS, 'down', true)).toBe('down');
    expect(gate.filter(gesture({}), STICK_HOLD_MS + 250, 'down', true)).toBe('down');
  });

  it('a flick too slight to hold a direction steps once after release', () => {
    const gate = new StickGate();
    const g = gesture({ endedAt: 120, peak: { x: -0.1, y: 0.35 } });
    expect(gate.filter(g, 130, null, false)).toBe('down');
    expect(gate.filter(g, 140, null, false)).toBeNull();
  });

  it('a stale or feeble flick does nothing', () => {
    expect(new StickGate().filter(gesture({ endedAt: 0 }), FLICK_WINDOW_MS, null, false)).toBeNull();
    expect(
      new StickGate().filter(gesture({ endedAt: 0, peak: { x: 0.1, y: 0 } }), 10, null, false),
    ).toBeNull();
  });

  it('a new gesture starts a new count', () => {
    const gate = new StickGate();
    expect(gate.filter(gesture({}), 10, 'left', true)).toBe('left');
    expect(gate.filter(gesture({ id: 2, since: 100 }), 110, 'left', true)).toBe('left');
  });
});
