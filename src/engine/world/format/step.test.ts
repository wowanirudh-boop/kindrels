import { describe, expect, it } from 'vitest';
import type { Capability } from '../../../contracts/world';
import { compileAreaOrThrow } from './compile';
import type { CompiledArea } from './compiled';
import { TILE_FLAGS } from './flags';
import type { Legend } from './source';
import { RUN_TILES_PER_S, SKATE_TILES_PER_S, stepSpeed, tryStep, WALK_TILES_PER_S } from './step';

const LEGEND: Legend = {
  '.': { tile: 'grass' },
  '#': { tile: 'wall', flags: ['SOLID'] },
  '~': { tile: 'water', flags: ['WATER'] },
  v: { tile: 'ledge-s', flags: ['LEDGE_S'] },
  '>': { tile: 'ledge-e', flags: ['LEDGE_E'] },
  '=': { tile: 'bridge', flags: ['BRIDGE', 'WATER'], elevation: 1 },
  h: { tile: 'plateau', elevation: 1 },
  H: { tile: 'stairs', flags: ['STAIRS'], elevation: 1 },
  C: { tile: 'vine-wall', flags: ['CLIMB'] },
  D: { tile: 'dark-floor', flags: ['DARK'] },
  s: { tile: 'deep-sand', flags: ['DEEP_SAND'] },
  n: { tile: 'planks', flags: ['NO_RUN'] },
};

function area(ground: string[], elevation?: string[]): CompiledArea {
  return compileAreaOrThrow({
    id: 'step-test',
    regionId: 'tidewater',
    kind: 'interior',
    name: 'Step test',
    legend: LEGEND,
    ground,
    ...(elevation ? { elevation } : {}),
  });
}

const none = { caps: new Set<Capability>() };
const withCaps = (...c: Capability[]) => ({ caps: new Set<Capability>(c) });

describe('steps', () => {
  const a = area(['....', '.#..', '....']);

  it('walks onto an open tile and keeps elevation', () => {
    expect(tryStep(a, 0, 0, 0, 'right', none)).toEqual({
      ok: true,
      kind: 'walk',
      x: 1,
      y: 0,
      z: 0,
      tiles: 1,
    });
  });

  it('is blocked by solid tiles', () => {
    expect(tryStep(a, 0, 1, 0, 'right', none)).toEqual({ ok: false, reason: 'solid' });
  });

  it('reports the edge of the area', () => {
    expect(tryStep(a, 0, 0, 0, 'up', none)).toEqual({ ok: false, reason: 'edge' });
    expect(tryStep(a, 3, 2, 0, 'right', none)).toEqual({ ok: false, reason: 'edge' });
  });

  it('is blocked by an occupied or reserved tile', () => {
    const r = tryStep(a, 0, 0, 0, 'right', { caps: new Set(), occupied: (x, y) => x === 1 && y === 0 });
    expect(r).toEqual({ ok: false, reason: 'occupied' });
  });

  it('needs the matching capability for water, climb walls and dark floors', () => {
    const b = area(['.~CD']);
    expect(tryStep(b, 0, 0, 0, 'right', none)).toEqual({
      ok: false,
      reason: 'capability',
      capability: 'water',
    });
    expect(tryStep(b, 0, 0, 0, 'right', withCaps('water')).ok).toBe(true);
    expect(tryStep(b, 1, 0, 0, 'right', withCaps('water'))).toMatchObject({ capability: 'climb' });
    expect(tryStep(b, 2, 0, 0, 'right', withCaps('climb'))).toMatchObject({ capability: 'light' });
    expect(tryStep(b, 2, 0, 0, 'right', withCaps('climb', 'light')).ok).toBe(true);
  });

  it('changes elevation only on stairs, one level at a time', () => {
    // Plateau at elevation 1 on the right; stairs in the middle row.
    const b = area(['..hh', '.Hhh', '..hh']);
    expect(tryStep(b, 1, 0, 0, 'right', none)).toEqual({ ok: false, reason: 'elevation' });
    expect(tryStep(b, 0, 1, 0, 'right', none)).toEqual({
      ok: true,
      kind: 'stairs',
      x: 1,
      y: 1,
      z: 1,
      tiles: 1,
    });
    expect(tryStep(b, 1, 1, 1, 'right', none)).toEqual({
      ok: true,
      kind: 'walk',
      x: 2,
      y: 1,
      z: 1,
      tiles: 1,
    });
    expect(tryStep(b, 1, 1, 1, 'left', none)).toEqual({
      ok: true,
      kind: 'stairs',
      x: 0,
      y: 1,
      z: 0,
      tiles: 1,
    });
    // Off the side of the stairs onto low ground is also a stair step (the stairs tile allows it).
    expect(tryStep(b, 1, 1, 1, 'up', none)).toMatchObject({ ok: true, kind: 'stairs', z: 0 });
  });

  it('rejects stairs spanning two levels', () => {
    const b = area(['.H'], ['02']);
    expect(tryStep(b, 0, 0, 0, 'right', none)).toEqual({ ok: false, reason: 'elevation' });
  });
});

