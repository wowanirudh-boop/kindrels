import { defineContent } from '../../../../content/_lib';
import { FIXTURE_PROVENANCE } from '../provenance';

export const CALLS = defineContent('call', FIXTURE_PROVENANCE, [
  {
    id: 'brace',
    name: 'Brace',
    cpCost: 2,
    timing: 'command',
    target: 'ally',
    formats: ['singles', 'doubles'],
    effects: [{ kind: 'damageMul', mul: 0.7 }],
  },
]);

export const CLASSES = defineContent('class', FIXTURE_PROVENANCE, [
  {
    id: 'warden',
    name: 'Warden',
    passive: [{ kind: 'effect', effects: [{ kind: 'staminaCostAdd', tag: 'guard', add: -5 }] }],
    enhancedCalls: ['brace'],
    callMods: { brace: [{ kind: 'damageMul', mul: 0.6 }] },
    fieldPerk: 'no field-hazard damage',
  },
]);

export const TRAINERS = defineContent('trainer', FIXTURE_PROVENANCE, [
  {
    id: 'tw-hall-master-1',
    name: 'Marin',
    title: 'Hall Master',
    role: 'hallMaster',
    regionId: 'tidewater',
    relLevel: [300, 300],
    storyPos: 200,
    classId: 'warden',
    aiProfile: 'patient',
    team: {
      members: [
        { familyId: 'reed-pup', moves: ['reed-snap'], talents: ['bruiser-grip'], heldItem: 'tide-shard' },
      ],
    },
    format: 'singles',
    intro: ['Show me patience.'],
    defeat: ['Well waited.'],
  },
]);

export const ALIASES = defineContent('alias', FIXTURE_PROVENANCE, [
  { kind: 'move', from: 'reed-bite', to: 'reed-snap' },
]);
