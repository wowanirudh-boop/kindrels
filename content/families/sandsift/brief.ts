import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sandsift'),
  version: 2,
  concept:
    'A desert snake that rears its neck in an S-curve; its tail curls into a loop, and at the final the loop becomes a star map.',
  inspiration: [
    'sidewinder snakes and the S-shaped tracks they leave on dunes',
    'star charts that join dots into figures',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['dunes', 'the observatory ruins'],
  plan: 'serpent',
  motion: 'slither idle (the S-neck sways); strike with the head',
  typeLogic:
    'Terra: it lives in and shapes the sand. Astra arrives at night, when its spots line up with the stars.',
  palette: { base: '#E6B96E', second: '#A0603A', accent: '#4C59C9', extra: '#FFF1D2' },
  typeCueSlot: 'base',
  shapeCues: {
    terra: 'a long flat-bottomed body resting on the sand',
    astra: 'pale dot cluster linked into a figure on an indigo ring',
  },
  hook: 'a raised S-curve neck; the tail curls into a loop; at the final a night-blue star stripe runs down the back',
  anchors: ['sand body with a pale chin stripe', 'round umber spots', 'rounded head held high on the S-neck'],
  eyes: 'round, large and glossy, set back on the head; a small smile line',
  stages: [
    {
      formId: formId('sandsift'),
      name: 'Sandsift',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change: 'base: a short body on the sand, a small S-neck, two umber spots',
      anatomy: ['noLegs', 'jaws', 'tail'],
    },
    {
      formId: formId('duneloop'),
      name: 'Duneloop',
      stage: 2,
      from: formId('sandsift'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'adds the tail loop; three spots',
      anatomy: ['noLegs', 'jaws', 'tail'],
    },
    {
      formId: formId('starwinder'),
      name: 'Starwinder',
      stage: 3,
      from: formId('duneloop'),
      cls: 'l',
      scale: 1,
      types: ['terra', 'astra'],
      change: 'rears tall; the spots become pale stars on a night-blue stripe along the back',
      anatomy: ['noLegs', 'jaws', 'tail'],
      branchNote: 'Suggested condition for progression: evolves at night.',
    },
  ],
  lookAlikeWatch: [
    'Brief v2 after two revision loops: the first pose (body in tall dune humps) read as a camel, so the body now lies flat with a raised S-neck.',
    'No sand-funnel or trumpet head; the head is a plain rounded wedge.',
    'Archetypes avoided: a giant rock-segment serpent; a cobra with a hood pattern; a desert snake with a funnel mouth.',
  ],
  nameNotes:
    'Sand + sift; dune + loop; star + winder (sidewinder). Linked by the winding sound and the sand idea.',
  alternates: ['Dunewind', 'Siftcoil'],
  lore: 'Old maps of the desert sky were copied from the backs of sleeping Starwinders.',
};
