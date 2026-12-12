import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-08 (forms: sh-2-08-a = illumite, sh-2-08-b = illumipede), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('illumite'),
  version: 1,
  concept:
    'A cave glow-millipede of monastery cellars: a dark indigo segmented body with a pair of glowing lantern pores on every segment; it grows into a long millipede that rears up under a halo of glowing feelers.',
  inspiration: [
    'glow-worms and firefly larvae with rows of light organs',
    'millipedes with plated segments and many short legs',
    'oil lamps set in niches along cellar walls',
  ],
  catalog: { kind: 'shared', home: 'terrace', tier: 3, regions: ['terrace', 'canopy', 'iron-capital'] },
  habitats: ['monastery cellars', 'ruin crypts', 'city undercrofts'],
  plan: 'myriapod',
  motion: 'slither idle (a ripple runs down the legs); strike attack',
  typeLogic:
    'Light: its pores glow like a row of cellar lamps, and the final form shines a halo of light from its feelers.',
  palette: { base: '#3B3570', second: '#8A86C2', accent: '#FFE27A', extra: '#FFB347' },
  typeCueSlot: 'accent',
  shapeCues: { light: 'round glowing lantern pores in two rows, and a radial halo of glowing feelers' },
  hook: 'a double row of glowing lantern pores along the segments',
  anchors: [
    'dark indigo plated segments with seams',
    'many short lilac jointed legs',
    'raised head with feelers tipped in light',
  ],
  eyes: 'bead (small cave eyes), two, on the side of the raised head',
  stages: [
    {
      formId: formId('illumite'),
      name: 'Illumite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['light'],
      change:
        'base: a short, low millipede with plated segments, the head just lifted in a fan of amber rays, two glowing feelers and a small tail lantern',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('illusheen'),
      name: 'Illusheen',
      stage: 2,
      from: formId('illumite'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change: 'A developing crest and the emerging markings of Illumipede',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('illumipede'),
      name: 'Illumipede',
      stage: 3,
      from: formId('illusheen'),
      cls: 'm',
      scale: 1,
      types: ['light'],
      change:
        'longer; its front third rears straight up under a sun-burst halo of glowing palps, and its tail curls up over its back to hold a big lantern ringed in rays',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other many-legged forms; the two rows of lamp pores on indigo plates are the identifier.',
    'Archetypes avoided: a purple centipede with a poison tail spike; a wheel-shaped curled bug; a glowing angler fish lure.',
    'Never a lamp or lantern object: the lights are pores in living plates, with legs, joints and a jawed head.',
  ],
  nameNotes:
    'Illumine + mite (a small creature); illumine + -pede (feet, as in millipede). Shared root: illum-.',
  alternates: ['Lampede', 'Cellarglow'],
  lore: 'Monks never light the lowest cellar: an Illumipede lives there, and its halo shows the way.',
};
