// Catalog slot: sh-2-43; forms: jinxnip=sh-2-43-a, jinxstilt=sh-2-43-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jinxnip'),
  version: 4,
  concept:
    'A pale spider crab of the moonlit tomb beaches: a pear-shaped bone-lilac shell with a forked rostrum, four thick segmented legs with the knees high above the shell, dusk-violet eye stalks with hollow pale eyes, and a pale veil of algae that hangs from the rear of its shell and frays into wisps; the adult rears up on wide-spread stilt legs with both long claws raised high.',
  inspiration: [
    'spider and decorator crabs (pear-shaped shells, a forked rostrum, long arching legs, algae worn on the shell and legs as camouflage)',
    'shed crab husks left whole on the beach and the sand at night, like an empty ghost of the crab',
    'will-o-the-wisp lights over the shore at night',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'terrace', 'fjord'] },
  habitats: [
    'moonlit salt beaches by the cliff tombs',
    'cave mouths on the shore',
    'tide-line wrack',
    'dead-wood hollows above the strand',
  ],
  plan: 'crustacean',
  motion:
    'breathe idle on arched legs; strike with the claws, the adult rears and slams both raised claws down',
  typeLogic:
    'Ghost: a crab named for how it vanishes; its shell is pale as a shed husk, its eyes are hollow and pale, and the algae it wears hangs from the rear of its shell as a tattered pale veil that frays into wisps, longer on the adult.',
  palette: { base: '#D9D2E8', second: '#62587E', accent: '#A6D9CF', extra: '#F6F3FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost:
      'a tattered pale veil that frays into tapering wisps hangs from the rear of a bone-pale shell; hollow pale eyes',
  },
  hook: 'a pale pear-shaped spider-crab shell on four thick arching legs, knees high above it',
  anchors: [
    'bone-pale lilac pear-shaped shell with bone-white tubercles, a forked rostrum and a dusk-violet underside',
    'short dusk-violet eye stalks at the front of the shell with hollow pale eyes; slender claws with violet fingers',
    'thick segmented legs (femur, tibia, slim violet tarsus) with violet joint rings, and a pale wisp veil at the rear',
  ],
  eyes: 'hollow, two, on short violet eye stalks behind the rostrum; pale sea-green core',
  stages: [
    {
      formId: formId('jinxnip'),
      name: 'Jinxnip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a low pale spider crab on four arching legs splayed sideways, two slender claws held forward, a short wisp veil',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('jinxstilt'),
      name: 'Jinxstilt',
      stage: 2,
      from: formId('jinxnip'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'rears up on wide-spread stilt legs with the knees higher, the shell tilted back and both long claws raised high over its head; a longer wisp veil',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not an object with a face: a crab with jointed legs, claws and eye stalks; no face on the shell.',
    'Nearest roster forms: the crustacean-plan crabs (Glintnip, Pebclaw, Halnip, Fossipinch, Marblenip, Dockpinch, Nacrab). Jinxnip is the only spider crab: a pear-shaped shell slung between high-kneed arching legs, pale lilac, with a wisp veil at the rear.',
    'Not a harvestman or a robot: few thick segmented legs with visible joints, a solid shell, a crab face at the rostrum, no fins (the veil hangs down and frays, it never stands out like a fin).',
    'Archetypes avoided: a sheet ghost, a hermit crab in a skull.',
  ],
  nameNotes: 'Jinx (a haunting; the ghost type) + nip; jinx + stilt (its stilt legs). Shared root: Jinx-.',
  alternates: ['Wispcrab', 'Palestalk'],
  lore: 'Beachcombers who follow a Jinxstilt along the tide line at night find only a row of tiptoe prints that ends in the middle of the sand.',
};
