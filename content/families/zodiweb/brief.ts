import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zodiweb'),
  version: 3,
  concept:
    'A night spider with two huge forward eyes and a plump ink-blue abdomen marked with a pale gold orb-web disc, its banded legs held together in pairs. It grows into a net-caster that rears on its hind legs and spreads a square star-beaded silk net in its front four, or, in First Wilds storms, into a long storm spider that lunges with its front legs raised and a gold lightning bolt across its web disc.',
  inspiration: [
    'net-casting (ogre-faced) spiders: two enormous forward-facing eyes, legs held in pairs, and a small rectangular silk net held stretched between the front four legs',
    'orb weavers: a round abdomen and the wheel of an orb web, here worn as a marking',
    'star charts and lightning forks',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['tidewater', 'first-wilds'] },
  habitats: ['First Wilds tidal estuary reeds at night', 'Tidewater pier pilings'],
  plan: 'arachnid',
  motion: 'sway idle (Zodispin sways with its net spread); pounce attack',
  typeLogic:
    'Dark: an ink-blue night hunter with two huge gold-ringed eyes. Astra: a pale gold orb-web disc on the abdomen like a star chart; Zodispin casts a silk net with a gold star bead. Regional branch: in First Wilds thunderstorms a gold zigzag bolt lights across the web disc and a forked spark crackles at the spinnerets (electric).',
  palette: { base: '#25587A', second: '#EBD9A0', accent: '#FFCF4A', extra: '#162A3E' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'an ink-blue body with two huge gold-ringed night eyes',
    astra: 'a pale gold orb-web disc on the abdomen; a square silk net with a gold star bead on Zodispin',
    electric: 'a gold zigzag bolt across the web disc and a forked spark at the spinnerets',
  },
  hook: 'a plump ink-blue abdomen marked with a pale gold orb-web disc, two huge forward eyes',
  anchors: [
    'ink-blue body and stout jointed legs with pale gold bands below the knees; dark ink far legs',
    'two huge eyes with gold irises facing forward',
    'a pale gold orb-web disc on the round abdomen; gold silk, star beads or bolts',
  ],
  eyes: 'two huge eyes with gold irises, facing forward (the main identity)',
  stages: [
    {
      formId: formId('zodiweb'),
      name: 'Zodiweb',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'base: a small spiderling crouched on short banded legs held in pairs, a big head with two huge eyes and a round abdomen tipped up behind, marked with the web disc',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodisilken'),
      name: 'Zodisilken',
      stage: 2,
      from: formId('zodiweb'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'astra'],
      change: 'A developing crest and the emerging markings of Zodispin',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodispin'),
      name: 'Zodispin',
      stage: 3,
      from: formId('zodisilken'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'astra'],
      change:
        'rears up on its hind legs, abdomen low behind; the front four legs raise and spread a square silk net crossed corner to corner with a gold star bead',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('zodivolt'),
      name: 'Zodivolt',
      stage: 3,
      from: formId('zodisilken'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'electric'],
      change:
        'long and low on spread legs, lunging with its front legs raised high; a gold zigzag bolt lights across the web disc and a forked spark crackles at the spinnerets',
      anatomy: ['legs', 'jaws'],
      branchNote:
        'Regional branch, First Wilds only: evolves from Zodiweb during a thunderstorm at level 25 or above.',
    },
  ],
  lookAlikeWatch: [
    'Nearest roster arachnids: Spindot/Spinorbit (navy legs, a pale lavender spiny star plate, a round orb web), Kavespin (dark sea-green glossy abdomen with pale tide lines) and the plum spiders Tenebrit, Cowlwhip and Lycespin. Zodiweb is a brighter ink blue with gold: a gold web disc on a dark abdomen, gold-ringed eyes, a small square net, never a real round web.',
    'Archetypes avoided: a green-and-red spider with a face pattern on its back; a yellow electric tick; a praying-mantis stance. The eyes sit on the head only; the abdomen carries the web disc, never a face.',
    'No stinger: a spider has none (anatomy legs and jaws only).',
  ],
  nameNotes:
    'Zodi- (zodiac) + web; zodi + spin; zodi + volt. The web disc and the net fit "web" and "spin"; all three keep the zodi- root.',
  alternates: ['Starweave', 'Zodiorb'],
  lore: 'Estuary fishers say every Zodispin net carries one constellation, and no two nets in a reed bed share a sky.',
};
