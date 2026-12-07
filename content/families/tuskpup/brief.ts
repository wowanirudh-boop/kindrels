import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tuskpup'),
  version: 2,
  concept:
    'A quarry-harbour beaver whose hide sets into granite plates spotted with lichen and whose ever-growing iron-gold incisors lengthen into tusks; inland the giant rears up to haul boulders for its dams, and on the cold port coast the hide crusts over with sea ice.',
  inspiration: [
    'beavers: flat scaly paddle tail, webbed hind feet, iron-stained orange incisors that never stop growing, dams of stone and mud, walking upright with stones hugged to the chest',
    'the giant beavers of the Ice Age, as big as a bear',
    'granite quarry blocks with drill seams and orange crust lichen',
    'beavers living under winter ice, and harbour ice floes in a hard winter',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 4,
    regions: ['terrace', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'flooded quarries',
    'harbour breakwaters',
    'river stone banks and stone dams',
    'the frozen port coast',
  ],
  plan: 'quadruped',
  motion: 'breathe idle; lunge with the tusks (the giant slams)',
  typeLogic:
    'Rock: granite hide in plates with seams and lichen, iron-hard incisor tusks, dams built of boulders. Water/Ice branch: on the port coast it lives under the sea ice; the hide crusts with ice shards and the tusks frost over.',
  palette: { base: '#8F8579', second: '#E8E1D6', accent: '#D9A441', extra: '#4A4440' },
  typeCueSlot: 'base',
  shapeCues: {
    rock: 'granite hide with plate seams and lichen spots, angular granite slabs on the back, a faceted boulder hugged to the chest',
    water: 'a sleek low swimming body, webbed hind feet and a broad paddle tail raised to slap the water',
    ice: 'angular ice shards crusting the back and frosted tusks',
  },
  hook: 'two iron-gold chisel incisors that grow into tusks under a blunt muzzle, longer every stage',
  anchors: [
    'granite-grey hide with plate seams and gold lichen spots',
    'blunt cream muzzle with a dark nose and two chisel tusks below it',
    'flat dark paddle tail with a crosshatch of scales, and big webbed hind feet',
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
      change:
        'base: a chubby, humped granite beaver kit on four short legs, a big head with a blunt muzzle, two short gold chisel tusks and a small paddle tail',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('tuskboulder'),
      name: 'Tuskboulder',
      stage: 2,
      from: formId('tuskpup'),
      cls: 'l',
      scale: 1,
      types: ['rock'],
      change:
        'rears up on its webbed hind feet and paddle tail like a giant beaver hauling stone: fore paws become hands hugging a boulder to the chest, the tusks reach the chest and angular granite slabs rise along the back',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'hands'],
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
        'stretches long and low for sliding and swimming under the ice with the paddle tail raised to slap; the hide turns sleek blue-white with angular ice shards along the back and the tusks frost over',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
      branchNote:
        'Iron Capital regional branch. Suggested condition: grows on the frozen port coast in winter.',
    },
  ],
  lookAlikeWatch: [
    'Not the walrus or seal lines in the catalog: a four-legged rodent with chisel incisors, a paddle tail and webbed hind feet.',
    'Not a bear or rock golem: the paddle tail, webbed feet and chisel incisors stay visible at every stage.',
    'Archetypes avoided: a brown buck-toothed beaver (ours is granite-grey with gold tusks and stone plates); a white seal with a horn; a tusked ice mammoth.',
  ],
  nameNotes:
    'Tusk (its ever-growing incisors, which is what tusks are) + pup (a young beaver); tusk + boulder; tusk + floe (a sheet of floating sea ice).',
  alternates: ['Tuskling', 'Quarrytusk'],
  lore: 'Quarry workers leave the broken blocks by the water for Tuskpups: by spring the pups have gnawed them square and stacked them into a breakwater.',
};
