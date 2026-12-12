// Catalog slot: fw-x2-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('wickwing'),
  version: 1,
  concept:
    'A four-winged feathered glider dinosaur of the volcanic badlands: flight feathers on its arms and its legs and a long feathered tail, every ember plume glowing at the tip; it grows into a larger glider whose feather tips burn as flames.',
  inspiration: [
    'four-winged feathered gliding dinosaurs (flight feathers on arms and legs, a long feathered tail)',
    'embers and candle wicks glowing at the tip',
    'volcanic updrafts that gliders ride',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds volcanic badlands', 'the hot updrafts over lava fields'],
  plan: 'drake',
  motion:
    'both stages crouch level, breathe with wings raised and swoop to attack; Wickflare breathes slower',
  typeLogic:
    "Fire: its plumes hold heat like embers and glow at the tips (Wickflare's tips burn). Air: it glides on four wings, riding the volcanic updrafts.",
  palette: { base: '#E0523A', second: '#F6D9B0', accent: '#FFB534', extra: '#3B2A30' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember-red plumage with yellow-orange glowing tips that become licking flames',
  },
  hook: 'four ember-red wings, on its arms and its legs, each flight feather glowing yellow at the tip',
  anchors: [
    'ember-red plumage with a cream throat and belly',
    'flight feathers on the arms and on the legs',
    'a long feathered tail ending in a fan',
    'a long, narrow reptilian snout with small teeth over a soot-dark lower jaw',
  ],
  eyes: 'keen lidded eyes with yellow-orange irises',
  stages: [
    {
      formId: formId('wickwing'),
      name: 'Wickwing',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'air'],
      change:
        'base: a small crouching feathered raptor, body level on two planted clawed legs, feathered forelimbs raised, leg feathers and a fan tail, glowing tips',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('wickplume'),
      name: 'Wickpinion',
      stage: 2,
      from: formId('wickwing'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'air'],
      change: 'A developing crest and the emerging markings of Wickflare',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('wickflare'),
      name: 'Wickflare',
      stage: 3,
      from: formId('wickplume'),
      cls: 'l',
      scale: 1,
      types: ['fire', 'air'],
      change:
        'the glow at its feather tips turns to real flame, and a swept flame crest rises on its head; bigger, crouched lower, wings spread wide and high',
      anatomy: ['legs', 'wings', 'tail', 'jaws', 'claws'],
      branchNote: 'Suggested condition: level 30.',
    },
  ],
  lookAlikeWatch: [
    'Not a winged bird: it has a toothy snout, clawed hands inside the wing, a long bony tail and feathered legs.',
    'Archetypes avoided: an orange fire lizard with a flame on its tail tip; a fire chicken with leg plumes; a phoenix with a flowing flame crest and tail.',
  ],
  nameNotes: 'Wick (candle wick, glowing tips) + wing; wick + blaze. Shared Wick- prefix.',
  alternates: ['Embervane', 'Glideember'],
  lore: 'Over the lava fields at dusk, rings of glowing dots circle upward: a flock of Wickwings riding the heat.',
};
