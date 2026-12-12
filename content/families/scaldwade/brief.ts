// Catalog slot: ic-x2-11 (forms ic-x2-11-a, ic-x2-11-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('scaldwade'),
  version: 2,
  concept:
    'A geothermal heron that stalks the scalding hot-spring pools; its crest plumes end in flickering flame tips, and it spears prey that the springs have half-cooked.',
  inspiration: [
    'grey and purple herons and egrets: stilt legs, an S-curved neck, a dagger bill, long nape plumes and breeding aigrettes',
    'geothermal hot springs and fumaroles: coral and orange mineral terraces, steam',
    'scarlet ibis colouring for the coral plumage',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the geothermal field’s hot-spring terraces', 'warm outflow channels of the foundry canals'],
  plan: 'wader',
  motion:
    'Scaldwade dozes and bobs on one leg; Scaldcrest wades with a slow bob; both strike with the bill like a thrown spear',
  typeLogic:
    'Fire: it lives in scalding water and its plumes burn at the tips. The flame tips are teardrop points in gold, on a coral body.',
  palette: { base: '#E8664A', second: '#F8DCC8', accent: '#FFB43A', extra: '#3A2C30' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'teardrop flame tips on the long nape plumes (and on the back aigrettes at the final stage)',
  },
  hook: 'long trailing coral nape plumes, each ending in a gold teardrop flame tip',
  anchors: [
    'coral-red plumage with a pale steam-peach throat stripe',
    'long gold dagger bill',
    'charcoal stilt legs with long toes',
  ],
  eyes: 'keen, gold irises; a hunter’s fixed stare down the bill',
  stages: [
    {
      formId: formId('scaldwade'),
      name: 'Scaldwade',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change:
        'base: a young heron hunched at rest on one stilt leg, the other drawn up under its belly and the neck sunk into its shoulders (a compact upright egg shape), with two flame-tipped nape plumes trailing down its back',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('scaldstride'),
      name: 'Scaldstride',
      stage: 2,
      from: formId('scaldwade'),
      cls: 'm',
      scale: 1,
      types: ['fire'],
      change: 'A developing crest and the emerging markings of Scaldcrest',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('scaldcrest'),
      name: 'Scaldcrest',
      stage: 3,
      from: formId('scaldstride'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'the hunt display: the body levels out, the neck stretches up in a full S, one foot is lifted mid-stride and the near wing is raised and fanned over the back; three nape plumes stand up as a crest, and flame-tipped breeding aigrettes trail from the back over the tail',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Beaconbill (upright seabird with a lamp beak) and other birds; Scaldwade is a stilt-legged heron with an S-neck and a crest, never a round body.',
    'Archetypes avoided: a flaming phoenix with a burning tail; a pink one-legged flamingo with a hooked bill; a fiery crane with a burning wing span.',
    'Flames appear only as small tips on feathers, never as a body of fire, so it stays a real heron.',
  ],
  nameNotes: 'Scald (scalding water) + wade; scald + crest.',
  alternates: ['Steamheron', 'Springstalk'],
  lore: 'Spa keepers on the geothermal field know a pool is too hot to bathe in when a Scaldwade will stand in it.',
};
