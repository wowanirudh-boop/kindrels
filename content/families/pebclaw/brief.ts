import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pebclaw'),
  version: 1,
  concept:
    'A tidewater stone crab whose shell grows like granite: it cracks oysters with one huge crusher claw, and the adult carries a crag of rock and barnacles on its back like a small reef.',
  inspiration: [
    'stone crabs: one oversized black-tipped crusher claw with molar knobs, stalked eyes',
    'granite boulders and barnacle-crusted reef rock at low tide',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['rocky tidewater shores', 'oyster beds'],
  plan: 'crustacean',
  motion: 'Both stages breathe and strike with the crusher claw',
  typeLogic:
    'Rock: angular faceted plates and rock polygons on the carapace. Water: a shore crab with barnacles and a wet chitin claw.',
  palette: { base: '#8C8F96', second: '#D8C6A2', accent: '#24252B', extra: '#EEE7D4' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'an angular faceted carapace with seams like split granite; at stage 2 stacked rock polygons on its back',
    water: 'barnacle knobs, a sand underside and wet chitin claws',
  },
  hook: 'one oversized crusher claw with black-tipped fingers and molar knobs, raised beside a faceted granite carapace',
  anchors: [
    'granite-grey faceted carapace with sand underside',
    'black-tipped claw fingers',
    'pale barnacle knobs and stalked bead eyes',
  ],
  eyes: 'small bead eyes on two stalks',
  stages: [
    {
      formId: formId('pebclaw'),
      name: 'Pebclaw',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'base: a stone crab with a faceted pebble carapace, four walking legs a side, a small far claw and one oversized crusher claw',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('cragclaw'),
      name: 'Cragclaw',
      stage: 2,
      from: formId('pebclaw'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'the carapace grows a crag of stacked rock polygons crusted with barnacles, like a small reef; the crusher claw grows even larger and is held high',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not a hermit crab: the rock is its own carapace, not a borrowed shell.',
    'Archetypes avoided: a red crab with two equal huge pincers; a rock golem made of boulders; a crab carrying a coral tree.',
    'Keep one claw clearly larger than the other.',
  ],
  nameNotes: 'Pebble + claw; crag + claw.',
  alternates: ['Granclaw', 'Reefcrusher'],
  lore: 'Oyster farmers count the cracked shells on the rocks each morning to tell how many Pebclaw live on the bed.',
};
