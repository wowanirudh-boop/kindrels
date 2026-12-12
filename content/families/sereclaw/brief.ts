import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sereclaw'),
  version: 1,
  concept:
    'A dead-leaf mantis that hides as a withered wine-red leaf in the canopy and strikes with crescent raptorial forelegs.',
  inspiration: [
    'dead-leaf mantises: a leaf-shaped shield over the thorax, leaf-lobed abdomen, wings veined like a dry leaf',
    'the folded strike of a praying mantis and the curved hooks of a sickle',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['leaf litter on high branches', 'withered vines over the ruins'],
  plan: 'mantid',
  motion: 'sway idle like a leaf in the wind; strike attack with the forelegs',
  typeLogic:
    'Bug: six jointed legs, compound eyes, a segmented abdomen. Dark: crescent forelegs with hooked tips and dark spines, an ambusher hidden as a dead leaf.',
  palette: { base: '#7A3B4E', second: '#D9A27A', accent: '#2B1B2E', extra: '#B8687A' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'six jointed legs, compound eyes, banded abdomen segments',
    dark: 'crescent raptorial forelegs ending in dark hooks, with dark spines',
  },
  hook: 'crescent raptorial forelegs with dark hooks, held under a veined leaf-shaped shield',
  anchors: [
    'wine-red veined leaf shapes on thorax and abdomen',
    'tan underside and walking legs',
    'compound eyes on a triangular head',
  ],
  eyes: 'compound, two, dark irises, at the top corners of a triangular head',
  stages: [
    {
      formId: formId('sereclaw'),
      name: 'Sereclaw',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'dark'],
      change:
        'base: a wingless nymph with a leaf shield on its neck and its leaf-lobed abdomen curled up over its back',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('sereslash'),
      name: 'Sereslash',
      stage: 2,
      from: formId('sereclaw'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'dark'],
      change: 'A developing crest and the emerging markings of Sereblade',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('sereblade'),
      name: 'Sereblade',
      stage: 3,
      from: formId('sereslash'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'dark'],
      change:
        'adult: the neck shield grows into a tall hooded leaf crest, leaf-veined wings fold over the abdomen, and the blades are raised to strike',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Archetype avoided: a green grass mantis with scythe arms; this one is wine-red and leaf-shaped, with hooks not blades of metal.',
    'Archetype avoided: a walking leaf with a face; it has a real mantis head, six legs and segmented abdomen.',
    'No orchid petals or flower parts.',
  ],
  nameNotes: 'Sere (withered, dry) + claw; sere + blade.',
  alternates: ['Witherclaw', 'Leafreaper'],
  lore: 'In autumn the canopy holds more Sereclaws than leaves; nobody can tell which until one moves.',
};
