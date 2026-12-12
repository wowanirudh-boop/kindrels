import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('muckdrift'),
  version: 2,
  concept:
    'A slow, heavy, patient river manatee of the flooded forest that drifts so long in the shallows that a mat of water hyacinth tangles round its tail and duckweed speckles its hide; the old ones rear up out of the water holding a violet hyacinth spike in one flipper.',
  inspiration: [
    'the Amazonian manatee: a smooth grey-blue river grazer with a blunt bristly snout, paddle tail and small flippers',
    'floating water hyacinth: round glossy leaves on swollen stalks, long trailing violet roots and a spike of violet flowers',
    'duckweed: small green specks that cling to anything that floats in still water',
    'the walkway towns of the Canopy Ruins, which moor their rafts beside hyacinth beds',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the mangrove and reef river mouth',
    'the flooded forest under the vine-choked aqueduct',
    'river caves',
  ],
  plan: 'pinniped',
  motion:
    'breathe idle (a slow rise and fall); slam attack with the tail paddle, the hyacinth mat swinging after it',
  typeLogic:
    'Water: a river manatee, smooth and glossy, with a paddle tail and flippers. Grass: floating water plants catch on it as it drifts: duckweed specks on the hide and a trailing mat of water-hyacinth leaves and roots tangled round the tail; nothing grows on the back.',
  palette: { base: '#6F8F9A', second: '#DCE4DC', accent: '#5FA347', extra: '#7656B0' },
  typeCueSlot: 'accent',
  shapeCues: {
    water: 'a smooth glossy muddy blue-grey manatee body with a round paddle tail, flippers and a pale belly',
    grass:
      'green duckweed specks on the hide and round glossy hyacinth leaves with trailing violet roots draped over the tail and flippers',
  },
  hook: 'a trailing mat of water-hyacinth leaves and fine violet roots tangled round its tail',
  anchors: [
    'a bare, smooth, muddy blue-grey back speckled with green duckweed',
    'blunt round snout with nostrils and a split upper lip',
    'round glossy hyacinth leaves and violet roots trailing from the tail',
  ],
  eyes: 'small, gentle, low-set eyes with slightly heavy lids, as a manatee',
  stages: [
    {
      formId: formId('muckdrift'),
      name: 'Muckdrift',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'base: a young manatee lying low and level in the shallows, its back bare and smooth, duckweed on its hide and a small hyacinth mat trailing from its tail',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('muckwake'),
      name: 'Muckwake',
      stage: 2,
      from: formId('muckdrift'),
      cls: 'm',
      scale: 1,
      types: ['water', 'grass'],
      change: 'A developing crest and the emerging markings of Muckbloom',
      anatomy: ['fins', 'jaws', 'tail'],
    },
    {
      formId: formId('muckbloom'),
      name: 'Muckbloom',
      stage: 3,
      from: formId('muckwake'),
      cls: 'xl',
      scale: 1,
      types: ['water', 'grass'],
      change:
        'a heavy adult that rears its fore-body up out of the water, one flipper raised to hold a violet hyacinth flower spike; a bigger hyacinth raft trails from its tail',
      anatomy: ['fins', 'jaws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: pilot Narwee and Spirewhal (round blue whales with a tusk): Muckdrift is low and grey-blue with a blunt snout, a paddle tail and plants trailing from its tail, no tusk.',
    'Archetypes avoided: any creature carrying a pad, bulb, flower or tree on top of its back; a lily pad with a face; a blue seal with a ruff. The back stays bare and the plant life only trails behind (tail mat) or is held (the flower spike in a flipper).',
  ],
  nameNotes:
    'Muck (river mud) + pad (its broad flipper pads; formerly a lily pad); muck + bloom (the hyacinth spike it holds). Renamed from Mirepad: its first syllable clashed with Micaflit in the canopy catalog. Version 2 removed the lily pad, so the -pad half is now weaker.',
  alternates: ['Muckdrift', 'Driftcalf', 'Meadowcalf'],
  lore: 'Boat children in the walkway towns tuck their wishes into the hyacinth trailing from a Muckbloom’s tail; if it raises a flower by morning the wish is kept.',
};
