// Catalog slot: fw-leg-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('conewraith'),
  version: 2,
  concept:
    'The wanderer of the fossil cliffs: the colossal ghost of an ancient straight-shelled cephalopod, a very long, straight, tapering cone shell in pale spectral lilac ringed with chamber walls and threaded by a dusky central tube, with a hooded head, big glowing eyes and a short fan of arms at the open end; its far tip and its underside fade into pale streaming wisps as it drifts above the ground.',
  inspiration: [
    'orthocones: ancient cephalopods with long, straight, cone-shaped chambered shells and a central siphuncle tube, common as fossils in cliff limestone',
    'the hooded head and many short arms of living shelled cephalopods',
    'will-o-the-wisp lights and torn ghost veils drifting over old ground at night',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds fossil cliffs at night', 'primordial caverns (fossil galleries)'],
  plan: 'tentacled',
  motion: 'hover idle, drifting slowly nose-first with its wisps streaming behind; strikes with its arms',
  typeLogic:
    'Ghost: the spirit of a creature long turned to stone, pale and drifting, its long shell fading into streaming wisps at the tip and along its underside; it wanders the cliffs where its fossil lies.',
  palette: { base: '#ECE4F6', second: '#AE8AC2', accent: '#4A2E64', extra: '#8FE3D6' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost:
      'pale ghost-white wisps streaming from the shell tip and underside, glowing eyes, no feet, drifting above the ground',
  },
  hook: 'a very long, straight, tapering cone shell ringed with chamber walls, fading into a wisp at its far tip',
  anchors: [
    'a dusky plum hood over a small ghost-white head',
    'a short fan of ghost-white arms at the front, two tips glowing aqua',
    'a dusky central tube (siphuncle) running the length of the cone',
  ],
  eyes: 'two big glowing eyes with aqua irises under the hood',
  stages: [
    {
      formId: formId('coneling'),
      name: 'Coneling',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
    },
    {
      formId: formId('pinegeist'),
      name: 'Pinegeist',
      stage: 2,
      from: formId('coneling'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Conewraith',
      anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
    },
    {
      formId: formId('conewraith'),
      name: 'Conewraith',
      stage: 3,
      from: formId('pinegeist'),
      cls: 'xl',
      scale: 1,
      types: ['ghost'],
      change:
        'single legendary form: a short, thick, straight cone shell laid nearly level, in three bold value steps (lilac, two broad dark chamber bands, a ghost-white rear) streaming off its tip in one smooth wisp; a big ghost-white head under a large dark hood with very large glowing eyes sits in the open end over three thick arms curling under (hook: the cone; features: the hood and the arms)',
      anatomy: ['tentacles', 'noLegs', 'shell', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: other tentacled forms (mantle over arms); the long straight ringed cone set behind the head is the read.',
    'Archetypes avoided: a spiral-shelled fossil with tentacles and a face in the opening; a squid-ghost with a crown; a jellyfish ghost with a frilled cap; a narwhal tusk or a drill; a bird wing (the wisps are pale and stream back, never feathered).',
    'No coil anywhere: the shell is a straight cone with chamber rings, and the creature drifts nose-first with its wisps trailing.',
  ],
  nameNotes:
    'Wraith (a ghost) + coil; the coil half no longer fits the straight cone (proposed replacements in the report; not renamed).',
  alternates: ['Wraithspire', 'Conewraith', 'Spectrocone'],
  lore: 'Fossil hunters on the cliffs leave the longest cone fossils where they lie: the Conewraith comes back at night to look for its shell.',
};
