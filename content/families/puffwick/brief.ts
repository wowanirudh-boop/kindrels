import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('puffwick'),
  version: 3,
  concept:
    'A cliff seabird whose oversized beak is striped like a lighthouse and, at the final stage, glows at dusk.',
  inspiration: [
    'puffin and its tall, banded breeding-season beak',
    'red-and-white striped lighthouse with a lamp room',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['sea cliffs', 'the lighthouse headland'],
  plan: 'avian',
  motion: 'quick bob; swoop attack',
  typeLogic:
    'Water: a diving seabird. Light arrives when the beak tip becomes a lamp that guides boats home.',
  palette: { base: '#2D4C74', second: '#F7F3EA', accent: '#F6B92B', extra: '#E2482F' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a drop-shaped body and a long curved flipper wing',
    light: 'a radial four-point star lamp at the beak tip, in gold',
  },
  hook: 'an oversized beak striped like a lighthouse',
  anchors: ['dark slate body with a white face and belly', 'red beak bands', 'gold feet'],
  eyes: 'wide with amber irises (alert, curious); a bill line between the mandibles',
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
      formId: formId('puffflame'),
      name: 'Puffkindle',
      stage: 2,
      from: formId('puffwick'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change: 'A developing crest and the emerging markings of Beaconbill',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('beaconbill'),
      name: 'Beaconbill',
      stage: 3,
      from: formId('puffflame'),
      cls: 'm',
      scale: 1,
      types: ['water', 'light'],
      change:
        'stands tall with one wing raised like a signal; the beak turns white with two red bands; a gold star lamp grows from the beak tip',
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
