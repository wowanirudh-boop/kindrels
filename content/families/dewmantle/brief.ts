import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dewmantle'),
  version: 1,
  concept:
    'A vast moss-cloaked langur sage of the cloud forest whose long curling tail is a living tea vine; said to have planted the first terraces.',
  inspiration: [
    'mountain langurs: long arms, long tail, a dark face framed by a pale fur hood and long brows',
    'cloud-forest moss and fern curtains, terrace tea bushes and wild rhododendron blossom',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the cloud forest above the highest terraces', 'the old tea gardens'],
  plan: 'climber',
  motion: 'slow sway idle with the moss fringe swinging; pounce attack (a long-armed reach)',
  typeLogic:
    'Grass: its fur has grown over with moss and ferns, its tail is a tea vine in leaf and rhododendrons flower at its shoulders.',
  palette: { base: '#5E9E4F', second: '#E6E1CC', accent: '#E0507E', extra: '#3A3946' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'a hanging moss fringe, fern fronds, pointed tea leaves along a curling vine, blossoms',
  },
  hook: 'a long tail curling up behind it as a tea vine in leaf',
  anchors: [
    'a moss mantle hanging in a scalloped fringe from the shoulders',
    'a pale fur hood around a charcoal face with long sweeping brows',
    'long arms knuckling the ground with charcoal hands',
    'pink rhododendron blossoms at the shoulder',
  ],
  eyes: 'gentle (calm, half-lidded, wise) amber eyes under long cream brows',
  stages: [
    {
      formId: formId('dewdot'),
      name: 'Dewdot',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['grass'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('mistcape'),
      name: 'Mistcape',
      stage: 2,
      from: formId('dewdot'),
      cls: 'm',
      scale: 1,
      types: ['grass'],
      change: 'A developing crest and the emerging markings of Dewmantle',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('dewmantle'),
      name: 'Dewmantle',
      stage: 3,
      from: formId('mistcape'),
      cls: 'xl',
      scale: 1,
      types: ['grass'],
      change: 'single form: a hunched long-armed sage, moss mantle, tea-vine tail, blossoms',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other upright long-armed forms (Platefist, Glasstorm); keep it green, hunched on its knuckles and cloaked.',
    'Archetypes avoided: a grass monkey with a leaf hairdo; a sage ape holding a fan or staff; a forest guardian with a log body.',
    'No held objects: the vine is its own tail, the blossoms grow from the moss.',
  ],
  nameNotes: 'Dew (cloud-forest mist) + mantle (its moss cloak). Legendaries need no shared family sound.',
  alternates: ['Mosselder', 'Teaveil'],
  lore: 'Story anchor of the region: the terrace folk say Dewmantle planted the first terraces and the first tea, and that it still walks the cloud forest above the fields at dawn.',
};
