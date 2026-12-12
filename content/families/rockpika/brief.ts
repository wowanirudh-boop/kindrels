// Catalog slot: sh-1-04 (sh-1-04)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rockpika'),
  version: 1,
  concept:
    'A pika that curls up into a boulder ball: its back fur has set into fractured granite slabs, so in a scree slope only its round ears, face and paws give it away.',
  inspiration: [
    'American pika (round ears, tucked paws, living in talus slopes)',
    'frost-split granite boulders with rust-orange lichen',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 2, regions: ['terrace', 'sky-shelf'] },
  habitats: ['scree on the Sky Shelf island rims', 'dry-stone terrace walls'],
  plan: 'round',
  motion: 'bobs in place like a settling stone; pounces in a short rolling tumble',
  typeLogic:
    'Rock: it hides as a boulder among boulders; the angular fractured slabs on its back carry the Rock cue.',
  palette: { base: '#8E8C92', second: '#EADCC4', accent: '#C9733F', extra: '#E3A19C' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'angular fractured slab polygons over the back, breaking the round outline into facets',
  },
  hook: 'a shell of fractured granite slabs over a curled round body, with rust lichen spots',
  anchors: [
    'two round pika ears with pink insides',
    'cream face, muzzle and tucked forepaws',
    'granite-grey fur',
  ],
  eyes: 'round (big, bright), two, on the front of the face above the muzzle',
  stages: [
    {
      formId: formId('rockit'),
      name: 'Rockpup',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['rock'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('screepika'),
      name: 'Screepika',
      stage: 2,
      from: formId('rockit'),
      cls: 's',
      scale: 1,
      types: ['rock'],
      change: 'A developing crest and the emerging markings of Rockpika',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('rockpika'),
      name: 'Rockpika',
      stage: 3,
      from: formId('screepika'),
      cls: 's',
      scale: 1,
      types: ['rock'],
      change: 'single form: a pika curled into a granite ball, ears, face and paws showing',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other round rock creatures; keep the round ears, muzzle and tucked paws so it reads as an animal.',
    'Archetypes avoided: a boulder with arms and a face; a rock ball that explodes; a hamster in a shell.',
    'No arms out of the rock: the paws stay tucked under the chin, and the slabs only cover the back.',
  ],
  nameNotes: 'Rock + pika. Single form.',
  alternates: ['Screepika', 'Rubbleball'],
  lore: 'Climbers count the boulders on a scree slope twice: the second count is usually one short.',
};
