// Catalog slot: sh-3-05; forms: heedkit=sh-3-05-a, heedmeer=sh-3-05-b, heedwatch=sh-3-05-c
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('heedkit'),
  version: 1,
  concept:
    'A sentinel meerkat that stands watch under the night sky; the star dots on its chest bib join into a constellation, and its ringed tail curls up like an orbit.',
  inspiration: [
    'meerkat sentinels standing upright on a lookout mound, tail as a prop',
    'star charts: dot clusters joined by lines into constellations, and orbit rings',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'canopy', 'sky-shelf'] },
  habitats: ['dune lookout mounds', 'observatory terraces', 'open scrub under clear night skies'],
  plan: 'biped',
  motion: 'sways as it scans the horizon; strikes with a quick forepaw swipe',
  typeLogic:
    'Normal: a plain, alert burrow animal. Astra for the star-dot bib that grows into a constellation and the indigo-ringed tail that curls into an orbit.',
  palette: { base: '#C8A777', second: '#F2E4C6', accent: '#3F4487', extra: '#4E3A2E' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'plain soft rounds: a sitting-up body, a round head on a tapering snout',
    astra: 'indigo dot clusters on the bib joined by lines; ringed tail bands and an orbit curl',
  },
  hook: 'a long indigo-ringed tail, propped on the ground at first, curling up into an orbit loop on the final',
  anchors: [
    'dark eye patches on a pale tapering snout',
    'cream chest bib with indigo star dots',
    'upright sentinel stance with forepaws held at the chest',
    'small dark crescent ears',
  ],
  eyes: 'round, set inside dark eye patches, indigo irises; alert, wide open',
  stages: [
    {
      formId: formId('heedkit'),
      name: 'Heedkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'astra'],
      change:
        'base: a round kit sitting up on its haunches, three star dots on the bib, a short ringed tail propped behind',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('heedmeer'),
      name: 'Heedmeer',
      stage: 2,
      from: formId('heedkit'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'astra'],
      change:
        'stands tall on its hind feet; the bib holds five stars; the longer tail rises and curls at the tip',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('heedwatch'),
      name: 'Heedwatch',
      stage: 3,
      from: formId('heedmeer'),
      cls: 'l',
      scale: 1,
      types: ['normal', 'astra'],
      change:
        'a tall sentinel with one forepaw raised to its brow; the bib stars join into a constellation; the ringed tail is held up in a full orbit loop',
      anatomy: ['legs', 'hands', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other upright small mammals; the eye patches, bib constellation and ringed orbit tail are its read.',
    'Archetypes avoided: a striped scout rodent standing on its tail; a ringed-tail lemur; a brown fox with a cream ruff. No stripes on the back, no ruff.',
    'The tail rings are its own fur bands, not bangles.',
  ],
  nameNotes: 'Heed (to keep watch) + kit; + meer (meerkat); + watch. Shared sound: the watchful "heed".',
  alternates: ['Starsentry', 'Lookmeer'],
  lore: 'Desert travellers navigate by a Heedwatch: it always faces the brightest star.',
};
