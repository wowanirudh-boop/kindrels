import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bellowpip'),
  version: 1,
  concept:
    'A rosy pelican of the tidal flats: a downy chick, then a gangly juvenile, then a great pelican whose huge throat pouch billows out like a bellows when it calls.',
  inspiration: [
    'pink-backed and great white pelicans: long flat bill with a hooked nail, a stretchy throat pouch, dark flight feathers',
    "a blacksmith's bellows: a leather bag that swells and booms",
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['tidal flats', 'mangrove delta channels', 'the Lantern Market moorings'],
  plan: 'avian',
  motion: 'a slow waddling bob; scoops and swoops to attack',
  typeLogic:
    'Normal: a plain, sturdy seabird with no element; its strength is a booming voice and a bill that scoops up anything.',
  palette: { base: '#E9B3B0', second: '#FBF3EC', accent: '#F4A23C', extra: '#4F5A72' },
  typeCueSlot: 'base',
  shapeCues: {
    normal: 'plain rounds and soft wedges: a round downy body, a soft round pouch, warm rosy neutrals',
  },
  hook: 'a long flat orange bill with a stretchy throat pouch that grows into a billowing sack',
  anchors: ['rosy body with a white face', 'orange bill, pouch and webbed feet', 'slate flight-feather tips'],
  eyes: 'gentle at first, then keen; slate irises in a pale face; the bill seam is the mouth',
  stages: [
    {
      formId: formId('bellowpip'),
      name: 'Bellowpip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change:
        'base: a round downy chick squatting on big webbed feet, stubby bill and small pouch tipped up to beg, wing stubs flapping',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('bellowbeak'),
      name: 'Bellowbeak',
      stage: 2,
      from: formId('bellowpip'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'a gangly juvenile striding on long legs, its long neck thrust out level; its lifted wings grow slate flight feathers and the pouch starts to hang',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('bellowmaw'),
      name: 'Bellowmaw',
      stage: 3,
      from: formId('bellowbeak'),
      cls: 'l',
      scale: 1,
      types: ['normal'],
      change:
        'a great pelican drawn up tall with its chest out and wings half spread; the pouch billows into a huge round sack; a shaggy white nape crest',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (a navy cliff seabird with a banded gold beak) is the other seabird in the dex; Bellowpip is pink and white with a long flat bill and a pouch, never a round tall beak with bands.',
    'Roster: Bitternook (night heron) is the other water bird in this region: dark, hunched, short thick bill; the pelican is pale, rosy and pouched.',
    'Archetypes avoided: a white gull-pelican with a blue-striped pouch that carries water; a small pelican-beaked seabird that is yellow and blue. Bellowpip is rosy with an orange pouch and no stripes.',
  ],
  nameNotes: 'Bellow (a booming call, a bellows) + pip (a chick); bellow + beak; bellow + maw.',
  alternates: ['Pouchling', 'Bellowsack'],
  lore: 'On foggy nights the Bellowmaws boom across the flats, and the barge pilots steer by the sound.',
};
