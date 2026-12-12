import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('ebbpinch'),
  version: 1,
  concept:
    'A freshwater crayfish whose tail fan has grown into a coral-ribbed swimming fin; the grown form carries one huge flat cleaver claw.',
  inspiration: [
    'freshwater crayfish: banded tail, stalked eyes, long whip antennae',
    'a kitchen cleaver and a fish fin',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 6,
    regions: ['terrace', 'starwell', 'canopy', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['rice-terrace channels', 'cold stream beds', 'estuary mud banks'],
  plan: 'crustacean',
  motion: 'breathe idle with an antenna sway; strike attack (Ebbcleaver chops down with the cleaver)',
  typeLogic:
    'Water: a stream crayfish whose tail fan is a ribbed fin (fins and long curves) and whose shell is river teal.',
  palette: { base: '#2A8FA6', second: '#F1E2C2', accent: '#E8734A', extra: '#1D4F68' },
  typeCueSlot: 'base',
  shapeCues: { water: 'a ribbed fan-tail fin and long sweeping antennae in river teal' },
  hook: 'a coral fan tail spread like a ribbed fin, kept on both stages',
  anchors: ['long sweeping whip antennae over stalked eyes', 'a banded, segmented tail'],
  eyes: 'round eyes on short stalks, two; no brows',
  stages: [
    {
      formId: formId('ebbpinch'),
      name: 'Ebbpinch',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change: 'base: a chubby crayfish with its banded tail arched over its back and the fan spread above',
      anatomy: ['claws', 'legs', 'shell', 'fins', 'tail'],
    },
    {
      formId: formId('ebbclamp'),
      name: 'Ebbclamp',
      stage: 2,
      from: formId('ebbpinch'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Ebbcleaver',
      anatomy: ['claws', 'legs', 'shell', 'fins', 'tail'],
    },
    {
      formId: formId('ebbcleaver'),
      name: 'Ebbcleaver',
      stage: 3,
      from: formId('ebbclamp'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'stretches out long and low with the fan held upright behind; the near claw grows into one huge flat cleaver with a pale cutting edge',
      anatomy: ['claws', 'legs', 'shell', 'fins', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other crustaceans; the coral fan fin and the flat cleaver blade are the reads, not a round crab shell.',
    'Archetypes avoided: a red crayfish with a star on its head; a crab with one giant round claw (the cleaver is a flat blade with a straight cutting edge, and the colour is teal).',
  ],
  nameNotes: 'Ebb (tide) + pinch; Ebb + cleaver. Shared "Ebb".',
  alternates: ['Finpinch', 'Rillclaw'],
  lore: 'An Ebbcleaver chops reeds into neat lengths and stacks them into its burrow door.',
};
