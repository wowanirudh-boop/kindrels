// Catalog slot: fw-x2-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('whambud'),
  version: 1,
  concept:
    'A dome-headed dinosaur of the ancient grassland that settles every argument by head-butting: a small biped with a thick bony dome that grows into a charging bruiser with a spiked, ringed dome.',
  inspiration: [
    'thick-skulled dome-headed dinosaurs (bony dome and rim knobs)',
    'rams and musk oxen butting heads in the rut',
    'boxers and wrestlers squaring up',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds ancient grassland', 'First Wilds fossil cliffs (foot of the cliffs)'],
  plan: 'theropod',
  motion: 'Whambud breathes in a bouncy stance and lunges head first; Whamdome breathes low and slams',
  typeLogic:
    'Fighting: it fights with its whole body behind one blow. The shape cue is a big trapezoid stance on strong feet and a battering dome; the colour cue is the warm burnt-orange hide.',
  palette: { base: '#D2603A', second: '#F2E2C0', accent: '#7E2E22' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting:
      'a wide stance on big three-toed feet, a heavy bone dome as a battering ram, a squared-up trapezoid body',
  },
  hook: 'a thick domed skull on a bright-orange biped, its crown bare cream bone with growth rings',
  anchors: [
    'burnt-orange hide with dark rust stripes across the back',
    'a domed skull: orange hide wraps its sides, bare cream bone shows on the crown with growth rings, and skin-covered knobs grow from its rim',
    'strong legs on long three-toed feet with cream claws, small two-clawed arms',
  ],
  eyes: 'round and large at stage 1, stern at stage 2; the face sits under the front edge of the dome',
  stages: [
    {
      formId: formId('whambud'),
      name: 'Whambud',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        'base: a small upright biped with a big head under a thick domed skull with a cream bone crown and rim knobs, a short tail and small arms',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('whamdome'),
      name: 'Whamdome',
      stage: 2,
      from: formId('whambud'),
      cls: 'l',
      scale: 1,
      types: ['fighting'],
      change:
        'grows heavy and charges head-down; the dome grows growth rings and a crown of bone spikes (the one new feature)',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level up after winning battles with physical moves.',
    },
  ],
  lookAlikeWatch: [
    'Must not read as a blue-grey dome-headed fossil dinosaur with a grey skull cap: orange hide, cream dome, and it stands on two legs with a tail.',
    'Not a horned ram: the dome is smooth and rounded with knobs and spikes on its rim, never curled horns.',
    'Archetypes avoided: a round pink head-banger with a helmet; a grey rhino-headed biped with a drill horn.',
  ],
  nameNotes: 'Wham + bud (a young one); wham + dome. Shared "Wham" prefix.',
  alternates: ['Thudlet', 'Domebash'],
  lore: 'Whamdomes butt heads on the grassland at dawn; the sound carries to the fossil cliffs, where the old rings in their domes are read like tree rings.',
};
