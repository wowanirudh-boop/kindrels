// Catalog slot: sk-x1-03 (sk-x1-03)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rootbarrow'),
  version: 1,
  concept:
    'A massive meadow-island grazer whose humped back is a flat-topped barrow of earth: grass grows on top and roots hang down its flanks.',
  inspiration: [
    'hippopotamus (broad low muzzle, barrel body) and giant ground sloth (shaggy coat, curved claws)',
    'grassy burial barrows and the turf of floating meadow islands',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['meadow islands of the Sky Shelf', 'soft turf beside the gravity waterfall'],
  plan: 'heavy',
  motion: 'breathes slowly with a grass sway; slams with its whole weight',
  typeLogic:
    'Terra: its back is a living mound of soil, and it compacts the turf it grazes; the flat-topped barrow carries the Terra cue.',
  palette: { base: '#6F8F4E', second: '#8A6644', accent: '#C9DE6E', extra: '#E6D2A6' },
  typeCueSlot: 'second',
  shapeCues: {
    terra: 'a flat-topped, flat-bottomed earth barrow on the back; heavy low mass; pillar legs',
  },
  hook: 'a flat-topped earth barrow for a hump, with meadow grass on top and pale roots dangling down the flanks',
  anchors: [
    'moss-green shaggy coat with a fringed belly',
    'broad soil-brown hippo muzzle with big nostrils',
    'short pillar legs with curved cream claws',
  ],
  eyes: 'sleepy (heavy-lidded, calm), two, high on the head above the muzzle',
  stages: [
    {
      formId: formId('rootling'),
      name: 'Rootling',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['terra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws', 'roots'],
    },
    {
      formId: formId('moundroot'),
      name: 'Rootheave',
      stage: 2,
      from: formId('rootling'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'A developing crest and the emerging markings of Rootbarrow',
      anatomy: ['legs', 'jaws', 'claws', 'roots'],
    },
    {
      formId: formId('rootbarrow'),
      name: 'Rootbarrow',
      stage: 3,
      from: formId('moundroot'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change: 'single form: a massive shaggy grazer carrying a grassy earth barrow with dangling roots',
      anatomy: ['legs', 'jaws', 'claws', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other heavy brown or green grazers; keep the flat barrow top and the hanging roots as the read.',
    'Archetypes avoided: a turtle with a tree on its shell; a hippo with a flower on its back; a rock-armoured rhino.',
    'No shell, no tree and no flowers: only turf, soil and roots, and the coat stays fur.',
  ],
  nameNotes: 'Root + barrow (an earth mound). Single form.',
  alternates: ['Rootmound', 'Turfbarrow'],
  lore: 'Herders on the meadow islands mark old Rootbarrows by the height of the grass on their backs.',
};
