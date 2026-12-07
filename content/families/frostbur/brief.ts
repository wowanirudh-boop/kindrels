import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-3-45 (forms: sh-3-45-a = frostbur, sh-3-45-b = frostmantle, sh-3-45-c = frostbruin), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('frostbur'),
  version: 1,
  concept:
    'A cloud-forest bear draped in hanging beard-lichen that frosts over with hoarfrost each night; the lichen grows from a shoulder tuft into a mantle and finally a frosted forest on its hump.',
  inspiration: [
    'spectacled bear of misty mountain forests, with pale eye rings',
    'beard lichen (old-man’s-beard) hanging in long tassels from branches',
    'hoarfrost crystals on a cold morning',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 2, regions: ['terrace', 'sky-shelf'] },
  habitats: ['cloud forest above the terraces', 'misty island woods of the sky shelf'],
  plan: 'heavy',
  motion: 'slow breathe idle (the tassels sway); slam attack',
  typeLogic:
    'Grass: the lichen grows on it and it carries a little forest. Ice: hoarfrost settles on the lichen and its claws are clear ice crystals.',
  palette: { base: '#8FB39A', second: '#EAF4F2', accent: '#8CCFE6', extra: '#3E4A45' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'sage-green fur and hanging lichen tassels, a mossy mound on the hump',
    ice: 'hexagonal ice-crystal claws and faceted crystals in the frosted lichen',
  },
  hook: 'frosted lichen tassels hanging from the shoulder hump',
  anchors: [
    'pale frost spectacle rings round the eyes and a frost-white muzzle',
    'ice-blue crystal claws',
    'small round ears and a dark nose',
  ],
  eyes: 'gentle with ice-blue irises (a calm, shy forest bear); pale spectacle rings',
  stages: [
    {
      formId: formId('frostbur'),
      name: 'Frostbur',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'ice'],
      change: 'base: a round cub with a big head and a small frosted lichen tuft on its shoulders',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('frostmantle'),
      name: 'Frostmantle',
      stage: 2,
      from: formId('frostbur'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'ice'],
      change: 'grows a shoulder hump; the lichen spreads into a mantle of long frosted tassels over it',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('frostbruin'),
      name: 'Frostbruin',
      stage: 3,
      from: formId('frostmantle'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'ice'],
      change:
        'a massive bear, head held low; its hump carries a frosted lichen forest of tassels and tall ice crystals',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Shagling line (stepped stone ridge, yak); this line has no ridge or horns, only hanging lichen and crystals.',
    'Archetypes avoided: a white polar bear with an icy beard; a cub with a crescent on its chest; a bear with a tree on its back.',
    'The green comes from fur and lichen, the ice only from crystals and frost tips, so it is never a snow-white bear.',
  ],
  nameNotes:
    'Frost + bur (a burr, a small rough ball; a cub); frost + mantle; frost + bruin (an old word for a bear).',
  alternates: ['Lichenbear', 'Rimeursa'],
  lore: 'Travellers lost in the cloud forest follow the tinkling of a Frostmantle’s frozen tassels down to the terraces.',
};
