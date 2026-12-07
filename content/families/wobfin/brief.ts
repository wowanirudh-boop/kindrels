// Catalog slot: fw-x3-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wobfin'),
  version: 1,
  concept:
    'The first fish to walk, in three steps: a lobe-finned fish that props itself up on two fleshy fins at the tide line, a fish-amphibian whose fins have turned into stubby toed legs, and a big flat-headed amphibian with a wide maw that still swims with its fin tail.',
  inspiration: [
    'lobe-finned fishes and the deep-sea living fossil with a three-lobed tail',
    'the first four-legged amphibians of the coal swamps (flat heads, wide mouths)',
    'mudskippers hauling out on estuary mud',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds tidal estuary', 'First Wilds estuary mud flats'],
  plan: 'pinniped',
  motion: 'all three breathe low on the mud and slam forward; the tail fin sways',
  typeLogic:
    'Water: an estuary fish-amphibian, sea-teal with fringed fins. Normal: a plain, everyday living fossil with no elemental parts; the story of the family is the step from water to land.',
  palette: { base: '#4C9A8E', second: '#F2E6C8', accent: '#F0B048', extra: '#2E5E58' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'fringed fins, a three-lobed fin tail and a long smooth fish body',
  },
  hook: 'a three-lobed fringed fin tail, kept at every stage',
  anchors: [
    'sea-teal skin with deep teal spots and a cream belly and throat',
    'cream fringed fins on the back and the tail',
    'round eyes set high on the head, with amber irises',
    'a wide mouth line',
  ],
  eyes: 'round with amber irises, high on the head (stern at stage 3)',
  stages: [
    {
      formId: formId('wobfin'),
      name: 'Wobfin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'base: a lobe-finned fish lying on the mud, its chest propped up on two fleshy lobe fins with fringed tips, a three-lobed tail and two back fins',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('wobstride'),
      name: 'Wobstride',
      stage: 2,
      from: formId('wobfin'),
      cls: 'm',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'the lobe fins become four stubby legs with webbed toed feet (a small fin fringe stays on the elbow); the head flattens',
      anatomy: ['fins', 'jaws', 'tail', 'legs'],
      branchNote: 'Suggested condition: level 18.',
    },
    {
      formId: formId('wobmaw'),
      name: 'Wobmaw',
      stage: 3,
      from: formId('wobstride'),
      cls: 'l',
      scale: 1,
      types: ['water', 'normal'],
      change:
        'grows big and heavy; the flat head opens into a wide maw with cream peg teeth (the one new feature); it keeps the fin tail',
      anatomy: ['fins', 'jaws', 'tail', 'legs'],
      branchNote: 'Suggested condition: level 36.',
    },
  ],
  lookAlikeWatch: [
    'Not a blue-and-orange mudfish with head fins and cheek gills: no gills or head fins, teal and cream with spots, and a three-lobed tail.',
    'Not a pink smiling salamander with feathery gills: no external gills, a long fish body and fringed back fins.',
    'Archetypes avoided: a giant blue sea serpent-fish; a sad brown flat fish lying on the sea floor.',
  ],
  nameNotes:
    'Wob (the wobbling first steps) + fin; wob + stride; wob + maw. Shared "Wob" prefix: the walk out of the water.',
  alternates: ['Mudlobe', 'Tidewalker', 'Wadefin'],
  lore: 'Fossil-cliff scholars say every walking Kindrel owes its first step to a Wobfin hauling itself up the estuary mud.',
};
