// Catalog slot: sh-3-11 (branch fj-rb-05: Leachmaul)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('loamsnout'),
  version: 1,
  concept:
    'A velvet digging mole that feels its way through the loam with a pink star of fleshy nose rays; its spade paws grow into shovels and its shoulders crust over with packed earth.',
  inspiration: [
    'star-nosed moles and their ring of touch-sensitive nose rays',
    'mole hills and the packed, layered loam of turf banks',
  ],
  catalog: {
    kind: 'shared',
    home: 'fjord',
    tier: 6,
    regions: ['tidewater', 'terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital'],
  },
  habitats: ['peat meadows above the fjord', 'turf banks and grassy mounds'],
  plan: 'quadruped',
  motion: 'breathe idle with a twitching nose star; lunge attack (Loamhulk and Leachmaul slam)',
  typeLogic:
    'Terra: a burrower that lives in the soil; its claws, its loam crust and its flat-bottomed mound of a body carry the cue. Leachmaul digs into the sulphur vents of the fjord and its crust turns to poison blisters.',
  palette: { base: '#6E5574', second: '#F0A3B4', accent: '#C98A3C', extra: '#3E2D44' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra: 'ochre digging claws, a flat-bottomed mound of dug earth and clods of packed loam in the fur',
    poison: 'bulbous sulphur blisters, vent bubbles and drips on the crust',
  },
  hook: 'the pink star of fleshy nose rays, larger every stage',
  anchors: [
    'plum velvet fur with a short nap',
    'pink spade palms with ochre claws, turned outwards',
    'tiny squinting eyes above a long snout',
  ],
  eyes: 'sleepy (small, squinting, heavy-lidded), two, high on the snout; no visible ears',
  stages: [
    {
      formId: formId('loamsnout'),
      name: 'Loamsnout',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['terra'],
      change:
        'base: a small round pup with a big head, sitting up with its spade hands held at its chest and the nose star forward',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('loambore'),
      name: 'Loambore',
      stage: 2,
      from: formId('loamsnout'),
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'a long, stretched digging pose, rump high on pushing hind feet, spade paws driven into a mound of earth; the star is larger',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('loamhulk'),
      name: 'Loamhulk',
      stage: 3,
      from: formId('loambore'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'a high-shouldered bulldozer with huge elbowed shovel forelimbs and long ochre claws, head low between them; adds clods and stones of packed earth caught in a shoulder ruff',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('leachmaul'),
      name: 'Leachmaul',
      stage: 3,
      from: formId('loambore'),
      cls: 'l',
      scale: 1,
      types: ['poison'],
      change:
        'heavy shovel forelimbs like Loamhulk; the back has leached into an acid-green crust with lumpy sulphur blisters set into the hide and a drip',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Regional branch (fjord only): a Loambore that levels up while dug into the sulphur vents of the fjord hot springs becomes Leachmaul instead of Loamhulk.',
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard (round armoured digger); keep the soft velvet and the nose star, never scale armour.',
    'Archetypes avoided: a mole with a drill or sunglasses; a ground-type mole that is only a head in a hole; a sludge blob.',
    'The earth is clods caught in the fur, never a cap, shell or spikes.',
  ],
  nameNotes:
    'Loam + snout; loam + bore; loam + hulk; leach (toxins leaching from the vent) + maul. Shared sound: "loam/l-".',
  alternates: ['Starmole', 'Turfpaw'],
  lore: 'Peat cutters follow a Loamsnout to dry ground: it never digs where the bog is deep.',
};
