import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('palipede'),
  version: 1,
  concept:
    'A blind cave millipede, pale as a ghost, with glowing teal pores along its side and a tail that thins into drifting wisps.',
  inspiration: [
    'blind, unpigmented cave millipedes with ringed segments and many short legs',
    'bioluminescent cave life and the trailing wisps of a ghost light',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['flooded caves', 'root hollows under the first forests'],
  plan: 'myriapod',
  motion: 'slither idle, the legs rippling; strike attack (Phantipede strikes down from its arch)',
  typeLogic:
    'Ghost: pale lilac body, glowing pores and a tail that tapers into wisps instead of ending; the final looms in an arch. Bug: ringed segments, a leg on every segment, mandibles and antennae.',
  palette: { base: '#CFCBE0', second: '#7E7598', accent: '#4FE0C8', extra: '#4A4262' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost: 'a tail that tapers into curling wisps; pale glow pores; a looming reared arch',
    bug: 'ringed overlapping segments, a pair of short legs per segment, elbowed antennae and mandibles',
  },
  hook: 'a pale ringed millipede whose tail thins into ghostly wisps, with glowing teal pores along the side',
  anchors: [
    'pale lilac ringed segments over a dusky underside',
    'teal glowing pores and antenna tips',
    'glow eyes with teal irises',
  ],
  eyes: 'glow (pale, half-blind), two, teal irises',
  stages: [
    {
      formId: formId('palipede'),
      name: 'Palipede',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost', 'bug'],
      change: 'base: a short big-headed millipede of five rings with one wisp tail',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('shroudipede'),
      name: 'Shroudipede',
      stage: 2,
      from: formId('palipede'),
      cls: 's',
      scale: 1,
      types: ['ghost', 'bug'],
      change: 'longer and lower with eight rings; the tail splits into two wisps',
      anatomy: ['legs', 'jaws', 'tail'],
    },
    {
      formId: formId('phantipede'),
      name: 'Phantipede',
      stage: 3,
      from: formId('shroudipede'),
      cls: 'm',
      scale: 1,
      types: ['ghost', 'bug'],
      change:
        'ten rings; it rears its front third into a looming arch with the front legs hanging free; three wisps',
      anatomy: ['legs', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a green or purple poison centipede with a red face; this one is pale lilac with teal pores and no venom claws.',
    'Archetype avoided: a sheet ghost with a face; the body is a real segmented millipede with legs on every ring.',
    'Not a caterpillar: hard ringed segments, antennae with elbows, no prolegs or horn.',
  ],
  nameNotes: 'Pale + millipede; wisp + millipede; haunt + millipede.',
  alternates: ['Glimmipede', 'Ghostipede'],
  lore: 'Cave walkers follow the teal pores of a Palipede home; a Phantipede rears up to see who follows it.',
};
