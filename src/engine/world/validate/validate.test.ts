import { describe, expect, it } from 'vitest';
import type { AreaId, FormId } from '../../../contracts/ids';
import type { HabitatDef } from '../../../contracts/world';
import { compileAreaOrThrow } from '../format';
import { MIN_ZONE_WALKABLE_TILES, zoneWalkableTiles } from './climates';
import { checkReachability } from './reach';
import { earlyHabitatsOf, validateRegion } from './region';
import { compileAll, inputOf, TEST_LEGEND, type TestRegion, testRegion } from './testRegion';

const codes = (t: TestRegion) =>
  validateRegion(inputOf(t))
    .map((i) => i.code)
    .sort();

describe('validateRegion on the test region', () => {
  it('is green', () => {
    expect(validateRegion(inputOf(testRegion()))).toEqual([]);
  });

  it('acquires the Reed Skiff and so reaches the pearl on the water', () => {
    const t = testRegion();
    const r = checkReachability(t.region, compileAll(t.sources));
    expect(r.acquired).toEqual(['water']);
    expect(r.issues).toEqual([]);
  });
});

describe('the six-climate rule', () => {
  it('flags a region missing a climate', () => {
    const t = testRegion();
    t.region.climateMap.cold = [];
    expect(codes(t)).toEqual(['missing-climate']);
  });

  it('flags a climate listed only on an area of another climate', () => {
    const t = testRegion();
    t.region.climateMap.cold = ['vt-hot' as AreaId];
    expect(codes(t)).toEqual(['climate-area-mismatch', 'missing-climate']);
  });

  it('counts a climate held by zones only with enough walkable tiles', () => {
    const side = 25; // 625 tiles, above the minimum
    const field = compileAreaOrThrow({
      id: 'vt-snowfield',
      regionId: 'tidewater',
      kind: 'route',
      name: 'Snowfield',
      climate: 'plains',
      climateZones: [{ rect: [0, 0, side, side], climate: 'cold' }],
      legend: TEST_LEGEND,
      ground: Array.from({ length: side }, () => '.'.repeat(side)),
    });
    expect(zoneWalkableTiles(field, 'cold')).toBe(side * side);
    expect(side * side).toBeGreaterThanOrEqual(MIN_ZONE_WALKABLE_TILES);
  });

  it('wants a habitat per climate and a water habitat on the coast', () => {
    const t = testRegion();
    t.habitats = t.habitats.filter((h) => h.climate !== 'hot');
    const coast = t.habitats[0] as HabitatDef;
    t.habitats[0] = { ...coast, method: 'walk' };
    expect(codes(t)).toEqual(['climate-no-habitat', 'coast-no-water-habitat']);
  });
});

describe('links', () => {
  it('flags a one-way warp', () => {
    const t = testRegion();
    const town = t.sources['vt-town'];
    if (!town) throw new Error();
    t.sources['vt-town'] = {
      ...town,
      warps: [
        ...(town.warps ?? []),
        { id: 'well', x: 7, y: 1, to: { areaId: 'vt-house', warpId: 'mat' }, exit: 'down' },
      ],
    };
    expect(codes(t)).toEqual(['one-way-warp']);
  });

  it('accepts a declared one-way warp', () => {
    const t = testRegion();
    const town = t.sources['vt-town'];
    if (!town) throw new Error();
    t.sources['vt-town'] = {
      ...town,
      warps: [
        ...(town.warps ?? []),
        { id: 'well', x: 7, y: 1, to: { areaId: 'vt-house', warpId: 'mat' }, exit: 'down', oneWay: true },
      ],
    };
    expect(codes(t)).toEqual([]);
  });

  it('flags a warp to a missing area', () => {
    const t = testRegion();
    const house = t.sources['vt-house'];
    if (!house) throw new Error();
    t.sources['vt-house'] = {
      ...house,
      warps: [{ id: 'mat', x: 2, y: 3, to: { areaId: 'vt-nowhere', warpId: 'x' }, exit: 'up' }],
    };
    expect(codes(t)).toContain('dangling-warp');
  });

  it('flags a seam without a matching seam back', () => {
    const t = testRegion();
    const forest = t.sources['vt-forest'];
    if (!forest) throw new Error();
    t.sources['vt-forest'] = { ...forest, seams: forest.seams?.filter((s) => s.edge !== 'left') ?? [] };
    expect(codes(t)).toEqual(['one-way-seam']);
  });
});

