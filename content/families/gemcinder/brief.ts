import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gemcinder'),
  version: 1,
  concept:
    'A colossal jewel beetle born in the meteor crater: its wing cases are a crust of cooling meteorite iron split by glowing lava seams, and a long horn burns at the tip.',
  inspiration: [
    'jewel beetles: bullet-shaped elytra, a broad pronotum, a metallic sheen',
    'cooling lava crust and iron meteorites, dark plates over glowing cracks',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['the meteor crater', 'the lava fields'],
  plan: 'insect',
  motion: 'bob idle (the seams pulse); slam attack with the horn',
  typeLogic:
    'Fire: molten ember under an iron crust and a burning horn. Bug: a beetle with jointed legs, elytra and mandibles.',
  palette: { base: '#E2512A', second: '#3A3440', accent: '#F5C442', extra: '#FFE08A' },
  typeCueSlot: 'base',
  shapeCues: {
    fire: 'glowing ember seams between crust plates, a flame-tipped horn, red-orange body',
    bug: 'segmented body, paired jointed legs with tarsal hooks, elytra and mandibles',
  },
  hook: 'elytra of dark meteorite-iron plates split by glowing ember seams',
  anchors: [
    'a long iron horn with a burning ember tip',
    'ember jointed legs (iron on the far side) with gold tarsal hooks',
    'a broad ember pronotum with a gold ridge',
  ],
  eyes: 'compound, two, gold, on a broad ember beetle head; gold mandibles',
  stages: [
    {
      formId: formId('gemcoal'),
      name: 'Gemcoal',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fire', 'bug'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'jaws', 'horns', 'shell'],
    },
    {
      formId: formId('emberfacet'),
      name: 'Cindergem',
      stage: 2,
      from: formId('gemcoal'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'bug'],
      change: 'A developing crest and the emerging markings of Gemcinder',
      anatomy: ['legs', 'jaws', 'horns', 'shell'],
    },
    {
      formId: formId('gemcinder'),
      name: 'Gemcinder',
      stage: 3,
      from: formId('emberfacet'),
      cls: 'xl',
      scale: 1,
      types: ['fire', 'bug'],
      change: 'single form: legendary; the meteor-crater pair of Gaunstrike',
      anatomy: ['legs', 'jaws', 'horns', 'shell'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab (green leaf wings, flower horn); Gemcinder is a long jewel beetle with an iron-and-lava shell.',
    'Archetypes avoided: a dung beetle rolling a ball (no ball); a fire moth; a rhinoceros beetle with a single huge horn and fists.',
  ],
  nameNotes:
    'Slot sw-leg-05. Gem (jewel beetle) + cinder (glowing ember). Legendary; paired with Gaunstrike by the hard "g" and the crater.',
  alternates: ['Gemember', 'Glowcrust'],
  lore: 'The meteor crater is said to still burn because Gemcinder sleeps in its floor.',
};