describe('ledges', () => {
  const a = area(['...', '.v.', '...', '.#.']);

  it('hops a ledge in its direction and lands two tiles on', () => {
    expect(tryStep(a, 1, 0, 0, 'down', none)).toEqual({
      ok: true,
      kind: 'ledge',
      x: 1,
      y: 2,
      z: 0,
      tiles: 2,
    });
  });

  it('is one-way: solid from the other sides', () => {
    expect(tryStep(a, 1, 2, 0, 'up', none)).toEqual({ ok: false, reason: 'ledge' });
    expect(tryStep(a, 0, 1, 0, 'right', none)).toEqual({ ok: false, reason: 'ledge' });
    expect(tryStep(a, 2, 1, 0, 'left', none)).toEqual({ ok: false, reason: 'ledge' });
  });

  it('needs an open landing', () => {
    const b = area(['.', 'v', '#']);
    expect(tryStep(b, 0, 0, 0, 'down', none)).toEqual({ ok: false, reason: 'solid' });
    const c = area(['.', 'v']);
    expect(tryStep(c, 0, 0, 0, 'down', none)).toEqual({ ok: false, reason: 'edge' });
    const d = area(['.', 'v', '.']);
    expect(tryStep(d, 0, 0, 0, 'down', { caps: new Set(), occupied: (_x, y) => y === 2 })).toEqual({
      ok: false,
      reason: 'occupied',
    });
  });

  it('drops to lower ground but never climbs', () => {
    const down = area(['h', 'v', '.'], ['1', '1', '0']);
    expect(tryStep(down, 0, 0, 1, 'down', none)).toEqual({
      ok: true,
      kind: 'ledge',
      x: 0,
      y: 2,
      z: 0,
      tiles: 2,
    });
    const up = area(['.', 'v', 'h'], ['0', '0', '1']);
    expect(tryStep(up, 0, 0, 0, 'down', none)).toEqual({ ok: false, reason: 'elevation' });
  });

  it('works for east ledges too', () => {
    const b = area(['.>.']);
    expect(tryStep(b, 0, 0, 0, 'right', none)).toMatchObject({ ok: true, kind: 'ledge', x: 2 });
    expect(tryStep(b, 2, 0, 0, 'left', none)).toEqual({ ok: false, reason: 'ledge' });
  });
});

describe('bridges', () => {
  // A bridge deck at elevation 1 over water, joining two banks at elevation 1; low water below.
  const a = area(['hh===hh', '~~~~~~~'], ['1111111', '0000000']);

  it('is floor at deck level, ignoring the water beneath', () => {
    expect(tryStep(a, 1, 0, 1, 'right', none)).toEqual({
      ok: true,
      kind: 'walk',
      x: 2,
      y: 0,
      z: 1,
      tiles: 1,
    });
    expect(tryStep(a, 2, 0, 1, 'right', none)).toEqual({
      ok: true,
      kind: 'walk',
      x: 3,
      y: 0,
      z: 1,
      tiles: 1,
    });
    expect(tryStep(a, 4, 0, 1, 'right', none)).toMatchObject({ ok: true, x: 5, z: 1 });
  });

  it('is solid beneath, even with the water capability', () => {
    expect(tryStep(a, 3, 1, 0, 'up', withCaps('water'))).toEqual({ ok: false, reason: 'solid' });
  });

  it('cannot be left sideways onto lower water without stairs', () => {
    expect(tryStep(a, 3, 0, 1, 'down', withCaps('water'))).toEqual({ ok: false, reason: 'elevation' });
  });

  it('marks the deck with the BRIDGE flag', () => {
    expect((a.flags[2] ?? 0) & TILE_FLAGS.BRIDGE).toBeTruthy();
  });
});

describe('step speed', () => {
  const caps = new Set<Capability>();
  it('walks, runs and skates at the draft speeds', () => {
    expect(stepSpeed('walk', 0, 0, caps)).toEqual({ mode: 'walk', tilesPerS: WALK_TILES_PER_S });
    expect(stepSpeed('run', 0, 0, caps)).toEqual({ mode: 'run', tilesPerS: RUN_TILES_PER_S });
    expect(stepSpeed('skate', 0, 0, caps).mode).toBe('run');
    expect(stepSpeed('skate', 0, 0, new Set<Capability>(['skate']))).toEqual({
      mode: 'skate',
      tilesPerS: SKATE_TILES_PER_S,
    });
  });

  it('holds running back on NO_RUN and deep sand', () => {
    expect(stepSpeed('run', TILE_FLAGS.NO_RUN, 0, caps).mode).toBe('walk');
    expect(stepSpeed('run', 0, TILE_FLAGS.NO_RUN, caps).mode).toBe('walk');
    expect(stepSpeed('run', 0, TILE_FLAGS.DEEP_SAND, caps)).toEqual({ mode: 'walk', tilesPerS: 2 });
    expect(stepSpeed('run', 0, TILE_FLAGS.DEEP_SAND, new Set<Capability>(['sand'])).mode).toBe('run');
  });
});
