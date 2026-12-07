// Catalog slot: ic-x2-10 (forms ic-x2-10-a, ic-x2-10-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('seedgaze'),
  version: 1,
  concept:
    'A sunflower of the farm plains that turns to watch you: a leafy bud-headed plant creature framed by a sunflower frill whose seed disc spirals hypnotically.',
  inspiration: [
    'sunflowers, which track the sun across the sky, and the golden-angle spiral of their seeds',
    'a frilled lizard spreading its frill behind its head to stare a rival down',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (sunflower fields)', 'capital wards (allotments and railway verges)'],
  plan: 'plant',
  motion: 'slow sway idle, the bloom turning to follow the foe; strike attack (a leaf slap and a stare)',
  typeLogic:
    'Grass: a hairy-stemmed sunflower on root feet with leaf hands. Psychic: the seed disc is a golden-angle spiral that holds the eye, and its gaze always turns to follow you.',
  palette: { base: '#F2C230', second: '#5E9A3A', accent: '#743C70', extra: '#8A5A34' },
  typeCueSlot: 'second',
  shapeCues: {
    grass: 'leaf ovals: broad leaf hands, sepal tufts, a hairy stem on root toes',
    psychic: 'circles and radial symmetry: a round disc ringed by petals, its seeds in a golden-angle spiral',
  },
  hook: 'a sunflower frill behind the head: a gold petal ruff round a plum seed disc spiralled with seeds',
  anchors: ['green bud head with a sepal tuft and wide plum-irised eyes', 'broad leaf hands', 'root toes'],
  eyes: 'wide (round, staring), two, plum iris; a small smile line under them',
  stages: [
    {
      formId: formId('seedgaze'),
      name: 'Seedgaze',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'psychic'],
      change:
        'base: a short hairy-stemmed sprout with two leaf hands and a sunflower frill behind its bud head',
      anatomy: ['roots', 'hands'],
    },
    {
      formId: formId('swivelgaze'),
      name: 'Swivelgaze',
      stage: 2,
      from: formId('seedgaze'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'psychic'],
      change:
        'a tall twisted stalk that swivels the head round; the disc doubles in size and a mane of long petals trails down the back of the neck',
      anatomy: ['roots', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other plant-plan forms; the disc sits behind a real head as a frill, never as a face with eyes stuck on it.',
    'Archetypes avoided: a sunflower with a smiling face in its disc; a seed creature with a leaf on its head; a flower-ruffed lion.',
  ],
  nameNotes: 'Seed + gaze; swivel (it turns to follow you) + gaze. Shared "-gaze".',
  alternates: ['Sunstare', 'Spiralbloom'],
  lore: 'In a Seedgaze field every bloom faces the traveller, not the sun.',
};
