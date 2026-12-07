// Catalog slot: sh-3-16 (sh-3-16-a, sh-3-16-b, sh-3-16-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rubbun'),
  version: 1,
  concept:
    'A fast, darting jerboa-like hopper that kicks up dust with its long feet; stone grows over its feet as plates, until the grown spring-hare stamps the ground hard enough to crack it.',
  inspiration: [
    'long-eared jerboa (huge ears, long feet, banner-tufted tail)',
    'springhare (upright posture, powerful stamping hind legs)',
    'flagstones and the dusty rubble paths of the island rims',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 3,
    regions: ['sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'dusty island rims of the Sky Shelf',
    'rubble yards of the Iron Capital',
    'dry scrub of the First Wilds',
  ],
  plan: 'hopper',
  motion:
    'Rubbun and Rubspring bob and pounce in long bounds; Rubblejack breathes upright and slams a stamping foot',
  typeLogic:
    'Terra: a ground-pounder that lives on dust and gravel; flat-bottomed stone slabs grow over its feet, one more each stage, and it fights by stamping the earth.',
  palette: { base: '#C9A26E', second: '#F3E4C8', accent: '#6C625A', extra: '#E49C8A' },
  typeCueSlot: 'accent',
  shapeCues: {
    terra:
      'flat-bottomed stone slabs on the long feet; a heavy ground-planted stance; the tail propped on the ground',
  },
  hook: 'a very long tail ending in a slate banner with a cream tip, kept at every stage',
  anchors: [
    'huge round-tipped ears with pink insides',
    'long hind feet carrying flat slate plates (one, two, three)',
    'sandy fur with a cream belly and muzzle',
  ],
  eyes: 'round (big and bright) on the first two stages, keen on Rubblejack; two, high on the head over the muzzle',
  stages: [
    {
      formId: formId('rubbun'),
      name: 'Rubbun',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['terra'],
      change:
        'base: a small upright jerboa with huge ears, its banner tail curled up behind, a stone cap on each foot',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('rubspring'),
      name: 'Rubspring',
      stage: 2,
      from: formId('rubbun'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'longer and leaner, drawn mid-bound with the tail streaming behind; two plates on each foot',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('rubblejack'),
      name: 'Rubblejack',
      stage: 3,
      from: formId('rubspring'),
      cls: 'l',
      scale: 1,
      types: ['terra'],
      change:
        'a tall spring-hare standing upright, one stone-plated foot lifted to stamp, the tail propped on the ground; three plates per foot',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other long-eared hoppers; keep the banner tail and the slate foot plates as the reads.',
    'Archetypes avoided: a boxing kangaroo; a fighting rabbit with wrapped fists or a belt; a rabbit with a pouch.',
    'The forelegs stay small and open-pawed at every stage; the power is in the feet, never in fists.',
  ],
  nameNotes: 'Rubble + bun; rub + spring (a leap); rubble + jack (a jackrabbit). Shared root: "rub".',
  alternates: ['Rubblehop', 'Rubstamp'],
  lore: 'Rim-walkers say a Rubblejack stamping at dusk is mending the island edge, not breaking it.',
};
