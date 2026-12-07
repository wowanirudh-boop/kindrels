import { defineContent } from '../../../../content/_lib';
import type { AreaKind, Climate } from '../../../../src/contracts/world';
import { FIXTURE_PROVENANCE } from '../provenance';

export const REGIONS = defineContent('region', FIXTURE_PROVENANCE, [
  {
    id: 'tidewater',
    tier: 'standard',
    name: 'Tidewater Delta',
    signature: 'coast',
    climateMap: {
      hot: ['tw-vent-flats'],
      cold: ['tw-ice-cellar'],
      plains: ['tw-reed-maze'],
      arid: ['tw-salt-pan'],
      coast: ['tw-reed-maze', 'tw-mangrove'],
      forest: ['tw-mangrove'],
    },
    hubArea: 'tw-stilt-town',
    venueArea: 'tw-venue',
    hallIds: ['tw-hall-1'],
    travelItems: [{ capability: 'water', itemId: 'reed-skiff' }],
  },
]);

const area = (id: string, kind: AreaKind, climate?: Climate) => ({
  id,
  regionId: 'tidewater' as const,
  kind,
  name: id,
  ...(climate ? { climate } : {}),
});

export const AREAS = defineContent('area', FIXTURE_PROVENANCE, [
  area('tw-stilt-town', 'town', 'coast'),
  area('tw-venue', 'venue'),
  area('tw-hall-room', 'hall'),
  area('tw-vent-flats', 'route', 'hot'),
  area('tw-ice-cellar', 'underground', 'cold'),
  area('tw-reed-maze', 'route', 'plains'),
  area('tw-salt-pan', 'route', 'arid'),
  area('tw-mangrove', 'route', 'forest'),
  { id: 'uni-hub', regionId: 'hub', kind: 'town', name: 'University' },
]);

export const HABITATS = defineContent('habitat', FIXTURE_PROVENANCE, [
  {
    id: 'tw-reed-maze-grass',
    regionId: 'tidewater',
    climate: 'plains',
    biome: 'reed maze',
    underground: false,
    method: 'walk',
    slots: [{ formId: 'reed-pup', weight: 40, relLevel: [40, 120], rarity: 'common' }],
  },
]);

export const CATALOG = defineContent('catalog', FIXTURE_PROVENANCE, [
  { regionId: 'tidewater', exclusive: ['reed-pup', 'reed-hound'], shared: [] },
]);

export const HALLS = defineContent('hall', FIXTURE_PROVENANCE, [
  {
    id: 'tw-hall-1',
    regionId: 'tidewater',
    areaId: 'tw-hall-room',
    relLevel: [300, 300],
    storyPos: 200,
    identity: 'grass',
    philosophy: 'Patience in the reeds.',
    format: 'singles',
    leaderTeamSize: 4,
    hallMasterId: 'tw-hall-master-1',
    juniorTrainerIds: [],
    crestId: 'reed-crest',
    teaches: 'switching',
  },
]);

export const SCENES = defineContent('scene', FIXTURE_PROVENANCE, [
  {
    id: 'tw-arrival',
    regionId: 'tidewater',
    areaId: 'tw-stilt-town',
    when: '!tw-arrived',
    script: [{ cmd: 'say', speaker: 'guide', text: 'Welcome to the delta.' }],
    sets: ['tw-arrived'],
  },
]);
