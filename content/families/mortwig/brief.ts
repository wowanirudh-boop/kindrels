import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mortwig'),
  version: 1,
  concept:
    'A dead-leaf mantis of the forest floor: a twig-thin nymph that curls its leafy abdomen up, then grows a ragged dead-leaf shield and finally a cloak of leaf wings it throws open to flash dark violet eyespots.',
  inspiration: [
    'dead-leaf mantises: a flared leaf-shaped pronotum, leaf-vein wings and a curled, ragged abdomen',
    'their deimatic threat display: forelegs raised and wings spread to show dark patches and eyespots',
    'the brown litter of curled, torn leaves on the rainforest floor',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['leaf litter of the forest floor', 'the overgrown step-pyramid ruins', 'river caves'],
  plan: 'mantid',
  motion: 'sway idle like a leaf in a draught; strike attack with the raptorial forelegs',
  typeLogic:
    'Dark: a hidden ambusher that bluffs with a sudden dark display of violet eyespots. Bug: a mantis with raptorial forelegs, compound eyes and leaf-vein wings.',
  palette: { base: '#7A4B33', second: '#D2A066', accent: '#9B5CE0', extra: '#3B2430' },
  typeCueSlot: 'accent',
  shapeCues: {
    dark: 'a dark umber inner face on the forelegs with a violet eyespot, spreading to a dark display cloak',
    bug: 'raptorial forelegs with spines, compound eyes, antennae, jointed walking legs, leaf-vein wings',
  },
  hook: 'a ragged dead-leaf shield with leaf veins (a curled leaf abdomen on the nymph)',
  anchors: [
    'dead-leaf brown with tan leaf veins and torn, notched edges',
    'raptorial forelegs with a hidden violet eyespot on the inner face',
    'a triangular head with big compound eyes and a pointed crown spike',
  ],
  eyes: 'compound eyes with violet irises at the corners of a triangular head',
  stages: [
    {
      formId: formId('mortwig'),
      name: 'Mortwig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark', 'bug'],
      change: 'base: a twig-thin nymph with its curled dead-leaf abdomen raised over its back',
      anatomy: ['legs', 'claws', 'jaws', 'tail'],
    },
    {
      formId: formId('mortleaf'),
      name: 'Mortleaf',
      stage: 2,
      from: formId('mortwig'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'bug'],
      change:
        'grows the flared dead-leaf shield over its thorax; the abdomen lies back under folded leaf wings',
      anatomy: ['legs', 'claws', 'jaws', 'tail', 'wings'],
    },
    {
      formId: formId('mortcloak'),
      name: 'Mortcloak',
      stage: 3,
      from: formId('mortleaf'),
      cls: 'l',
      scale: 1,
      types: ['dark', 'bug'],
      change:
        'the leaf wings open into a raised cloak in its threat display, dark beneath with violet eyespots, forelegs spread',
      anatomy: ['legs', 'claws', 'jaws', 'tail', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Mulchip (P09, insect plan) carries a green cut leaf in its jaws; Mortwig is brown, upright and is itself the dead leaf. Grovescarab (pilot) is a green beetle with leaf wings on four legs.',
    'Archetypes avoided: a green mantis with blade arms; a pink orchid mantis; a dark scythe bug with a flower crown; a leaf-wrapped larva or a leaf cape worn by a caterpillar (the leaf is grown anatomy, not worn).',
  ],
  nameNotes: 'Mort (dead) + twig; + leaf; + cloak. All three keep the "mort" dead-leaf root.',
  alternates: ['Mortlitter', 'Wiltwing', 'Duffmantis'],
  lore: 'Ruin guides warn: if a dead leaf on the path stands up and opens violet eyes, walk the long way round.',
};
