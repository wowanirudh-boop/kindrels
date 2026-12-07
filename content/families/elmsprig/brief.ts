import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('elmsprig'),
  version: 1,
  concept:
    'A moss-furred wombat burrower whose back is a saddle of living turf: a sapling roots there, then a young elm, then a whole vase-crowned elm over a bark-plated rump.',
  inspiration: [
    'the wombat: a stocky clawed digger whose hard rump plugs its burrow',
    'field elms and the turf banks of old hedgerows, where trees root on earthworks',
    'moss and algae growing in the coats of slow animals',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['ancient grassland burrows', 'giant-tree forest edges', 'hedge banks between fields'],
  plan: 'quadruped',
  motion: 'breathe idle with the tree swaying slowly; lunge attack (Elmbastion slams with its bark rump)',
  typeLogic:
    'Grass throughout: the turf, the fern fronds and the tree are part of its body, and it digs to plant seeds. It stays a single type because the line is about growing, not changing element.',
  palette: { base: '#6E9A3E', second: '#5C3F2A', accent: '#B5D85A', extra: '#EADCB4' },
  typeCueSlot: 'base',
  shapeCues: { grass: 'leaf ovals and leafy sprouts; a sapling, then a lobed elm crown, on a turf saddle' },
  hook: 'a tree growing from the turf saddle on its back: a sapling, a forked young elm, then a full vase-crowned elm',
  anchors: [
    'a scalloped light-green turf saddle with grass tufts over the back',
    'a blocky wombat head with a short cream muzzle, a broad flat bark-brown nose pad and small rounded ears set back',
    'short legs on bark-brown digging paws with cream claws',
  ],
  eyes: 'gentle, two, small and set high on the blocky head (sleepy on Elmbastion); no mouth line beyond the muzzle seam',
  stages: [
    {
      formId: formId('elmsprig'),
      name: 'Elmsprig',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass'],
      change:
        'base: a round cub with a big blocky head on short legs, a small bark rump patch and a three-leaf sapling on its turf saddle',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('elmbarrow'),
      name: 'Elmbarrow',
      stage: 2,
      from: formId('elmsprig'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change:
        'a long, low digger with broad clawed forepaws and a flatter face; the sapling becomes a forked young elm; adds a mane of two fern fronds sweeping back from its brow',
      anatomy: ['legs', 'jaws', 'claws'],
    },
    {
      formId: formId('elmbastion'),
      name: 'Elmbastion',
      stage: 3,
      from: formId('elmbarrow'),
      cls: 'xl',
      scale: 1,
      types: ['grass'],
      change:
        'a massive hulk with deep shoulders, thick columnar legs and its heavy head held low, carrying a whole vase-crowned elm; adds the bastion: its rump grows into a furrowed bark shield that plugs burrows',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (woolly quadruped with a back feature): Elmsprig is low and round with a tree, never a stepped ridge.',
    'Archetypes avoided: a quadruped with a plant bulb on its back (no bulb or flower: a tree with a trunk grows from a turf saddle); a big tortoise carrying a tree (furred mammal, no shell, the tree leans off a turf bank, the rump is bark).',
    'The face stays a wombat (broad square muzzle, big nose, small ears), never a frog or reptile.',
  ],
  nameNotes:
    'Elm + sprig; elm + barrow (a burrow mound); elm + bastion (the rump that holds the burrow). Shared root: "elm".',
  alternates: ['Turfwomb', 'Elmdelve'],
  lore: 'Old Elmbastions sleep so long in one place that travellers mistake them for a copse on a bank.',
};
