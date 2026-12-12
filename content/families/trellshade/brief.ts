import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('trellshade'),
  version: 1,
  concept:
    'A ghostly sloth-lemur that haunts the old trellised walls of the capital; ivy grows out of its pale fur and its curling tail is a living vine.',
  inspiration: [
    'three-toed sloths: long hooked claws, a dark eye-stripe mask and a slow hang',
    'lemurs: a long curling tail and large eyes',
    'ivy on old garden trellises and walls',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['ivy-covered walls and courtyards', 'abandoned garden trellises at night'],
  plan: 'climber',
  motion: 'slow sway idle, as if hanging; pounce attack (a long-armed swipe)',
  typeLogic:
    'Ghost: it fades into tapering wisps below the knees and along its belly fringe, and moves without a sound. Grass: ivy roots in its fur and runs along its tail.',
  palette: { base: '#9CC0B0', second: '#EEF5EE', accent: '#4E9A48', extra: '#4B4F6A' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'legs and belly fringe tapering into wisps, no hind feet',
    grass: 'ivy leaves along the tail and over the shoulder',
  },
  hook: 'a long spiral-curled tail wound with ivy leaves',
  anchors: [
    'long hooked arms whose slate claws reach the ground',
    'a pale face disk with a dark sloth eye-stripe mask',
    'wispy tapering hind legs',
  ],
  eyes: 'sleepy, two, set in the dark eye-stripe mask; ivy-green irises; a small slate nose',
  stages: [
    {
      formId: formId('trellbud'),
      name: 'Trellbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ghost', 'grass'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'hands', 'claws', 'jaws'],
    },
    {
      formId: formId('duskfern'),
      name: 'Duskfern',
      stage: 2,
      from: formId('trellbud'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'grass'],
      change: 'A developing crest and the emerging markings of Trellshade',
      anatomy: ['legs', 'tail', 'hands', 'claws', 'jaws'],
    },
    {
      formId: formId('trellshade'),
      name: 'Trellshade',
      stage: 3,
      from: formId('duskfern'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'grass'],
      change: 'single form: a hunched pale climber on long hooked arms, its tail a curled ivy vine',
      anatomy: ['legs', 'tail', 'hands', 'claws', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other climbers; the ivy spiral tail and the wisp legs keep it apart.',
    'Archetypes avoided: a lazy pink sloth monkey; a ghostly tree stump with arms; a vine-whipped blue plant ball.',
    'Pale sage, not grey or purple, so it never reads as a stock ghost.',
  ],
  nameNotes: 'Trellis + shade (a ghost). Single form.',
  alternates: ['Trellghast', 'Tendrishade'],
  lore: 'Gardeners leave the ivy on a wall a Trellshade has chosen; cut it, and the vines grow back by dawn.',
};
