import { describe, expect, it } from 'vitest';
import { compileArea } from './compile';
import { flagsAt, seamOn, warpAt } from './compiled';
import { TILE_FLAGS } from './flags';
import { areaFromJson, areaToJson, rleDecode, rleEncode } from './serialize';
import type { AreaSource } from './source';

const base: AreaSource = {
  id: 'fmt-test',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Format test',
  climate: 'plains',
  legend: {
    '.': { tile: 'grass', flags: ['ENCOUNTER'] },
    '#': { tile: 'rock', flags: ['SOLID'], color: 0x445566 },
    D: { tile: 'door', elevation: 0 },
    R: { tile: 'roof' },
  },
  ground: ['#####', '#...#', '#.D.#', '#...#'],
  elevation: ['.....', '.1...', '.....', '.....'],
  overhead: ['     ', '     ', '  R  ', '     '],
  warps: [{ id: 'door', x: 2, y: 2, to: { areaId: 'fmt-house', warpId: 'mat' }, exit: 'down' }],
  seams: [{ edge: 'down', areaId: 'fmt-south', offset: 3 }],
  objects: [{ kind: 'item', id: 'potion', x: 1, y: 1, itemId: 'trail-tonic' }],
  habitats: [{ habitatId: 'fmt-grass', rect: [1, 1, 3, 3] }],
  spawn: { x: 1, y: 3 },
};

describe('compileArea', () => {
  it('compiles layers into typed arrays and keeps the links', () => {
    const { area, issues } = compileArea(base);
    expect(issues).toEqual([]);
    if (!area) throw new Error('no area');
    expect([area.width, area.height]).toEqual([5, 4]);
    expect(flagsAt(area, 0, 0)).toBe(TILE_FLAGS.SOLID);
    expect(flagsAt(area, 1, 1)).toBe(TILE_FLAGS.ENCOUNTER);
    expect(area.elevation[1 * 5 + 1]).toBe(1);
    expect(area.overhead[2 * 5 + 2]).toBeGreaterThan(0);
    expect(area.tiles.find((t) => t.key === 'rock')?.color).toBe(0x445566);
    expect(area.manifest).toEqual(['rock', 'grass', 'door', 'roof']);
    expect(warpAt(area, 2, 2)?.to).toEqual({ areaId: 'fmt-house', warpId: 'mat' });
    expect(seamOn(area, 'down', 4)).toMatchObject({ areaId: 'fmt-south', offset: 3, range: [0, 5] });
    expect(area.spawn).toEqual({ x: 1, y: 3, facing: 'down' });
    expect(area.meta).toMatchObject({ id: 'fmt-test', kind: 'route', climate: 'plains' });
  });

  it('reports every problem at once', () => {
    const { area, issues } = compileArea({
      ...base,
      id: 'Bad_Id',
      climate: undefined,
      ground: ['#####', '#..?#', '#.D.', '#...#'],
      elevation: ['.....', '.7...', '.....', '.....'],
      warps: [
        { id: 'door', x: 2, y: 2, to: { areaId: 'fmt-house', warpId: 'mat' }, exit: 'up' },
        { id: 'door', x: 9, y: 9, to: { areaId: 'fmt-house', warpId: 'mat' }, exit: 'up' },
      ],
      seams: [
        { edge: 'down', areaId: 'fmt-south', offset: 0 },
        { edge: 'down', areaId: 'fmt-south-b', offset: 0, range: [2, 4] },
      ],
    });
    expect(area).toBeNull();
    const codes = issues.map((i) => i.code).sort();
    expect(codes).toEqual(
      [
        'bad-elevation',
        'bad-id',
        'bad-seam',
        'duplicate-id',
        'missing-climate',
        'out-of-bounds',
        'ragged-row',
        'unknown-char',
      ].sort(),
    );
  });

  it('flags a warp whose exit is blocked', () => {
    const { issues } = compileArea({
      ...base,
      warps: [{ id: 'door', x: 2, y: 2, to: { areaId: 'fmt-house', warpId: 'mat' }, exit: 'left' }],
      ground: ['#####', '#...#', '##D.#', '#...#'],
    });
    expect(issues.map((i) => i.code)).toEqual(['blocked-exit']);
  });
});

describe('serialisation', () => {
  it('run-length encodes typed arrays', () => {
    const a = new Uint16Array([5, 5, 5, 0, 1, 1]);
    expect(rleEncode(a)).toEqual([5, 3, 0, 1, 1, 2]);
    expect([...rleDecode([5, 3, 0, 1, 1, 2], new Uint16Array(6))]).toEqual([...a]);
    expect(() => rleDecode([5, 3], new Uint16Array(6))).toThrow();
  });

  it('round-trips a compiled area through JSON', () => {
    const { area } = compileArea(base);
    if (!area) throw new Error('no area');
    const json = JSON.parse(JSON.stringify(areaToJson(area)));
    expect(areaFromJson(json)).toEqual(area);
  });
});
