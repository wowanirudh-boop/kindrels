// Catalog slot: ic-x2-11 (forms ic-x2-11-a, ic-x2-11-b)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('scaldwade'),
  version: 1,
  concept:
    'A geothermal heron that stalks the scalding hot-spring pools; its crest plumes end in flickering flame tips, and it spears prey that the springs have half-cooked.',
  inspiration: [
    'grey and purple herons: stilt legs, an S-curved neck, a dagger bill and long nape plumes',
    'geothermal hot springs and fumaroles: coral and orange mineral terraces, steam',
    'scarlet ibis colouring for the coral plumage',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['the geothermal field’s hot-spring terraces', 'warm outflow channels of the foundry canals'],
  plan: 'wader',
  motion: 'a slow wading bob; a lightning spear strike with the bill',
  typeLogic:
    'Fire: it lives in scalding water and its plumes burn at the tips. The flame tips are teardrop points in gold, on a coral body.',
  palette: { base: '#E8664A', second: '#F8DCC8', accent: '#FFB43A', extra: '#3A2C30' },
  typeCueSlot: 'accent',
  shapeCues: { fire: 'teardrop flame tips on the crest plumes (and on the wing coverts at the final stage)' },
  hook: 'a crest of coral nape plumes, each ending in a gold teardrop flame tip',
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
      change: 'base: a wading heron with an S-neck held low and a three-plume flame crest',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('scaldcrest'),
      name: 'Scaldcrest',
      stage: 2,
      from: formId('scaldwade'),
      cls: 'l',
      scale: 1,
      types: ['fire'],
      change:
        'taller and upright, neck raised, one foot lifted mid-stride; a five-plume crest, and the folded wing coverts end in flame tips',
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
