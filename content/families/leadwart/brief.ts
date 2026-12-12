// Catalog slot: sh-2-48
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('leadwart'),
  version: 1,
  concept:
    'A toad of the flooded copper mines whose lead-grey skin is studded with copper warts and whose glands weep verdigris poison; the grown bull booms from a huge vocal sac.',
  inspiration: [
    'common toads and their big parotoid poison glands behind the eyes',
    'copper mine galleries, lead ore and green verdigris on old copper',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 2, regions: ['fjord', 'first-wilds'] },
  habitats: [
    'flooded galleries of the old fjord copper mine',
    'spoil heaps and mine ponds in the First Wilds',
  ],
  plan: 'hopper',
  motion: 'breathe idle with a throat pulse; pounce attack (Leadbellow slams down)',
  typeLogic:
    'Metal: lead-grey skin with round copper warts set like rivet heads. Poison: verdigris-green toxin glands behind the eyes that drip, and on Leadbellow a booming sac ringed with verdigris.',
  palette: { base: '#6E7B8F', second: '#DCD6C3', accent: '#3DBF98', extra: '#D3824A' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'round copper warts like rivet heads in rows, a bevelled brow ridge',
    poison: 'swollen verdigris gland bulbs behind the eyes with a hanging drip; a ringed vocal sac',
  },
  hook: 'two swollen verdigris poison glands behind the eyes, dripping',
  anchors: [
    'lead blue-grey skin with a pale belly',
    'copper rivet warts on the back and legs',
    'high round eyes on bumps above a wide mouth line',
  ],
  eyes: 'stern (heavy brow, half-lidded, copper iris), two, high on eye bumps; a wide flat mouth line',
  stages: [
    {
      formId: formId('leadwart'),
      name: 'Leadwart',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'poison'],
      change:
        'base: a squat crouching toad with folded hind legs and long webbed feet, copper warts and two verdigris glands',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('leadcrest'),
      name: 'Leadcrest',
      stage: 2,
      from: formId('leadwart'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'poison'],
      change: 'A developing crest and the emerging markings of Leadbellow',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('leadbellow'),
      name: 'Leadbellow',
      stage: 3,
      from: formId('leadcrest'),
      cls: 'l',
      scale: 1,
      types: ['metal', 'poison'],
      change:
        'a heavy bull toad sitting up tall on its forelegs, head thrown back; adds a huge pale vocal sac ringed with verdigris under the chin',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoppers and frogs; keep the grey skin, copper warts and the paired glands as the read, never a bright frog.',
    'Archetypes avoided: a blue frog with a plant bulb on its back; a poison dart frog in warning colours; a toad with a cannon on its back.',
    'The sac is skin, not a balloon or object: it stays attached under the jaw with ring folds.',
  ],
  nameNotes: 'Lead (the metal) + wart; lead + bellow. Shared sound: "lead".',
  alternates: ['Cuprotoad', 'Slagwart'],
  lore: 'Miners once kept a Leadwart in the gallery; when it stopped singing, they ran.',
};
