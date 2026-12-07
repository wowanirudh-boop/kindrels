import type { Raw } from '../../../../../content/_lib';
import { defineFamily } from '../../../../../content/_lib';
import type { FormDef } from '../../../../../src/contracts/form';
import { FIXTURE_PROVENANCE } from '../../provenance';

const shared = {
  captureResistance: 30,
  talentPaths: ['bruiser', 'bulwark', 'tempo'],
  teachable: ['contact'],
  obtain: ['wild'],
  anatomy: ['jaws', 'legs', 'tail'],
} as const;

const pup: Raw<FormDef> = {
  ...shared,
  id: 'reed-pup',
  index: 1,
  familyId: 'reed-pup',
  stage: 1,
  final: false,
  name: 'Reed Pup',
  types: ['grass'],
  base: { hp: 50, atk: 60, def: 50, spa: 40, spd: 40, spe: 60 },
  xpYield: 0.8,
  talentExtras: [],
  learnset: [
    { level: 1, moveId: 'reed-snap' },
    { level: 5, moveId: 'silt-veil' },
  ],
  evolutions: [{ to: 'reed-hound', ep: 100, conditions: [{ kind: 'catalyst', itemId: 'tide-shard' }] }],
};

const hound: Raw<FormDef> = {
  ...shared,
  id: 'reed-hound',
  index: 2,
  familyId: 'reed-pup',
  stage: 2,
  final: true,
  name: 'Reed Hound',
  types: ['grass', 'water'],
  base: { hp: 80, atk: 90, def: 75, spa: 60, spd: 60, spe: 85 },
  xpYield: 1.25,
  talentExtras: [{ id: 'reed-hound-howl', name: 'Howl', tier: 2, cost: 15, effects: [] }],
  learnset: [{ level: 1, moveId: 'reed-snap' }],
  evolutions: [],
  obtain: ['evolution'],
};

export const REED_PUP = defineFamily(FIXTURE_PROVENANCE, {
  family: {
    id: 'reed-pup',
    root: 'reed-pup',
    forms: ['reed-pup', 'reed-hound'],
    homeRegion: 'tidewater',
    branching: false,
  },
  forms: [pup, hound],
  habitats: [
    { formId: 'reed-pup', habitats: ['reed maze'], climates: ['coast', 'plains'], underground: false },
  ],
});
