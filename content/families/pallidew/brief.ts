import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pallidew'),
  version: 1,
  concept:
    'A dawn heron of the cloud meadows whose pale breeding plumes catch the first sun and light up gold in radial fans; it grows into a tall heron with a radiant star crest and a long dagger bill.',
  inspiration: [
    'egrets and herons in breeding plumage: lacy back plumes (aigrettes) raised in a fan during display',
    'sunrise rays fanning over a cloud bank (crepuscular rays)',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['cloud meadows on the meadow islands', 'dew pools at island edges'],
  plan: 'wader',
  motion: 'slow bob idle; strike attack with the bill',
  typeLogic:
    'Light: the plumes glow gold at sunrise and fan out like rays. Normal: a plain pale wading bird of the meadows, soft and round in body.',
  palette: { base: '#F4E7B5', second: '#6F86A6', accent: '#F2B23A', extra: '#E9785C' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radial fan of gold plumes like sun rays, star-pointed plume tips',
    normal: 'a plain rounded body and soft wedge-shaped tail',
  },
  hook: 'a radial fan of gold breeding plumes raised from the back like sunrise rays',
  anchors: [
    'pale gold-white plumage with slate-blue legs, bill and wing tips',
    'gold plume fan on the back',
    'coral bare skin before the eye',
    'S-curved neck on stilt legs',
  ],
  eyes: 'keen, gold irises; coral bare lores between eye and bill',
  stages: [
    {
      formId: formId('pallidew'),
      name: 'Pallidew',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['light', 'normal'],
      change:
        'base: a young heron on stilt legs with an S-neck, a short bill and a small fan of gold back plumes',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('pallimist'),
      name: 'Pallimist',
      stage: 2,
      from: formId('pallidew'),
      cls: 'm',
      scale: 1,
      types: ['light', 'normal'],
      change: 'A developing crest and the emerging markings of Pallimorn',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('pallimorn'),
      name: 'Pallimorn',
      stage: 3,
      from: formId('pallimist'),
      cls: 'l',
      scale: 1,
      types: ['light', 'normal'],
      change:
        'grows tall with a long dagger bill and a wide plume fan; a radiant crest of star-pointed plumes rises from the nape',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other long-legged birds; the gold ray fan on the back is the identifier, and no other wader carries plumes as rays.',
    'Archetypes avoided: a peacock-like display tail (the fan grows from the back, not the tail); a crane with a red crown; a flamingo standing on one leg.',
  ],
  nameNotes:
    'Pallid (pale) + dew (the dawn meadows); pallid + morn (morning). Linked by the shared "Palli-" stem.',
  alternates: ['Pearlwade', 'Plumedawn'],
  lore: 'Meadow islanders wake when the Pallidews light up; a flock of fans on the cloud meadow means a clear day.',
};
