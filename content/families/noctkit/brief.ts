import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('noctkit'),
  version: 1,
  concept:
    'A black jungle cat whose rosettes glow electric yellow in the dark; the cub grows into a sleek night jaguar with crackling rosette rings, a static-charged ruff along the nape and a long ringed tail.',
  inspiration: [
    'black jaguars, whose rosettes still show faintly through the dark coat',
    'bioluminescent fungus rings on the rainforest floor at night',
    'static electricity raising fur',
  ],
  catalog: { kind: 'shared', home: 'canopy', tier: 2, regions: ['canopy', 'first-wilds'] },
  habitats: [
    'Canopy Ruins rainforest canopy and overgrown ruins',
    'Canopy Ruins vine-choked aqueduct',
    'First Wilds night forest',
  ],
  plan: 'quadruped',
  motion: 'breathe idle with a slow tail curl; pounce attack',
  typeLogic:
    'Electric/Dark: a near-black indigo coat (dark cue: near-black, crescent ears and claws) lit by glowing yellow rosette rings (electric cue: yellow, sharp spark tips on the nape ruff).',
  palette: { base: '#2E2F4C', second: '#5E5F8C', accent: '#FFD83A', extra: '#7FE8FF' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'glowing ring rosettes and sharp spark-tipped fur on the nape; never a zigzag tail',
  },
  hook: 'glowing electric-yellow rosettes on the dark coat',
  anchors: [
    'near-black indigo coat with a dusky muzzle, chest and inner ears',
    'glowing yellow ring rosettes on body and tail',
    'yellow eyes with slit pupils',
  ],
  eyes: 'slit, two, electric-yellow iris; round and wide on the cub, narrower on the final',
  stages: [
    {
      formId: formId('noctkit'),
      name: 'Noctkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'dark'],
      change: 'base: a big-headed cub with oversized paws, a few glowing rosettes and a curled-up tail',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('noctvolt'),
      name: 'Noctvolt',
      stage: 2,
      from: formId('noctkit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'dark'],
      change:
        'a long low prowling jaguar with rosette rings all along the flank and a long ringed tail; adds a static-charged ruff of spiky fur along the nape',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other cats and canines; the read is the black coat with glowing ring rosettes, not stripes or a mane.',
    'Archetypes avoided: a small yellow electric rodent with red cheek circles and a zigzag tail; a blue-black electric lion with a star-tipped tail; a black cat with a golden ring on its brow.',
    'No cheek circles, no forehead mark, and the tail curls smoothly (no zigzag).',
  ],
  nameNotes:
    'Nocturnal + kit; nocturnal + volt. Catalog slot sh-2-44; form slots sh-2-44-a (Noctkit), sh-2-44-b (Noctvolt).',
  alternates: ['Nightkit', 'Nightvolt'],
  lore: 'Ruin guides count rosettes in the dark: the more they see, the closer the Noctvolt is.',
};
