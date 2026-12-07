import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dingwhelk'),
  version: 1,
  concept:
    'A mountain snail with a coiled shell of hammered brass whose aperture lip flares into a singing-bowl rim; it rings when struck, and each stage adds another bowl-rim ridge and a taller spire.',
  inspiration: [
    'land snails of wet mountain terraces (eye stalks, a broad gliding foot)',
    'hammered brass singing bowls rung in monastery halls',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['wet terrace walls', 'monastery courtyards after rain'],
  plan: 'shelled',
  motion: 'breathe idle with a slow eye-stalk sway; slam attack (the bowl rings)',
  typeLogic:
    'Metal: the coiled shell is hammered brass with a flared bronze bowl rim at its lip; its ring is the creature voice.',
  palette: { base: '#6B8CC4', second: '#D9A441', accent: '#9A6428', extra: '#D7E0F4' },
  typeCueSlot: 'second',
  shapeCues: {
    metal: 'a brass coil with a whorl seam, growth lines and bevelled bronze bowl-rim lips and ridges',
  },
  hook: 'a coiled hammered-brass shell whose lip flares into a bronze singing-bowl rim, one more rim ridge each stage',
  anchors: [
    'periwinkle soft body with a pale gliding sole and skin grooves',
    'two eye stalks with the eyes at their tips',
    'coiled brass shell with a whorl seam, a spire and a flared bronze bowl-rim lip',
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
      change:
        'base: a small round snail hunched under a big upright shell, its big head resting low at the front; one flared bowl-rim lip and a short spire',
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
      change:
        'stretched out in a long glide: a longer foot, the shell laid back and the neck lifted high; a second flared bowl-rim ridge grows along the whorl',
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
        'large and reared tall up a column of foot, the taller stepped spire pointing skyward with two rim ridges; the rear of the foot cocks a padded striker club',
      anatomy: ['shell', 'noLegs', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other shelled forms; the flared bronze bowl-rim lip and ridges and the eye stalks are the identifiers.',
    'Archetypes avoided: a snail with a spiral shell and a sticky slime body; a hermit crab in a metal pot; a bell creature with a face.',
    'The shell is always carried by a full snail body (head, stalks, mouth, sole), never a bowl with eyes, and never a flat plate under the shell.',
  ],
  nameNotes:
    'Ding (a bell tone) + whelk (a sea snail); din + bellow; ding + thrum. Shared sound: "din/ding", the ring of the bowl.',
  alternates: ['Bowlsnail', 'Chimewhelk'],
  lore: 'Monks set out water after rain; a Dingthrum that drinks rings once, and the whole valley hears it.',
};
