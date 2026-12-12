// Catalog slot: fj-x2-08
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kvalfin'),
  version: 1,
  concept:
    'A fjord sea-drake that swims with its wings: broad finned membranes with fin rays, webbed clawed feet and a finned tail.',
  inspiration: [
    'the pectoral fins of flying fish and gurnards, spread like fans',
    'the four-legged sea serpents carved on old coastal charts',
    'marine iguanas basking on wave-washed rock',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['fjords', 'sea cliffs', 'kelp forests'],
  plan: 'drake',
  motion: 'breathe idle with a slow fin-wing fan; Kvalfin pounces, Kvaldrake swoops',
  typeLogic:
    'Dragon: horned, four-legged and long-necked in deep sea teal. Water: the wings are swimming fins with rays, the feet are webbed and the tail ends in a fin.',
  palette: { base: '#2D6E6A', second: '#D6EEE2', accent: '#5FC2B4', extra: '#EFE0BC' },
  typeCueSlot: 'base',
  shapeCues: {
    dragon: 'swept horns, a long neck and four clawed legs',
    water: 'fanned fin-wings with fin rays, a finned tail and webbed feet',
  },
  hook: 'fanned sea-glass fin-wings with fin rays instead of bat wings',
  anchors: [
    'deep teal body with a sea-foam belly and jaw',
    'small swept bone horns and a fanned cheek fin',
    'webbed sea-glass feet with bone claws and a fan-finned tail',
  ],
  eyes: 'round with sea-glass irises at stage 1, keen (lidded) at stage 2; a long snout with a mouth seam',
  stages: [
    {
      formId: formId('kvalfin'),
      name: 'Kvalfin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dragon', 'water'],
      change: 'base: a young sea-drake with a big horned head, a short neck, stubby fin-wings and a fan tail',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'fins', 'horns'],
    },
    {
      formId: formId('kvalwake'),
      name: 'Kvalsurge',
      stage: 2,
      from: formId('kvalfin'),
      cls: 'm',
      scale: 1,
      types: ['dragon', 'water'],
      change: 'A developing crest and the emerging markings of Kvaldrake',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'fins', 'horns'],
    },
    {
      formId: formId('kvaldrake'),
      name: 'Kvaldrake',
      stage: 3,
      from: formId('kvalwake'),
      cls: 'l',
      scale: 1,
      types: ['dragon', 'water'],
      change:
        'grows a long neck, long legs and broad fin-wings; adds a dorsal sail of fin rays running down the neck',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws', 'fins', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Kiteray/Raydrake (teal, horned, winged); kept apart by four planted legs, the fanned ray wings and no snout horn.',
    'Archetypes avoided: a fish that becomes a sea serpent (this line is a legged drake from the start); a generic western dragon with bat wings (the wings are fins with rays and scalloped edges).',
  ],
  nameNotes: 'Kval (whale, Nordic) + fin; Kval + drake. Shared root "Kval".',
  alternates: ['Fjordfin', 'Rayling'],
  lore: 'Fishers in the fjords say a Kvaldrake flies only under water, and swims only in the sky.',
};
