// Catalog slot: fj-x2-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kuprapede'),
  version: 1,
  concept:
    'A millipede of the old copper mine whose back rings are hammered copper plates, each edged in green verdigris.',
  inspiration: [
    'giant pill and flat-backed millipedes and their ringed tergites',
    'hand-hammered copper sheet weathered green at the seams, and ore nodules in mine spoil',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the old copper mine', 'spoil heaps on the heath and moor'],
  plan: 'myriapod',
  motion: 'slither idle (a ripple down the legs); strike attack with the mandibles (Kuprocoil slams)',
  typeLogic:
    'Terra: a burrower that eats through ore-bearing ground; its plates are the copper it has taken in, and the final stage crusts with ore nodules.',
  palette: { base: '#C8642A', second: '#4FA88A', accent: '#4A3022', extra: '#EDB868' },
  typeCueSlot: 'base',
  shapeCues: {
    terra:
      'flat-bottomed ring plates in ochre copper, a low body hugging the ground; ore-nodule mounds on the final crest',
  },
  hook: 'a long run of hammered copper ring plates, each with a green verdigris rim',
  anchors: [
    'copper plates with verdigris rims',
    'many short pale-brass legs',
    'a raised dark head with hooked mandibles and long antennae',
  ],
  eyes: 'bead (small, glossy), two, on the side of the head under the antennae',
  stages: [
    {
      formId: formId('kuprapede'),
      name: 'Kuprapede',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'base: a low millipede of seven copper rings, head raised, its tail end still sunk in a spoil heap',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kupracoil'),
      name: 'Kupraspire',
      stage: 2,
      from: formId('kuprapede'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'A developing crest and the emerging markings of Kuprocoil',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('kuprocoil'),
      name: 'Kuprocoil',
      stage: 3,
      from: formId('kupracoil'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'longer, it rears its front half up from a tail coil; a crest of ore-nodule plates grows along the raised neck, a toothed copper shovel shield covers its brow, the legs of the reared half splay forward and the tail tip grows brass forceps',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift and Duneloop (long and low, but legless serpents with a cream belly band); Kuprapede has rings, legs and antennae.',
    'Archetypes avoided: a giant rock-chain serpent of round boulders; a purple-and-yellow poison centipede that rolls into a wheel. The rings are copper and green, never boulders, and it never rolls.',
  ],
  nameNotes: 'Kupr- (copper) + -pede (feet); Kupr- + coil (it rears from a coil).',
  alternates: ['Verdipede', 'Coppercoil'],
  lore: 'Miners said the old seams were found by following a Kuprapede: it only eats where the copper runs.',
};
