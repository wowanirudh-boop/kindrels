import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zenorbit'),
  version: 1,
  concept:
    'A fast, darting night jerboa of the red-rock desert with tall ears and star-dotted violet fur; its very long tail ends in a hoop of fur that circles a pale star like an orbit.',
  inspiration: [
    'the long-eared jerboa: huge ears, kangaroo hind legs, a long tail with a tufted tip',
    'orbit diagrams and the bright dot clusters of constellations on a night sky',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['red-rock desert at night', 'ancient grassland under open sky'],
  plan: 'hopper',
  motion: 'quick breathe idle, ears twitching and the tail hoop swaying; pounce attack (a long leaping kick)',
  typeLogic:
    'Astra: it is active only under the stars and leaps as if weightless; its fur carries constellation dots and its tail tuft is an orbit ring around a pale star.',
  palette: { base: '#5B4B9A', second: '#E9E1F4', accent: '#F4E39A', extra: '#2E2552' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra: 'an orbit ring at the tail tip, dot clusters on indigo fur, a pale star at the orbit centre',
  },
  hook: 'a very long tail curving up behind it, ending in a tilted hoop of pale fur around a gold star',
  anchors: [
    'two towering ears with lavender linings',
    'long lavender hind feet with the body crouched on folded legs',
    'pale gold star dots scattered over violet-blue fur',
  ],
  eyes: 'round, two, very large and dark (a night animal), high on the head; a small cream snout with an indigo nose',
  stages: [
    {
      formId: formId('zenpip'),
      name: 'Zenpip',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('orbitail'),
      name: 'Zentrail',
      stage: 2,
      from: formId('zenpip'),
      cls: 's',
      scale: 1,
      types: ['astra'],
      change: 'A developing crest and the emerging markings of Zenorbit',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('zenorbit'),
      name: 'Zenorbit',
      stage: 3,
      from: formId('orbitail'),
      cls: 's',
      scale: 1,
      types: ['astra'],
      change:
        'single form: crouched on long hind feet, tiny clawed hands, ears high, the orbit tail raised behind',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet (big-eared round bat) and other big-eared smalls: Zenorbit is upright on long feet, with a long ringed tail.',
    'Archetypes avoided: a small yellow electric rodent with a zigzag tail (violet, no cheek circles, the tail is a thin line ending in a ring); a pink long-eared rabbit fairy (no ribbons, no pink).',
    'The ring is a hoop of the tail tip fur, never a held or worn object.',
  ],
  nameNotes: 'Zenith + bound (a leap): it leaps towards the zenith. Single form.',
  alternates: ['Zenerboa', 'Orbijerb'],
  lore: 'Desert travellers navigate by the hoop-tailed hoppers, which always leap towards the brightest star.',
};
