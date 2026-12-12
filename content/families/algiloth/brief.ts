import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('algiloth'),
  version: 1,
  concept:
    'A primeval glacier ground sloth as big as a bear hut: its shaggy coat freezes into icicle fringes and hexagonal glacier plates grow in the fur of its back.',
  inspiration: [
    'extinct giant ground sloths that walked on their knuckles with long hooked claws',
    'glacier ice: blue hexagonal crystal plates and icicles on a frozen fringe',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds primeval glacier', 'the cold edge of the ancient grassland'],
  plan: 'heavy',
  motion:
    'a slow, rocking breathe idle sitting back on its tail; it rears and slams its hooked claws down to attack',
  typeLogic:
    'Ice: it lives on the primeval glacier and its fur freezes solid, so ice plates (hexagon facets) and icicles carry the cue in glacier cyan on a frost-white coat.',
  palette: { base: '#CFE3EC', second: '#5C6F80', accent: '#5CC8E6', extra: '#2F3B4A' },
  typeCueSlot: 'accent',
  shapeCues: { ice: 'hexagonal glacier plates on the back and pointed icicles hanging from the fur fringe' },
  hook: 'a row of four hexagonal cyan glacier plates along the spine',
  anchors: [
    'frost-white shaggy fur ending in a fringe of stiff pointed locks',
    'three huge dark hooked claws on long shaggy arms; a small head on a forward neck with a short blunt snout and a slate mask band around the eyes',
  ],
  eyes: 'sleepy, two, small and calm, set in the slate face mask',
  stages: [
    {
      formId: formId('algispore'),
      name: 'Algispore',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ice'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('greenveil'),
      name: 'Greenveil',
      stage: 2,
      from: formId('algispore'),
      cls: 'm',
      scale: 1,
      types: ['ice'],
      change: 'A developing crest and the emerging markings of Algiloth',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
    {
      formId: formId('algiloth'),
      name: 'Algiloth',
      stage: 3,
      from: formId('greenveil'),
      cls: 'l',
      scale: 1,
      types: ['ice'],
      change:
        'single form: a huge pear-shaped ground sloth sitting back on wide hips and a tripod tail, one arm raised hooking with three huge claws, one resting knuckle-down; glacier plates along the spine, icicle fringe on belly and forearm',
      anatomy: ['legs', 'jaws', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Tierback (stepped back on a woolly quadruped) and the heavy-plan yardstick; the plates here are separate hexagons of ice, never a staircase.',
    'Archetypes avoided: a white yeti ape; a mammoth with tusks; a polar bear. No tusks and no ape face; the pear body sat on a tail prop, the small blunt head and the long hooked claws read as a ground sloth.',
  ],
  nameNotes: 'Alg- (algid, icy cold) + -iloth from sloth. Single form.',
  alternates: ['Frostloth', 'Glaciloth'],
  lore: 'An Algiloth sleeps through a whole winter standing up; by spring a new ice plate has grown on its back.',
};
