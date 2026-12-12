import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pebclaw'),
  version: 2,
  concept:
    'A tidewater stone crab whose shell grows like granite: it cracks oysters with one huge crusher claw, and it sits low and wide on splayed legs; the adult is crusted with barnacles and it lifts the crusher high to threaten.',
  inspiration: [
    'stone crabs: one oversized black-tipped crusher claw with molar knobs, stalked eyes',
    'granite boulders and barnacle-crusted shore rock at low tide',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['rocky tidewater shores', 'oyster beds'],
  plan: 'crustacean',
  motion: 'Both stages breathe and strike with the crusher claw',
  typeLogic:
    'Rock: an angular faceted granite carapace. Water: a shore crab crusted with barnacles, with wet chitin claws.',
  palette: {
    base: '#8C8F96',
    second: '#D8C6A2',
    accent: '#24252B',
    extra: '#EEE7D4',
  },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'a wide, flat, angular faceted carapace with seams like split granite',
    water: 'barnacle knobs, a sand underside and wet chitin claws',
  },
  hook: 'one oversized sand-coloured crusher claw with black-tipped fingers and a molar knob, held forward under a wide, flat granite carapace',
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
        'base: a low, wide stone crab with a flat faceted carapace, walking legs splayed sideways, both pincers held forward and the near one an oversized crusher',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('pebgrip'),
      name: 'Pebgrip',
      stage: 2,
      from: formId('pebclaw'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'water'],
      change: 'A developing crest and the emerging markings of Pebtor',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('pebtor'),
      name: 'Pebtor',
      stage: 3,
      from: formId('pebgrip'),
      cls: 'm',
      scale: 1,
      types: ['rock', 'water'],
      change:
        'the carapace grows broader and a crown of barnacle cones crusts its rim; the crusher grows even larger and is raised high overhead in threat',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not a hermit crab: the rock is its own carapace, not a borrowed shell.',
    'Archetypes avoided: a red crab with two equal huge pincers; a rock golem made of boulders; a crab carrying a rock or coral heap on its back.',
    'Keep one claw clearly larger than the other.',
  ],
  nameNotes: 'Pebble + claw; the stage 2 name keeps the pebble root.',
  alternates: ['Granclaw', 'Reefcrusher'],
  lore: 'Oyster farmers count the cracked shells on the rocks each morning to tell how many Pebclaw live on the bed.',
};
