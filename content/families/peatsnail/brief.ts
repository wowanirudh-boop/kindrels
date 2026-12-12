import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('peatsnail'),
  version: 1,
  concept:
    'A land snail whose shell is a clod of peat torn from a shattered island, with grass on top and roots hanging below; it grows into a barrow-mound with a sapling.',
  inspiration: [
    'land snails: a muscular foot, two eye stalks with a pair of short feelers, a coiled shell',
    'peat turves cut and stacked to dry, and grassy burial barrows',
    'clods of earth torn loose with their roots still hanging',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the shattered island’s broken edges', 'damp peat banks under the meadow islands'],
  plan: 'shelled',
  motion: 'breathe idle, the eye stalks swaying; slam attack with the shell',
  typeLogic:
    'Terra: the shell is a flat-bottomed mound of earth. Grass: grass grows on it and roots hang from it, and the final mound carries a sapling.',
  palette: { base: '#B07D45', second: '#E6DDB2', accent: '#7DB043', extra: '#5B3A22' },
  typeCueSlot: 'base',
  shapeCues: {
    terra: 'flat-bottomed mounds: the peat shell sits flat on the foot like a cut turf; ochre and umber',
    grass: 'sprouts: grass tufts on the clod and a sapling on the barrow',
  },
  hook: 'a flat-bottomed peat-clod shell with grass tufts on top and roots dangling below',
  anchors: [
    'umber peat shell with a spiral growth line pressed into its side',
    'pale clay-cream snail body with two eye stalks and short feelers',
    'grass tufts above, dark roots below',
  ],
  eyes: 'round house eyes in cream bulbs at the tips of two eye stalks; a small smile on the head',
  stages: [
    {
      formId: formId('peatsnail'),
      name: 'Peatsnail',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'base: a small snail tucked under a tall domed peat clod for a shell (a dark soil stratum under the grass), grass tufts on top and roots hanging below',
      anatomy: ['shell', 'noLegs', 'roots'],
    },
    {
      formId: formId('peatshell'),
      name: 'Peatshell',
      stage: 2,
      from: formId('peatsnail'),
      cls: 'm',
      scale: 1,
      types: ['terra', 'grass'],
      change: 'A developing crest and the emerging markings of Peatbarrow',
      anatomy: ['shell', 'noLegs', 'roots'],
    },
    {
      formId: formId('peatbarrow'),
      name: 'Peatbarrow',
      stage: 3,
      from: formId('peatshell'),
      cls: 'l',
      scale: 1,
      types: ['terra', 'grass'],
      change:
        'the shell grows into a long low barrow-mound banded with soil strata and a sapling takes root on top, its roots showing as a lattice under the mound; the front of the foot rears up tall on a long neck',
      anatomy: ['shell', 'noLegs', 'roots'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a turtle or quadruped with a tree on its back. This is a snail with no legs: a long cream foot, eye stalks, and the sapling stays small and to one side of a low mound.',
    'Archetypes avoided: a hermit crab in a found shell; a slug with a mushroom on its back. The clod is the snail’s own shell, with a spiral growth line, never an object it carries.',
    'Roster: other shelled and terra mounds; keep the eye stalks and the hanging roots.',
  ],
  nameNotes: 'Peat + snail; peat + barrow (a burial mound).',
  alternates: ['Turfsnail', 'Peatwhorl'],
  lore: 'Islanders who find a Peatbarrow asleep on a ledge leave it be: the sapling on its back is said to be the seed of the next island.',
};
