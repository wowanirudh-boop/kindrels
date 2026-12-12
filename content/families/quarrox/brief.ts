// Catalog slot: fj-x2-07
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('quarrox'),
  version: 1,
  concept:
    'A glacier musk ox with a frost-crusted shoulder hump and a floor-length fur skirt; the elder carries glacier boulders frozen into its hump.',
  inspiration: [
    'musk oxen: the long guard-hair skirt, the broad horn boss that sweeps down and hooks up, the shoulder hump',
    'glacial erratics: boulders carried and dropped by ice, and hoarfrost crystals on wool',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the glacier ice field', 'heath and moor in winter'],
  plan: 'heavy',
  motion: 'slow breathe idle (the skirt sways); slam attack, head down behind the horn boss',
  typeLogic:
    'Ice: hoarfrost grows on its hump as hexagonal crystals. Terra: a ground-shaking grazer that, like a glacier, carries the land with it (its boulders).',
  palette: { base: '#5E4634', second: '#E9F0F4', accent: '#8FCBE0', extra: '#C9BBA0' },
  typeCueSlot: 'accent',
  shapeCues: {
    ice: 'hexagonal frost crystals standing on a white frost cap',
    terra: 'a flat-bottomed, mound-like body and grey glacier boulders',
  },
  hook: 'a frost-capped shoulder hump crowned with hexagonal ice crystals',
  anchors: [
    'umber fur skirt of layered pointed tufts down to the hooves',
    'a pale horn boss that sweeps down past the eye and hooks up',
    'pale frosted muzzle and heavy pale hooves',
  ],
  eyes: 'stern (low lid), two, small and dark, in front of the horn sweep',
  stages: [
    {
      formId: formId('quarrox'),
      name: 'Quarrox',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'base: a leggy young musk ox, back level and head held up, with a knee-length skirt, a small frost cap and two crystals on its hump',
      anatomy: ['legs', 'jaws', 'horns'],
    },
    {
      formId: formId('quarridge'),
      name: 'Quarridge',
      stage: 2,
      from: formId('quarrox'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'terra'],
      change: 'A developing crest and the emerging markings of Quarrolith',
      anatomy: ['legs', 'jaws', 'horns'],
    },
    {
      formId: formId('quarrolith'),
      name: 'Quarrolith',
      stage: 3,
      from: formId('quarridge'),
      cls: 'xl',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'a front-heavy wedge: the shoulder hump towers over a back that slopes down to a low rump, the head is lowered between braced forelegs behind the horn boss, the skirt sweeps the ground, and glacier boulders are frozen into the sloping back',
      anatomy: ['legs', 'jaws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling and Tierback (oat-wool yak with slate ledges and slender legs). Quarrox is dark umber, its skirt hides the legs, and its back carries frost and boulders, not stepped slate.',
    'Archetypes avoided: an ice-age mammoth or boar with tusks; a bison with a mane of fire. No tusks, no flame.',
  ],
  nameNotes: 'Quarry (stone) + ox; quarry + -lith (stone).',
  alternates: ['Rimeox', 'Glacimusk'],
  lore: 'Where an old Quarrolith lies down for its last winter, a ring of boulders is left on the moor in spring.',
};
