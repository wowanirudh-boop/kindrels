import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zodiweb'),
  version: 2,
  concept:
    'A twig-thin night spider with two huge forward eyes that rests stretched along a stem, its long legs held together in pairs in an X. It grows into a net-caster that hangs head-down holding a square star-beaded net, or, in First Wilds storms, into a long low storm spider with a lightning-striped abdomen.',
  inspiration: [
    'net-casting (ogre-faced) spiders: a stick-thin body, two enormous forward-facing eyes, very long legs held in pairs, and a small rectangular silk net held stretched between the front four legs',
    'stick insects and twig mimicry: resting stretched along a stem so the body reads as a twig',
    'star charts and lightning forks',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['tidewater', 'first-wilds'] },
  habitats: ['First Wilds tidal estuary reeds at night', 'Tidewater pier pilings'],
  plan: 'arachnid',
  motion: 'sway idle on the stem (Zodispin sways on its threads); pounce attack',
  typeLogic:
    'Dark: a dusky twig-brown night hunter that hides as a stick by day; its two huge eyes glow pale gold in the dark. Astra: Zodispin casts a net beaded with gold star dots. Regional branch: in First Wilds thunderstorms the abdomen lights with a gold zigzag bolt ending in a forked spark (electric).',
  palette: { base: '#6A4E5E', second: '#E2D8F2', accent: '#F2D27E' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'a dusky twig-thin body with two huge glowing night eyes',
    astra: 'a square silk net beaded with gold star dots',
    electric: 'a gold zigzag bolt along the abdomen and a forked spark at the spinnerets',
  },
  hook: 'a stick-thin body with two huge forward eyes, long legs held in pairs',
  anchors: [
    'dusky mauve-brown stick body and long thin bent legs with pale lilac bands',
    'two huge glowing gold eyes facing forward',
    'pale lilac silk and gold star dots or bolts',
  ],
  eyes: 'two huge glowing eyes with gold irises, facing forward (the main identity)',
  stages: [
    {
      formId: formId('zodiweb'),
      name: 'Zodiweb',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'base: a small stick spider resting on the diagonal, legs held in pairs in an X (front pairs forward-up, hind pairs back-down), two huge eyes',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodispin'),
      name: 'Zodispin',
      stage: 2,
      from: formId('zodiweb'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'hangs head-down from two threads by its hind legs; the front four legs hold a square silk net beaded with gold star dots',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodivolt'),
      name: 'Zodivolt',
      stage: 2,
      from: formId('zodiweb'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'electric'],
      change:
        'stretched long and low, front leg pairs reaching forward; the abdomen lights with a gold zigzag bolt ending in a forked spark at the spinnerets',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Zodiweb during a thunderstorm at level 25 or above.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster arachnids: Spindot/Spinorbit (round orb web, spiny star plate) and Tenebrit (harvestman, pill body on very long legs). Zodiweb has a stick-thin two-part body, two huge forward eyes, legs held in pairs, and a small square net, never a round web.',
    'Archetypes avoided: a green-and-red spider with a face pattern on its back; a yellow electric tick; a praying-mantis stance. The eyes sit on the head only, the abdomen stays plain or bolt-marked.',
    'No stinger: a spider has none (anatomy legs and jaws only).',
  ],
  nameNotes:
    'Zodi- (zodiac) + web; zodi + spin; zodi + volt. The net-casting reading fits "web" and "spin" well; all three keep the zodi- root.',
  alternates: ['Starweave', 'Zodiorb'],
  lore: 'Estuary fishers say every Zodispin net carries one constellation, and no two nets in a reed bed share a sky.',
};
