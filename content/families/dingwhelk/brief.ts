import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dingwhelk'),
  version: 1,
  concept:
    'A mountain snail whose shell is a hammered brass singing bowl; it rings when struck, and each stage nests another bowl-rim on its back.',
  inspiration: [
    'land snails of wet mountain terraces (eye stalks, a broad gliding foot)',
    'hammered brass singing bowls rung in monastery halls',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['wet terrace walls', 'monastery courtyards after rain'],
  plan: 'shelled',
  motion: 'breathe idle with a slow eye-stalk sway; slam attack (the bowl rings)',
  typeLogic:
    'Metal: the shell is hammered brass, rimmed and dimpled like a struck bowl; its ring is the creature voice.',
  palette: { base: '#6B8CC4', second: '#D9A441', accent: '#9A6428', extra: '#D7E0F4' },
  typeCueSlot: 'second',
  shapeCues: {
    metal: 'a smooth brass dome with straight bevelled rim rings and hammer dimples',
  },
  hook: 'a brass singing-bowl shell with a thick rim ring, one more nested rim each stage',
  anchors: [
    'periwinkle soft body with a pale gliding sole and skin grooves',
    'two eye stalks with the eyes at their tips',
    'hammered brass dome with a bronze rim ring and dimples',
  ],
  eyes: 'round, on the tips of two eye stalks, calm; a small mouth under two short feelers',
  stages: [
    {
      formId: formId('dingwhelk'),
      name: 'Dingwhelk',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal'],
      change: 'base: a small round snail with a big head, one brass bowl with a single rim ring',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('dinbellow'),
      name: 'Dinbellow',
      stage: 2,
      from: formId('dingwhelk'),
      cls: 'm',
      scale: 1,
      types: ['metal'],
      change: 'longer foot and a raised neck; the bowl grows a second, smaller nested rim on top',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('dingthrum'),
      name: 'Dingthrum',
      stage: 3,
      from: formId('dinbellow'),
      cls: 'l',
      scale: 1,
      types: ['metal'],
      change:
        'large, with a stacked tower of three bowl-rims; the rear of the foot lifts into a padded striker club',
      anatomy: ['shell', 'noLegs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other shelled forms; the bowl rims and the eye stalks are the identifiers, so no spiral cone shell.',
    'Archetypes avoided: a snail with a spiral shell and a sticky slime body; a hermit crab in a metal pot; a bell creature with a face.',
    'The shell is always carried by a full snail body (head, stalks, mouth, sole), never a bowl with eyes.',
  ],
  nameNotes:
    'Ding (a bell tone) + whelk (a sea snail); din + bellow; ding + thrum. Shared sound: "din/ding", the ring of the bowl.',
  alternates: ['Bowlsnail', 'Chimewhelk'],
  lore: 'Monks set out water after rain; a Dingthrum that drinks rings once, and the whole valley hears it.',
};
