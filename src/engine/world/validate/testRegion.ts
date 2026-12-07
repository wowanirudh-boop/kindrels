/**
 * A small, valid test region for the validator tests: a coast town with a house (where the
 * Reed Skiff lies), four routes in a row and a cold cave, one area per climate. Tests break
 * one thing at a time and expect exactly that issue.
 */
import type { AreaId, FormId } from '../../../contracts/ids';
import type { Climate, HabitatDef, RegionCatalog, RegionDef } from '../../../contracts/world';
import { type AreaSource, type CompiledArea, compileAreaOrThrow, type Legend } from '../format';
import type { FormFacts } from './forms';
import type { RegionValidationInput } from './region';

export const TEST_LEGEND: Legend = {
  '.': { tile: 'grass' },
  '#': { tile: 'wall', flags: ['SOLID'] },
  '~': { tile: 'water', flags: ['WATER'] },
  D: { tile: 'door' },
};

const route = (id: string, climate: Climate, left: string | null, right: string | null): AreaSource => ({
  id,
  regionId: 'tidewater',
  kind: 'route',
  name: id,
  climate,
  legend: TEST_LEGEND,
  ground: [
    '##########',
    `${left ? '.' : '#'}........${right ? '.' : '#'}`,
    `${left ? '.' : '#'}........${right ? '.' : '#'}`,
    '##########',
  ],
  seams: [
    ...(left ? [{ edge: 'left' as const, areaId: left, offset: 0, range: [1, 3] as const }] : []),
    ...(right ? [{ edge: 'right' as const, areaId: right, offset: 0, range: [1, 3] as const }] : []),
  ],
  habitats: [{ habitatId: `${id}-grass`, rect: [1, 1, 8, 2] }],
});

export interface TestRegion {
  region: RegionDef;
  sources: Record<string, AreaSource>;
  habitats: HabitatDef[];
  catalog: RegionCatalog;
  forms: Map<FormId, FormFacts>;
}

export function testRegion(): TestRegion {
  const sources: Record<string, AreaSource> = {
    'vt-town': {
      id: 'vt-town',
      regionId: 'tidewater',
      kind: 'town',
      name: 'Test town',
      climate: 'coast',
      legend: TEST_LEGEND,
      ground: ['##########', '#.D.......', '#.........', '#~~~~~~~~#', '#~~~~~~~~#', '##########'],
      warps: [{ id: 'door', x: 2, y: 1, to: { areaId: 'vt-house', warpId: 'mat' }, exit: 'down' }],
      seams: [{ edge: 'right', areaId: 'vt-plains', offset: 0, range: [1, 3] }],
      objects: [{ kind: 'item', id: 'pearl', x: 5, y: 4, itemId: 'tide-pearl' }],
      habitats: [{ habitatId: 'vt-shallows', rect: [1, 3, 8, 2] }],
      spawn: { x: 4, y: 2 },
    },
    'vt-house': {
      id: 'vt-house',
      regionId: 'tidewater',
      kind: 'interior',
      name: 'Test house',
      legend: TEST_LEGEND,
      ground: ['#####', '#...#', '#...#', '##.##'],
      warps: [{ id: 'mat', x: 2, y: 3, to: { areaId: 'vt-town', warpId: 'door' }, exit: 'up' }],
      objects: [{ kind: 'item', id: 'skiff', x: 2, y: 1, itemId: 'reed-skiff' }],
    },
    'vt-plains': route('vt-plains', 'plains', 'vt-town', 'vt-forest'),
    'vt-forest': route('vt-forest', 'forest', 'vt-plains', 'vt-hot'),
    'vt-hot': route('vt-hot', 'hot', 'vt-forest', 'vt-arid'),
    'vt-arid': {
      ...route('vt-arid', 'arid', 'vt-hot', null),
      ground: ['#####D####', '.........#', '.........#', '##########'],
      warps: [{ id: 'cave-mouth', x: 5, y: 0, to: { areaId: 'vt-cave', warpId: 'exit' }, exit: 'down' }],
    },
    'vt-cave': {
      id: 'vt-cave',
      regionId: 'tidewater',
      kind: 'underground',
      name: 'Test cave',
      climate: 'cold',
      legend: TEST_LEGEND,
      ground: ['######', '#....#', '#....#', '###.##'],
      warps: [{ id: 'exit', x: 3, y: 3, to: { areaId: 'vt-arid', warpId: 'cave-mouth' }, exit: 'up' }],
      habitats: [{ habitatId: 'vt-cave-floor', rect: [1, 1, 4, 2] }],
    },
  };

  const region = {
    id: 'tidewater',
    tier: 'standard',
    name: 'Test delta',
    signature: 'coast',
    climateMap: {
      hot: ['vt-hot'],
      cold: ['vt-cave'],
      plains: ['vt-plains'],
      arid: ['vt-arid'],
      coast: ['vt-town'],
      forest: ['vt-forest'],
    },
    hubArea: 'vt-town',
    venueArea: 'vt-town',
    hallIds: [],
    travelItems: [{ capability: 'water', itemId: 'reed-skiff' }],
  } as unknown as RegionDef;

  const habitat = (id: string, climate: Climate, formId: string, method: HabitatDef['method'] = 'walk') =>
    ({
      id,
      regionId: 'tidewater',
      climate,
      biome: id,
      underground: climate === 'cold',
      method,
      slots: [{ formId, weight: 10, relLevel: [40, 120], rarity: 'common' }],
    }) as unknown as HabitatDef;

  const habitats = [
    habitat('vt-shallows', 'coast', 'tide-pup', 'water'),
    habitat('vt-plains-grass', 'plains', 'reed-pup'),
    habitat('vt-forest-grass', 'forest', 'reed-pup'),
    habitat('vt-hot-grass', 'hot', 'reed-pup'),
    habitat('vt-arid-grass', 'arid', 'reed-pup'),
    habitat('vt-cave-floor', 'cold', 'reed-pup'),
  ];

  const catalog = {
    regionId: 'tidewater',
    exclusive: ['reed-pup', 'tide-pup'],
    shared: ['ember-kit'],
  } as unknown as RegionCatalog;

  const forms = new Map<FormId, FormFacts>([
    ['reed-pup' as FormId, { types: ['grass'] }],
    ['tide-pup' as FormId, { types: ['water'] }],
    ['ember-kit' as FormId, { types: ['fire'] }],
    ['stray-moth' as FormId, { types: ['bug'] }],
  ]);

  return { region, sources, habitats, catalog, forms };
}

export function compileAll(sources: Record<string, AreaSource>): Map<AreaId, CompiledArea> {
  return new Map(Object.values(sources).map((s) => [s.id as AreaId, compileAreaOrThrow(s)]));
}

export function inputOf(t: TestRegion): RegionValidationInput {
  return {
    region: t.region,
    areas: compileAll(t.sources),
    habitats: t.habitats,
    catalog: t.catalog,
    forms: t.forms,
    // The test region is a handful of forms, far below the diversity thresholds; the
    // diversity checks have their own tests.
    diversity: NO_DIVERSITY_RULES,
  };
}

/** Diversity thresholds that every region meets. */
export const NO_DIVERSITY_RULES = { minWildTypes: 0, minEarlyTypes: 0, minEarlyClimates: 0, maxTypeShare: 1 };
