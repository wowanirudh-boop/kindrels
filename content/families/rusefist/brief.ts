// Catalog slot: sh-2-18 (sh-2-18-a, sh-2-18-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rusefist'),
  version: 1,
  concept:
    'A crimson ambush mantis that boxes: its raptorial forearms end in round gold comet-head clubs dotted with star clusters, and it strikes like a falling star.',
  inspiration: [
    'praying mantises and their folded raptorial forelegs; a nymph curling its abdomen up over its back',
    'the club-like strike of a mantis shrimp',
    'comets and meteors with their bright heads and streaming tails',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 2, regions: ['starwell', 'sky-shelf'] },
  habitats: ['Sky Shelf flowering ledges', 'Starwell meteor craters'],
  plan: 'mantid',
  motion: 'a swaying boxer idle; a fast straight strike with a comet fist',
  typeLogic:
    'Astra: its clubs are comet heads with star-dot clusters, and the final form trails comet tails off them. Fighting: an upright boxer with a trapezoid shoulder shield and two big fists held in a guard.',
  palette: { base: '#A63A4A', second: '#F2D6C9', accent: '#F4D77A', extra: '#3B3D80' },
  typeCueSlot: 'accent',
  shapeCues: {
    astra:
      'round gold comet-head fists with indigo star-dot clusters; streaming comet tails on the final form',
    fighting: 'two big round fists held up in a guard and a trapezoid shoulder shield on the thorax',
  },
  hook: 'raptorial forearms ending in round gold comet-head fists dotted with star clusters',
  anchors: [
    'crimson segmented body with pale joints and belly',
    'triangular head with large keen eyes and swept antennae',
    'trapezoid shoulder shield over the thorax',
  ],
  eyes: 'keen, large, at the top corners of the triangular head; small pale mouthparts below',
  stages: [
    {
      formId: formId('rusefist'),
      name: 'Rusefist',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['astra', 'fighting'],
      change:
        'base: a compact mantis nymph with its banded abdomen curled up over its back, both comet fists raised in a boxing guard',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('rusejab'),
      name: 'Rusestrike',
      stage: 2,
      from: formId('rusefist'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'fighting'],
      change: 'A developing crest and the emerging markings of Rusecomet',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('rusecomet'),
      name: 'Rusecomet',
      stage: 3,
      from: formId('rusejab'),
      cls: 'm',
      scale: 1,
      types: ['astra', 'fighting'],
      change:
        'grows tall with long wing cases over a lowered abdomen and throws a straight jab; comet-tail streamers flow back from its jabbing fist',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Not a green scythe-armed mantis: crimson, and the forearms end in round clubs, never blades.',
    'Not a boxing kangaroo or a gloved fighter: the fists are natural chitin clubs, no gloves or wraps.',
    'Archetypes avoided: a green bug with scythe blades; a red armoured bug with pincer claws.',
  ],
  nameNotes: 'Ruse (the ambush) + jab; ruse + comet.',
  alternates: ['Rusespar', 'Rusestrike', 'Ruseflare'],
  lore: 'Starwell miners say a falling star that does not land was a Rusecomet striking at something only it could see.',
};
