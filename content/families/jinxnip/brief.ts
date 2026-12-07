// Catalog slot: sh-2-43; forms: jinxnip=sh-2-43-a, jinxstilt=sh-2-43-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('jinxnip'),
  version: 3,
  concept:
    'A pale spider crab of the moonlit tomb beaches: a pear-shaped bone-lilac shell with a forked rostrum, four thick arching legs with the knees high above the shell, short eye stalks, and pale strands of algae that trail from its legs like wisps; the adult rears up on wide-spread stilt legs with both long claws raised high.',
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
    'Ghost: a crab named for how it vanishes; its shell is pale as a shed husk and the algae it wears hangs from its legs as tapering pale wisps, more of them on the adult.',
  palette: { base: '#D9D2E8', second: '#62587E', accent: '#A6D9CF', extra: '#F6F3FA' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost:
      'tapering pale algae wisps hang from the legs of a bone-pale crab; three on the adult, one from a raised claw',
  },
  hook: 'a pale pear-shaped spider-crab shell on four thick arching legs, knees high above it',
  anchors: [
    'bone-pale lilac pear-shaped shell with bone-white tubercles, a forked rostrum and a dusk-violet underside',
    'short eye stalks at the front of the shell; slender claws with violet fingers',
    'thick arching legs with violet pointed tips, trailing pale algae wisps',
  ],
  eyes: 'round, two, on short eye stalks behind the rostrum; pale sea-green iris',
  stages: [
    {
      formId: formId('jinxnip'),
      name: 'Jinxnip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a low pale spider crab on four arching legs splayed sideways, two slender claws held forward, two algae wisps',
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
        'rears up on wide-spread stilt legs with the knees higher, the shell tilted back and both long claws raised high over its head; three algae wisps',
      anatomy: ['claws', 'legs', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Not an object with a face: a crab with jointed legs, claws and eye stalks; no face on the shell.',
    'Nearest roster forms: the crustacean-plan crabs (Glintnip, Pebclaw, Halnip, Fossipinch, Marblenip, Dockpinch, Nacrab). Jinxnip is the only spider crab: a pear-shaped shell slung between high-kneed arching legs, pale lilac, with algae wisps.',
    'Not a harvestman or a robot: few thick tapered legs, a solid shell, a crab face at the rostrum, no fins.',
    'Archetypes avoided: a sheet ghost, a hermit crab in a skull.',
  ],
  nameNotes: 'Jinx (a haunting; the ghost type) + nip; jinx + stilt (its stilt legs). Shared root: Jinx-.',
  alternates: ['Wispcrab', 'Palestalk'],
  lore: 'Beachcombers who follow a Jinxstilt along the tide line at night find only a row of tiptoe prints that ends in the middle of the sand.',
};
