import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dipotter'),
  version: 2,
  concept:
    'A glacier-lake seal-otter: an otter head and tail on a sleek seal body, dense blue fur, clawed webbed forepaws; it grows a pale ice-blue blaze, then a thick ruff of wet fur.',
  inspiration: [
    'freshwater lake seals that live far from the sea',
    'river otters (round ears, broad muzzle, thick tapering tail, clawed webbed paws)',
    'milky-blue glacier lakes under the high terraces',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['glacier lakes', 'cold terrace reservoirs'],
  plan: 'pinniped',
  motion: 'breathe idle with a slow tail sway; slam attack (belly-flop)',
  typeLogic: 'Water: a diving lake mammal; its sleek blue fur sheds water in long curves.',
  palette: { base: '#3D74C2', second: '#CFE6F5', accent: '#1E3A6B', extra: '#8FC3E8' },
  typeCueSlot: 'base',
  shapeCues: { water: 'long flowing curves, webbed flippers and a fin-like tail in lake blue' },
  hook: 'an otter head on a seal body, propped on big clawed webbed forepaws',
  anchors: [
    'round otter head with small round ears and a broad pale muzzle (no whiskers)',
    'clawed webbed forepaws with dark webs',
    'thick tapering otter tail between fanned hind flippers',
  ],
  eyes: 'gentle (round, glossy, calm), two, set high on the head above the muzzle',
  stages: [
    {
      formId: formId('dipotter'),
      name: 'Dipotter',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['water'],
      change: 'base: a small, round, chubby pup with a big head, propped on stubby clawed webbed paws',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('diptarn'),
      name: 'Diptarn',
      stage: 2,
      from: formId('dipotter'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'stands upright on its hind feet like a sentinel, propped on its long tail, forepaws held up; adds a pale ice-blue chest blaze',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
    {
      formId: formId('dipmoraine'),
      name: 'Dipmoraine',
      stage: 3,
      from: formId('diptarn'),
      cls: 'l',
      scale: 1,
      types: ['water'],
      change:
        'huge and heavy, lying in wait with its head up over its forepaws; its humped back is crusted with dark moraine stones and the blaze grows into a thick ruff of wet ice-blue fur',
      anatomy: ['fins', 'jaws', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other water mammals; the otter head, the clawed webbed forepaws and the ruff are the identifiers.',
    'Archetypes avoided: a white seal pup with a horn; a sea lion with a clown nose and a ball; a sea otter floating on its back with a shell.',
    'Not a seal-to-sea-lion line: the head stays an otter head (round ears, broad muzzle) at every stage, and there are no whiskers.',
  ],
  nameNotes:
    'Dip (a dive) + otter; dip + tarn (a mountain lake); dip + moraine (glacier rubble). Shared sound: "dip".',
  alternates: ['Tarnotter', 'Glaciseal'],
  lore: 'Terrace farmers say a Dipmoraine surfacing in the reservoir means the glacier will send water all summer.',
};
