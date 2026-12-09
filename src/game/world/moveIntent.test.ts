import { describe, expect, it } from 'vitest';
import type { Direction } from '../../engine/world/format';
import { BUSY_GRACE_MS, type MoveInputs, MoveIntent } from './moveIntent';

const inputs = (held: Direction[], now: number, extra: Partial<MoveInputs> = {}): MoveInputs => ({
  held: (d) => held.includes(d),
  runHeld: false,
  alwaysRun: false,
  stick: null,
  now,
  ...extra,
});

describe('MoveIntent (track FIX-MOVEMENT)', () => {
  it('steps once on a tap whose key-up came before the next frame', () => {
    const m = new MoveIntent();
    m.press('right', 1000);
    expect(m.next(inputs([], 1010)).dir).toBe('right');
    // Used up: the next boundary asks for nothing.
    expect(m.next(inputs([], 1020)).dir).toBe(null);
  });

  it('keeps a tap made during a step for the boundary that ends it, however long the step took', () => {
    const m = new MoveIntent();
    m.press('up', 0);
    // A slow frame rate: the boundary comes seconds of wall time after the press.
    expect(m.next(inputs([], 5000)).dir).toBe('up');
    expect(m.next(inputs([], 5016)).dir).toBe(null);
  });

  it('a held key is not also a tap once released', () => {
    const m = new MoveIntent();
    m.press('left', 0);
    expect(m.next(inputs(['left'], 16)).dir).toBe('left');
    expect(m.next(inputs([], 120)).dir).toBe(null);
  });

  it('keeps the first held direction and offers the others as alternatives, newest first', () => {
    const m = new MoveIntent();
    m.press('right', 0);
    expect(m.next(inputs(['right'], 16))).toMatchObject({ dir: 'right', alt: [] });
    m.press('up', 30);
    m.press('down', 40);
    expect(m.next(inputs(['right', 'up', 'down'], 50))).toMatchObject({ dir: 'right', alt: ['down', 'up'] });
  });

  it('a new two-key hold is led by the newer press', () => {
    const m = new MoveIntent();
    m.press('down', 0);
    m.press('left', 5);
    expect(m.next(inputs(['down', 'left'], 16))).toMatchObject({ dir: 'left', alt: ['down'] });
  });

  it('runs with Run held or with Always run, and Run walks when Always run is on', () => {
    const m = new MoveIntent();
    expect(m.next(inputs(['up'], 0)).run).toBe(false);
    expect(m.next(inputs(['up'], 0, { runHeld: true })).run).toBe(true);
    expect(m.next(inputs(['up'], 0, { alwaysRun: true })).run).toBe(true);
    expect(m.next(inputs(['up'], 0, { alwaysRun: true, runHeld: true })).run).toBe(false);
  });

  it('reset drops a pending tap', () => {
    const m = new MoveIntent();
    m.press('down', 0);
    m.reset();
    expect(m.next(inputs([], 10)).dir).toBe(null);
  });

  it('a tap is pending until a boundary takes it', () => {
    const m = new MoveIntent();
    expect(m.pending).toBe(false);
    m.press('left', 0);
    expect(m.pending).toBe(true);
    m.next(inputs([], 16));
    expect(m.pending).toBe(false);
  });

  it('keeps a tap through a short busy blip, and clears it after a longer busy spell', () => {
    const m = new MoveIntent();
    m.press('up', 0);
    m.frame(true, 10);
    m.frame(true, 10 + BUSY_GRACE_MS);
    m.frame(false, 20 + BUSY_GRACE_MS);
    expect(m.next(inputs([], 30 + BUSY_GRACE_MS)).dir).toBe('up');
    m.press('up', 1000);
    m.frame(true, 1010);
    m.frame(true, 1011 + BUSY_GRACE_MS);
    expect(m.pending).toBe(false);
    expect(m.next(inputs([], 1300 + BUSY_GRACE_MS)).dir).toBe(null);
  });

  it('drops a press made while the world is busy', () => {
    const m = new MoveIntent();
    m.press('down', 0, true);
    expect(m.pending).toBe(false);
    expect(m.next(inputs([], 16)).dir).toBe(null);
  });
});
