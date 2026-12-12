import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brewdash'),
  version: 1,
  concept:
    'A crested lizard of the mud-volcano hot springs that sprints upright across the scalding pools on fringed toes; its back sail is a heat radiator, and grown, steam jets from vents along it as it runs.',
  inspiration: [
    'basilisk lizards: head crest, back and tail sails, upright sprints across water on fringed hind toes',
    'hot springs and fumaroles: steam vents and mineral-orange pool rims',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mud-volcano hot springs', 'steaming pools at the delta edge', 'rice-grass floodplain ditches'],
  plan: 'theropod',
  motion: 'breathe idle with a crest flick; lunge attack (a sprint)',
  typeLogic:
    'Fire: an orange flame-tipped crest and sail that radiate spring heat, and steam vents on the final. Water: it runs on water, with fringed toes, a teal body and a long swimming tail.',
  palette: { base: '#4FA88E', second: '#F2E6C2', accent: '#F07A2E', extra: '#2A5F70' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'flame-tipped orange crest and back sail with teardrop points',
    water: 'fringed paddle toes and a long curving swimming tail',
  },
  hook: 'an orange flame-tipped head crest and back sail on a teal lizard running upright',
  anchors: [
    'teal body with a cream throat and belly and a dark-banded tail',
    'orange flame-tipped crest and sail with fin rays',
    'long hind legs with fringed toes',
  ],
  eyes: 'keen, with orange irises; a long lizard mouth line',
  stages: [
    {
      formId: formId('brewdash'),
      name: 'Brewdash',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'water'],
      change:
        'base: a young crested lizard in mid-sprint with a low flame-tipped sail and a single crest lobe',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('brewstride'),
      name: 'Brewstomp',
      stage: 2,
      from: formId('brewdash'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'water'],
      change: 'A developing crest and the emerging markings of Brewstrider',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('brewstrider'),
      name: 'Brewstrider',
      stage: 3,
      from: formId('brewstride'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'water'],
      change:
        'stands tall on long legs; crest and sail grow high with more fin rays, and steam vents along the sail puff jets of steam',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: an orange bipedal fire lizard with a flame-tipped tail. Kept far from it: the body is teal, the tail has no flame and ends in a thin dark-banded tip, the fire is in a crest and a finned back sail, and the stance is a level sprint, not an upright standing pose.',
    'Roster: Bogwhelp (monitor drake with a back sail) shares a sail; Brewdash is upright on two legs, teal and orange, with a head crest, Bogwhelp is a low four-legged maroon drake.',
    'Archetypes avoided: a frilled lizard with an umbrella neck frill; a dinosaur with plates.',
  ],
  nameNotes: 'Brew (bubbling hot springs) + dash; brew + strider (it strides over the pools).',
  alternates: ['Steamdash', 'Springsprint'],
  lore: 'Bathers at the hot springs know the water is too hot when a Brewstrider runs across it instead of swimming.',
};
