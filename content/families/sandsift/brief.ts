import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sandsift'),
  version: 3,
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
  palette: { base: '#D27A45', second: '#7A3B2A', accent: '#4C59C9', extra: '#FFF1D2' },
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
      change:
        'base: a hatchling sidewinding flat across the sand, only its head lifted on a small S-neck; two umber spots; soil-crusted underside',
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
      change:
        'coils its body into a loop on the sand, raises the rattle tail behind and draws the neck back in a striking S; three spots',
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
      change:
        'winds its body up into a tall tower of three stacked coils and rears from the top; the spots become pale stars on a night-blue stripe along the back',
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
