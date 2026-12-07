import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('puffwick'),
  version: 1,
  concept: 'A cliff seabird whose oversized beak is striped like a lighthouse and, at the final stage, glows at dusk.',
  inspiration: ['puffin and its tall, banded breeding-season beak', 'red-and-white striped lighthouse with a lamp room'],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['sea cliffs', 'the lighthouse headland'],
  plan: 'avian',
  motion: 'quick bob; swoop attack',
  typeLogic: 'Water: a diving seabird. Light arrives when the beak tip becomes a lamp that guides boats home.',
  palette: { base: '#2B3440', second: '#F2EFE6', accent: '#F2B731', extra: '#D9452B' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a drop-shaped body and a long curved flipper wing',
    light: 'a radial four-point star lamp at the beak tip, in gold',
  },
  hook: 'an oversized beak striped like a lighthouse',
  anchors: ['dark slate body with a white face and belly', 'red beak bands', 'gold feet'],
  eyes: 'round and large on the white face; the chick has very big eyes for its size',
  stages: [
    {
      formId: formId('puffwick'),
      name: 'Puffwick',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change: 'base: a round chick with a gold beak and one red band',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('beaconbill'),
      name: 'Beaconbill',
      stage: 2,
      from: formId('puffwick'),
      cls: 'm',
      scale: 1,
      types: ['water', 'light'],
      change: 'stands tall; the beak turns white with two red bands; adds a star-shaped gold lamp at the beak tip',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other seabirds; the striped beak is the identifier, so no other beaks use bands.',
    'Archetypes avoided: a penguin with a trident crest; a pelican with a pouch; a bird with a lit lamp tail.',
    'Kept real puffin colouring loose (slate, not pure black) and gave the beak a lighthouse pattern rather than a natural one.',
  ],
  nameNotes: 'Puff (puffin, puffy chick) + wick (a lamp wick, foreshadowing the light); beacon + bill.',
  alternates: ['Puffinch', 'Lampbeak'],
  lore: 'Fishers count Beaconbills on the cliffs at dusk; a dark cliff means a storm is coming.',
};
