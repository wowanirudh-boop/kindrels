// Catalog slot: ic-x3-01 (forms ic-x3-01-a, ic-x3-01-b, ic-x3-01-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('sedgejab'),
  version: 1,
  concept:
    'A fast, quick-footed boxing hare of the farm plains: long sedge-blade leaf ears, huge hind feet and round seed-head knuckles; it grows from a crouching leveret into a heavy, straw-ruffed brawler.',
  inspiration: [
    'brown hares rearing up to box in spring fields',
    'sedge and grass blades, seed heads and the straw stooks stacked at harvest',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: ['farm plains (hay meadows and field margins)', 'farm plains (stubble fields at harvest)'],
  plan: 'hopper',
  motion: 'breathe idle with a bouncing guard; pounce attack (Scythejab and Stookjab lunge with a jab)',
  typeLogic:
    'Grass: a field hare grown from the meadow, with leaf-blade ears and seed-head knuckles. Fighting: hares really box; its big fists and huge feet carry the fighting cue.',
  palette: { base: '#9BBE5A', second: '#F2E8C8', accent: '#C4532F', extra: '#6E4E2E' },
  typeCueSlot: 'base',
  shapeCues: {
    grass: 'leaf ovals: long sedge-blade ears with a midrib, leaf scythe blades along the forearms',
  },
  hook: 'long sedge-blade leaf ears, swept higher and sharper at every stage',
  anchors: [
    'round rust-red seed-head fists with knuckle seams',
    'huge long hind feet in a crouch',
    'cream belly, muzzle and scut',
  ],
  eyes: 'keen (alert, a level upper lid), two, set high and wide on the head; dark nose on a cream muzzle',
  stages: [
    {
      formId: formId('sedgejab'),
      name: 'Sedgejab',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['grass', 'fighting'],
      change: 'base: a crouching leveret with tall leaf ears and two round fists held up in a guard',
      anatomy: ['legs', 'jaws', 'hands', 'tail'],
    },
    {
      formId: formId('scythejab'),
      name: 'Scythejab',
      stage: 2,
      from: formId('sedgejab'),
      cls: 'm',
      scale: 1,
      types: ['grass', 'fighting'],
      change:
        'stands up tall on its hind feet to box; adds curved scythe-like leaf blades along the outer forearms',
      anatomy: ['legs', 'jaws', 'hands', 'tail'],
    },
    {
      formId: formId('stookjab'),
      name: 'Stookjab',
      stage: 3,
      from: formId('scythejab'),
      cls: 'l',
      scale: 1,
      types: ['grass', 'fighting'],
      change:
        'heavy hunched shoulders under a ruff of straw-bundle fur; the fists grow enormous and the ears sweep flat back',
      anatomy: ['legs', 'jaws', 'hands', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other hoppers and long-eared mammals; keep the leaf-blade ears and the seed-head fists together.',
    'Archetypes avoided: a boxing marsupial wearing gloves (these fists are bare seed-head paws, no gloves or wraps); a rabbit with fluffy wrist cuffs; a kicking bunny with a fire nose.',
  ],
  nameNotes:
    'Sedge (the grass) + jab; scythe + jab; stook (a stack of sheaves) + jab. The shared "-jab" names the boxer.',
  alternates: ['Sedgebox', 'Harejab'],
  lore: 'Farmers leave one stook standing at harvest, so the Stookjab has somewhere to spar.',
};
