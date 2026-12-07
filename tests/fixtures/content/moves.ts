import { defineContent } from '../../../content/_lib';
import { FIXTURE_PROVENANCE } from './provenance';

export const MOVES = defineContent('move', FIXTURE_PROVENANCE, [
  {
    id: 'reed-snap',
    name: 'Reed Snap',
    type: 'grass',
    category: 'physical',
    power: 40,
    accuracy: 100,
    priority: 0,
    target: 'foe',
    staminaTier: 'basic',
    tags: ['contact'],
    effects: [],
    learnTier: 1,
    requires: ['jaws'],
    comboRole: 'attack',
    masteryTrack: 'power',
    variants: [{ id: 'reed-snap-keen', name: 'Keen', accuracyAdd: 5 }],
  },
  {
    id: 'silt-veil',
    name: 'Silt Veil',
    type: 'water',
    category: 'status',
    power: 0,
    accuracy: null,
    priority: 0,
    target: 'ownSide',
    staminaTier: 'defensive',
    tags: ['guard'],
    effects: [{ kind: 'sideCondition', id: 'barrier', turns: 5 }],
    learnTier: 1,
    requires: [],
    comboRole: 'defence',
    masteryTrack: 'stamina',
    variants: [],
  },
]);

export const COMBOS = defineContent('combo', FIXTURE_PROVENANCE, [
  {
    id: 'veiled-snap',
    name: 'Veiled Snap',
    components: ['silt-veil', 'reed-snap'],
    resolution: 'sequential',
  },
]);
