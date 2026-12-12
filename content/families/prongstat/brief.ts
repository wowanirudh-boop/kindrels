import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('prongstat'),
  version: 1,
  concept:
    'A hedgehog whose spines build up static as it rolls through dry terrace grass; it sleeps curled in a crackling ball and grows into a storm hedgehog that rears up under a crown of spark spines.',
  inspiration: [
    'a hedgehog rolled into a defensive ball, snout and paws peeking out',
    'static charge on dry grass and the forked shape of lightning',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['dry terrace grass', 'stone field walls'],
  plan: 'round',
  motion:
    'Prongstat bobs and pounces as a rolling ball; Prongstorm breathes and strikes with a spine-first lunge',
  typeLogic: 'Electric: every spine kinks like a spark and its tip carries a cyan static charge.',
  palette: { base: '#E8D04A', second: '#7A5136', accent: '#3CCBEA', extra: '#F3E4C4' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'spines kinked once near the tip like a lightning fork, with cyan spark tips; a tall zigzag crown at stage 2',
  },
  hook: 'a coat of lemon spines, each kinked like a spark with a cyan tip; at stage 2 a tall crown of spark spines over the head',
  anchors: [
    'lemon spine coat with lightning-kinked points',
    'warm umber face, ears, belly fur and clawed paws',
    'a long pointed cream snout with a dark nose',
  ],
  eyes: 'round dark eyes on the face at stage 1; keen, slightly lidded at stage 2',
  stages: [
    {
      formId: formId('prongstat'),
      name: 'Prongstat',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['electric'],
      change:
        'base: a hedgehog rolled almost shut, the spine coat a spiky ball; the snout, a round ear, the belly fur and three clawed paws peek out at the front',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('prongcharge'),
      name: 'Prongcharge',
      stage: 2,
      from: formId('prongstat'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change: 'A developing crest and the emerging markings of Prongstorm',
      anatomy: ['legs', 'claws'],
    },
    {
      formId: formId('prongstorm'),
      name: 'Prongstorm',
      stage: 3,
      from: formId('prongcharge'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change:
        'half uncurls and rears on jointed hind legs, forepaws raised; the spines over the head grow into a tall crown of spark spines',
      anatomy: ['legs', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a rodent: no cheek circles, no long ears, no zigzag tail; a long pointed snout and a spine coat instead.',
    'Archetypes avoided: a fast blue running hedgehog with swept head quills; a round yellow electric mouse; a spiky ball with only eyes on it.',
    'The face, ear and paws must always show, so the ball reads as a curled animal, not a seed or a burr.',
  ],
  nameNotes: 'Bristle + static; bristle + storm. Both stages keep the Brist- prefix.',
  alternates: ['Staticurl', 'Zaphog'],
  lore: 'On dry evenings terrace farmers hear a Prongstat before they see it: the grass ticks as it rolls past.',
};
