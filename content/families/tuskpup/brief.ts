import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tuskpup'),
  version: 1,
  concept:
    'A quarry-harbour walrus-seal whose hide sets into granite plates spotted with lichen; its tusks grow with it, and on the cold port coast its hide crusts over with sea ice.',
  inspiration: [
    'walruses and grey seals hauled out on harbour stones: tusks, a bristled muzzle pad, clawed fore flippers',
    'granite quarry blocks with drill seams and orange crust lichen',
    'harbour ice floes in a hard winter',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['terrace', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: ['flooded quarries', 'harbour breakwaters', 'river stone banks', 'the frozen port coast'],
  plan: 'pinniped',
  motion: 'breathe idle; slam attack with the tusks',
  typeLogic:
    'Rock: granite hide in plates with seams and lichen, stone tusks. Water/Ice branch: on the port coast the hide crusts with sea ice and the tusks frost over.',
  palette: { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'granite plates with seams, lichen spots, heavy stone boulders on the back',
    water: 'a seal body built to slide and swim, fanned hind flippers',
    ice: 'angular ice shards crusting the back and frosted tusks',
  },
  hook: 'ivory tusks under a broad bristled muzzle pad, growing longer every stage',
  anchors: [
    'granite-grey hide with plate seams and gold lichen spots',
    'broad split muzzle pad with two tusks below it',
    'clawed fore flippers and fanned hind flippers',
  ],
  eyes: 'dark round eyes set high on the head; stern and lidded on the stage 2 forms',
  stages: [
    {
      formId: formId('tuskpup'),
      name: 'Tuskpup',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['rock'],
      change: 'base: a chubby granite seal pup with a big head, a muzzle pad and two short tusks',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('tuskboulder'),
      name: 'Tuskboulder',
      stage: 2,
      from: formId('tuskpup'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change: 'rears up huge, the tusks reach the ground, and rounded boulder plates rise along the back',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
      branchNote: 'Suggested condition: grows inland, in quarries and on river stones.',
    },
    {
      formId: formId('tuskfloe'),
      name: 'Tuskfloe',
      stage: 2,
      from: formId('tuskpup'),
      cls: 'l',
      scale: 1,
      types: ['water', 'ice'],
      change:
        'lies long and low for sliding on ice; the hide crusts blue-white with angular ice shards along the back and the tusks frost over',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
      branchNote:
        'Iron Capital regional branch. Suggested condition: grows on the frozen port coast in winter.',
    },
  ],
  lookAlikeWatch: [
    'Not a plain walrus: the hide is granite in seamed plates with lichen, and the stage 2 forms carry boulders or ice shards.',
    'Not a rock golem: it stays a seal shape lying on flippers, never upright on legs.',
    'Archetypes avoided: a white seal with a horn; a tusked ice mammoth; a sea lion balancing a ball.',
  ],
  nameNotes: 'Tusk + pup; tusk + boulder; tusk + floe (a sheet of floating sea ice).',
  alternates: ['Tuskling', 'Quarrytusk'],
  lore: 'Quarry workers leave the drill seams open for Tuskpups: the pups sleep in them and keep the cut stone dry.',
};