describe('reachability and item deadlocks', () => {
  it('flags an unreachable pickup', () => {
    const t = testRegion();
    const plains = t.sources['vt-plains'];
    if (!plains) throw new Error();
    // The coin sits in the top wall at (8, 0), and its only open side (8, 1) is walled too.
    t.sources['vt-plains'] = {
      ...plains,
      ground: ['##########', '........#.', '..........', '##########'],
      objects: [{ kind: 'item', id: 'coin', x: 8, y: 0, itemId: 'old-coin' }],
    };
    expect(codes(t)).toEqual(['unreachable-pickup']);
  });

  it('flags an item deadlock: the Reed Skiff out on the water', () => {
    const t = testRegion();
    const town = t.sources['vt-town'];
    const house = t.sources['vt-house'];
    if (!town || !house) throw new Error();
    t.sources['vt-town'] = {
      ...town,
      objects: [{ kind: 'item', id: 'skiff', x: 5, y: 4, itemId: 'reed-skiff' }],
    };
    t.sources['vt-house'] = { ...house, objects: [] };
    // The shallows habitat on the water is cut off with it.
    expect(codes(t)).toEqual(['item-deadlock', 'unreachable-zone']);
  });

  it('flags tiles that need a capability no local item gives', () => {
    const t = testRegion();
    const house = t.sources['vt-house'];
    if (!house) throw new Error();
    t.sources['vt-house'] = { ...house, objects: [] };
    expect(codes(t)).toEqual(['missing-travel-item', 'unreachable-pickup', 'unreachable-zone']);
  });

  it('flags an area nothing leads to', () => {
    const t = testRegion();
    t.sources['vt-islet'] = {
      id: 'vt-islet',
      regionId: 'tidewater',
      kind: 'route',
      name: 'Islet',
      climate: 'coast',
      legend: TEST_LEGEND,
      ground: ['...'],
    };
    expect(codes(t)).toEqual(['unreachable-area']);
  });
});

describe('habitat forms', () => {
  it('flags a form outside the region catalog', () => {
    const t = testRegion();
    t.habitats.push({
      ...(t.habitats[1] as HabitatDef),
      id: 'vt-moths' as HabitatDef['id'],
      slots: [{ formId: 'stray-moth' as FormId, weight: 5, relLevel: [40, 80], rarity: 'rare' }],
    });
    expect(codes(t)).toEqual(['out-of-catalog-form']);
  });

  it('flags a fire-only form placed on the coast (by its types)', () => {
    const t = testRegion();
    const coast = t.habitats[0] as HabitatDef;
    t.habitats[0] = {
      ...coast,
      slots: [
        ...coast.slots,
        { formId: 'ember-kit' as FormId, weight: 5, relLevel: [40, 80], rarity: 'rare' },
      ],
    };
    expect(codes(t)).toEqual(['climate-mismatched-form']);
  });

  it("uses the family brief's climates when they are known", () => {
    const t = testRegion();
    const input = {
      ...inputOf(t),
      formClimates: (id: FormId) => (id === 'reed-pup' ? (['plains'] as const) : undefined),
    };
    const issues = validateRegion(input).map((i) => i.code);
    // reed-pup sits in five habitats; only the plains one fits its brief.
    expect(issues).toEqual(Array(4).fill('climate-mismatched-form'));
  });

  it('can skip codes for a partial region slice', () => {
    const t = testRegion();
    t.region.climateMap.cold = [];
    expect(validateRegion({ ...inputOf(t), skip: ['missing-climate'] })).toEqual([]);
  });
});

describe('type diversity in validateRegion', () => {
  const strict = (t: TestRegion) => {
    const { diversity: _d, ...input } = inputOf(t);
    return input;
  };

  it('runs the diversity checks with the default thresholds', () => {
    const issues = validateRegion(strict(testRegion())).map((i) => i.code);
    // Two types (grass, water) over six slots: too few wild and early types, both over 20%.
    expect([...new Set(issues)].sort()).toEqual([
      'too-few-early-types',
      'too-few-wild-types',
      'type-over-share',
    ]);
  });

  it('lets each diversity code be skipped by name', () => {
    const t = testRegion();
    expect(
      validateRegion({
        ...strict(t),
        skip: ['too-few-wild-types', 'too-few-early-types', 'type-over-share'],
      }),
    ).toEqual([]);
    const codes = validateRegion({ ...strict(t), skip: ['type-over-share'] }).map((i) => i.code);
    expect(codes.sort()).toEqual(['too-few-early-types', 'too-few-wild-types']);
  });

  it('takes the early habitats from the caller or from a capability-free fill', () => {
    const t = testRegion();
    expect([...earlyHabitatsOf(inputOf(t))]).toContain('vt-plains-grass');
    const none = validateRegion({
      ...strict(t),
      earlyHabitats: new Set(),
      diversity: { minWildTypes: 0, maxTypeShare: 1 },
    });
    expect(none.map((i) => i.code)).toEqual(['too-few-early-types']);
  });
});
