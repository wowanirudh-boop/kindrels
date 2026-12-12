import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gelmoth'),
  version: 1,
  concept:
    'A furry alpine moth of the snow-capped observatory range whose frost-scaled wings build up static in the dry cold and shed it as sparks along their edges.',
  inspiration: [
    'high-alpine moths that fly in snow (winter and tiger moths), with plumed antennae and dense body fur',
    'hoarfrost scales on glass and static crackle in dry mountain air',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the snow-capped observatory range', 'cold nights around the observatory dome'],
  plan: 'moth',
  motion: 'hover idle with a quick wing shiver; swoop attack',
  typeLogic:
    'Electric: the frost scales rub and charge as it flies, and the charge leaps off the wing edges as zigzag sparks. Ice: it lives in snow, its scales are hoarfrost and its eyespots are ice crystals.',
  palette: { base: '#A9D8EE', second: '#24427A', accent: '#FFD93A', extra: '#F7FBFF' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'a yellow zigzag spark band along the wing edges, spark tips',
    ice: 'pale cyan frost scales, hexagonal ice-crystal eyespots',
  },
  hook: 'ice-cyan wings with a jagged icicle fringe, a navy margin and a yellow zigzag spark band',
  anchors: ['plumed white antennae', 'deep-blue banded furry body with a white frost ruff', 'compound eyes'],
  eyes: 'compound, two, large on a small furry head, yellow iris glint',
  stages: [
    {
      formId: formId('gelmoth'),
      name: 'Gelmoth',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['electric', 'ice'],
      change:
        'base: a small plump fluffy moth with a big head and stubby plumes, wings held upright over its back, spark band on the wing edges',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('gelsilk'),
      name: 'Gelsilk',
      stage: 2,
      from: formId('gelmoth'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'ice'],
      change: 'A developing crest and the emerging markings of Gelivolt',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('gelivolt'),
      name: 'Gelivolt',
      stage: 3,
      from: formId('gelsilk'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'ice'],
      change:
        'broad wings thrown wide open with hexagonal ice-crystal eyespots and a long trailing hind-wing tail; a white frost collar at the neck; long feathered antennae end in spark tips',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Choirwing (spread wings); keep the frost-blue colour and zigzag spark edge as the read.',
    'Archetypes avoided: a fire moth with a sun-orange wing fan; a fuzzy white snow moth larva; a large-eyed purple dust moth.',
  ],
  nameNotes:
    'Slot sw-x2-04. Gel (Latin gelu, frost) + moth; geli- (frost) + volt (spark). Shared morpheme: "gel".',
  alternates: ['Gelwing', 'Frostatic'],
  lore: 'Astronomers at the dome blame Gelivolts for the crackle on their night recordings.',
};
