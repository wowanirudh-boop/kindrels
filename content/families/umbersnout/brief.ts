// Catalog slot: sk-x2-12 (sk-x2-12-a, sk-x2-12-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('umbersnout'),
  version: 1,
  concept:
    'A star-nosed mole that packs the loose soil on the undersides of the floating islands; it grows into a broad digger whose shoulders carry a mantle of packed earth fringed with hanging rootlets.',
  inspiration: [
    'star-nosed mole (the fleshy ring of nose rays, spade forepaws)',
    'the root-hung undersides of eroded earth banks and floating turf',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the root-hung undersides of Sky Shelf islands', 'soft meadow-island soil'],
  plan: 'quadruped',
  motion:
    'Umbersnout breathes low and lunges nose-first; Umberdelve rears on its haunches and slams its shovel paws down',
  typeLogic:
    'Terra: a digger that lives in and carries packed soil; the flat-bottomed clod and mantle of earth on its back carry the Terra cue.',
  palette: { base: '#8A6A4A', second: '#E8D2AE', accent: '#E8848E', extra: '#584330' },
  typeCueSlot: 'extra',
  shapeCues: {
    terra: 'a flat-bottomed mound of dark packed soil on the back, low wide body, shovel paws',
  },
  hook: 'a pink star nose and a packed-soil clod on the back trailing pale rootlets, which grows into a root-fringed mantle',
  anchors: [
    'pink fleshy star of nose rays',
    'shovel forepaws with pale palms and four long claws',
    'umber velvet fur with a cream belly',
  ],
  eyes: 'bead (small, dark, mole-like), two, just behind the long snout',
  stages: [
    {
      formId: formId('umbersnout'),
      name: 'Umbersnout',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change: 'base: a low velvet mole with a star nose, spade forepaws and a small soil clod on its back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('umberdelve'),
      name: 'Umberdelve',
      stage: 2,
      from: formId('umbersnout'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change:
        'rears up on its haunches with one shovel paw raised to dig; the clod spreads into a shoulder mantle of packed earth fringed with hanging rootlets',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other small brown diggers; keep the pink star nose and the rootlet fringe as the reads.',
    'Archetypes avoided: a mole with a drill nose or steel claws; a sunglasses-wearing mole; a ground-type hedgehog.',
    'The claws stay pale and fleshy-tipped, never metal; the soil is carried as packed earth, never armour.',
  ],
  nameNotes: 'Umber (earth pigment) + snout (its star nose); umber + delve (to dig). Shared root: "umber".',
  alternates: ['Umbertalp', 'Umbertunnel'],
  lore: 'The islands stay afloat, they say, because Umberdelves keep stitching their roots back into the soil from below.',
};
