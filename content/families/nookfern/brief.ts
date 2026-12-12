import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('nookfern'),
  version: 1,
  concept:
    'A chestnut mouse-deer whose antlers are fern fiddleheads, curled on the fawn and unfurled into fronds on the adult, with leaf-shaped dapples on the coat.',
  inspiration: [
    'the tiny forest-floor mouse-deer (chevrotain) with its high rump and pencil legs',
    'tree-fern fiddleheads uncurling into fronds',
  ],
  catalog: {
    kind: 'shared',
    home: 'canopy',
    tier: 6,
    regions: ['tidewater', 'terrace', 'canopy', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'rainforest understorey under the canopy',
    'overgrown ruins and fern-filled step-pyramid terraces',
    'sinkhole rims and the vine-choked aqueduct',
    'Tidewater coastal thickets and terraced valley edges',
    'Sky-Shelf cloud forest, Iron Capital parks and the First Wilds',
  ],
  plan: 'ungulate',
  motion: 'breathe idle with a flick of the ears; lunge attack with the fronds lowered',
  typeLogic:
    'Grass: its antlers are living fern, curled sprouts that unfurl into leaf fronds (green accent).',
  palette: { base: '#B5583C', second: '#F2DDBF', accent: '#5FA83E', extra: '#3E2A26' },
  typeCueSlot: 'accent',
  shapeCues: {
    grass: 'fern sprouts and leaflet fronds on the brow; leaf-shaped dapples on the coat',
  },
  hook: 'fern antlers: two curled fiddleheads on the fawn, unfurled fronds with curled tips on the adult',
  anchors: [
    'chestnut coat with leaf-shaped cream dapples',
    'cream throat and belly',
    'slender legs on small dark hooves',
    'big dark round eyes and a small dark nose',
  ],
  eyes: 'round, two, large and dark, set high on the head behind a short muzzle',
  stages: [
    {
      formId: formId('nookfern'),
      name: 'Nookfern',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change: 'base: a round-backed fawn with a big head, thin legs and two curled fiddlehead nubs',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('nookfrond'),
      name: 'Nookfrond',
      stage: 2,
      from: formId('nookfern'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Nookhart',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
    {
      formId: formId('nookhart'),
      name: 'Nookhart',
      stage: 3,
      from: formId('nookfrond'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'stands tall on a raised neck; the fiddleheads unfurl into two fern-frond antlers with curled tips',
      anatomy: ['legs', 'tail', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other ungulates and quadrupeds; the fern antlers and leaf dapples are the read.',
    'Archetypes avoided: a quadruped with a plant bulb on its back (the plant grows only from the brow); a spotted fawn with seasonal coats; a small brown fox with a cream ruff (no ruff, no bushy tail).',
    'Fronds stay leafy and soft, never branching bone antlers.',
  ],
  nameNotes:
    'Nook (a hidden corner of the forest floor) + fern; + hart (a stag). Catalog slot sh-2-20; form slots sh-2-20-a Nookfern, sh-2-20-b Nookhart.',
  alternates: ['Fiddlefawn', 'Frondfawn'],
  lore: 'A Nookhart sheds its fronds in the dry season, and new fiddleheads curl up where they fall.',
};
