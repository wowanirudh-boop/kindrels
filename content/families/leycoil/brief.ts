// Catalog slot: fj-x1-03
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('leycoil'),
  version: 1,
  concept:
    'A copper centipede from the old fjord copper mines; its back plates are bright worked copper, its antennae are wound like coils and sparks snap between its legs.',
  inspiration: [
    'giant centipedes and their trailing hind legs',
    'copper ore, verdigris and wire-wound induction coils',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['abandoned copper-mine galleries', 'spoil heaps above the fjord'],
  plan: 'myriapod',
  motion: 'slither idle, the front third reared up; strike attack with the venom claws',
  typeLogic:
    'Electric: it carries the charge of the copper it eats; its antennae are wound coils and zigzag sparks jump between its legs.',
  palette: { base: '#EC7A2C', second: '#2F8A7C', accent: '#72F0FF', extra: '#F6D58C' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag sparks between the legs and tightly wound coil antennae',
  },
  hook: 'two long coil-wound antennae swept back from a reared head',
  anchors: [
    'overlapping copper back plates',
    'verdigris jointed legs and trailing hind legs',
    'brass coil windings and venom claws',
  ],
  eyes: 'bead, two, close together on the head shield',
  stages: [
    {
      formId: formId('leydot'),
      name: 'Leyglint',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['electric'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('runehelix'),
      name: 'Runehelix',
      stage: 2,
      from: formId('leydot'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'A developing crest and the emerging markings of Leycoil',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('leycoil'),
      name: 'Leycoil',
      stage: 3,
      from: formId('runehelix'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change:
        'single form: a long copper centipede, its front plates reared up in an S, its coil antennae swept back and sparks under its legs',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other myriapods and serpents; Leycoil keeps clear plates and jointed legs, never a smooth tube.',
    'Archetypes avoided: a purple poison centipede wheel; a fire centipede with a glowing belly; a bolt-headed electric worm.',
    'The coils are part of the antennae, never wires or a machine part.',
  ],
  nameNotes: 'Ley (an energy line) + coil. Plain compound in the batch letter.',
  alternates: ['Cuprileg', 'Wirepede'],
  lore: 'Miners knew a seam was rich when the dark ahead of them started to crackle.',
};
