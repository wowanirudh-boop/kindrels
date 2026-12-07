import { defineContent } from '../../../content/_lib';
import { FIXTURE_PROVENANCE } from './provenance';

const node = (id: string, tier: 1 | 2 | 3 | 4 | 5, cost: number) => ({
  id,
  name: id,
  tier,
  cost,
  effects: [{ kind: 'statMul', stat: 'atk', mul: 1.05 }],
});

export const ARCHETYPES = defineContent('archetype', FIXTURE_PROVENANCE, [
  { id: 'bruiser', name: 'Bruiser', nodes: [node('bruiser-grip', 1, 5), node('bruiser-crown', 5, 100)] },
  { id: 'bulwark', name: 'Bulwark', nodes: [node('bulwark-stance', 1, 5)] },
  { id: 'tempo', name: 'Tempo', nodes: [node('tempo-step', 1, 5)] },
]);
