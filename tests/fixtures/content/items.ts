import { defineContent } from '../../../content/_lib';
import { FIXTURE_PROVENANCE } from './provenance';

export const ITEMS = defineContent('item', FIXTURE_PROVENANCE, [
  {
    id: 'tide-shard',
    name: 'Tide Shard',
    kind: 'catalyst',
    description: 'A catalyst.',
    effects: [],
    consumable: true,
  },
  {
    id: 'reed-skiff',
    name: 'Reed Skiff',
    kind: 'traversal',
    description: 'Opens water.',
    effects: [],
    consumable: false,
    capability: 'water',
  },
  {
    id: 'plain-orb',
    name: 'Plain Orb',
    kind: 'orb',
    description: 'A capture orb.',
    effects: [{ kind: 'captureMul', mul: 1 }],
    consumable: true,
  },
]);
