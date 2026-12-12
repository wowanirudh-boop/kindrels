// Catalog slot: sh-2-43; forms: jinxnip=sh-2-43-a, jinxstilt=sh-2-43-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jinxnip'),
  version: 4,
  concept:
    'A pale spider crab of the moonlit tomb beaches: a wide, flat bone-lilac shell with a short forked rostrum, four thick segmented legs with the knees high above the shell, short dusk-violet eye stalks at the front with hollow pale eyes, and a pale will-o-the-wisp flame rising from the rear of its shell; the adult rears up on wide-spread stilt legs with rim spines on its shell and both heavy claws raised high.',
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
    'Ghost: a crab named for how it vanishes; its shell is pale as a shed husk, its eyes are hollow and pale, and a pale will-o-the-wisp flame with a ghost-green core rises and curls from the rear of its shell, taller on the adult.',
  palette: { base: '#D9D2E8', second: '#62587E', accent: '#A6D9CF', extra: '#F6F3FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost:
      'a pale curling wisp flame with a ghost-green core rises from the rear of a bone-pale shell; hollow pale eyes',
  },
  hook: 'a wide flat pale spider-crab shell slung between four thick arching legs, knees high above it, a wisp flame rising from its rear',
  anchors: [
    'wide, flat bone-pale lilac shell with bone-white tubercles, a short forked rostrum, a violet mouth plate and a dusk-violet underside',
    'short dusk-violet eye stalks at the front of the shell with large hollow pale eyes; claws with pale palms and violet fingers',
    'thick segmented legs (femur, tibia, dark violet tip) with violet joint rings, and a pale wisp flame rising from the rear',
  ],
  eyes: 'hollow, two, large, on short violet eye stalks at the front of the shell; pale sea-green core',
  stages: [
    {
      formId: formId('jinxnip'),
      name: 'Jinxnip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a low, wide pale spider crab slung between four arching legs, knees above the shell, two small claws held low in front, a small wisp flame rising from the shell rear',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('jinxjaw'),
      name: 'Jinxjaw',
      stage: 2,
      from: formId('jinxnip'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Jinxstilt',
      anatomy: ['claws', 'legs', 'shell'],
    },
    {
      formId: formId('jinxstilt'),
      name: 'Jinxstilt',
      stage: 3,
      from: formId('jinxjaw'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'rears up on wide-spread stilt legs with the knees higher, the shell tilted back and grown a row of tall rim spines, both heavy claws raised high and gaping; a taller wisp flame',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not an object with a face: a crab with jointed legs, claws and eye stalks; no face on the shell.',
    'Nearest roster forms: the crustacean-plan crabs (Glintnip, Pebclaw, Halnip, Fossipinch, Marblenip, Dockpinch, Nacrab). Jinxnip is the only spider crab: a wide flat shell slung between high-kneed arching legs, pale lilac, with a wisp flame at the rear.',
    'Not a harvestman or a robot: few thick segmented legs with visible joints, a solid shell, a crab face at the rostrum, no fins; the wisp is a curling flame of light, not a skirt or a fin.',
    'Archetypes avoided: a sheet ghost, a hermit crab in a skull.',
  ],
  nameNotes: 'Jinx (a haunting; the ghost type) + nip; jinx + stilt (its stilt legs). Shared root: Jinx-.',
  alternates: ['Wispcrab', 'Palestalk'],
  lore: 'Beachcombers who follow a Jinxstilt along the tide line at night find only a row of tiptoe prints that ends in the middle of the sand.',
};
