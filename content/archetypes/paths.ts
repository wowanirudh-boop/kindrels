/**
 * A few shared talent paths (`ArchetypeDef`; creatures-progression draft §3.9) for NPC team
 * tests. One node per tier at the draft's costs (5, 15, 30, 60, 100), using only effect kinds
 * the registry lists for talents. The full trees (about 24, three tier-1 nodes each) belong
 * to the talents track, which may replace or extend these.
 */
import type { ArchetypeDef, TalentNodeDef } from '../../src/contracts/talent';
import { defineContent, type Raw } from '../_lib';

const PROVENANCE = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/creatures-progression.md §3.9; planning/tracks/T10.md',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
} as const;

const COST = { 1: 5, 2: 15, 3: 30, 4: 60, 5: 100 } as const;

const node = (
  id: string,
  name: string,
  tier: TalentNodeDef['tier'],
  effects: Raw<TalentNodeDef>['effects'],
): Raw<TalentNodeDef> => ({ id, name, tier, cost: COST[tier], effects });

const boost = (type: string, mul: number) => [{ kind: 'typeBoost', type, mul }];

export const PATHS = defineContent('archetype', PROVENANCE, [
  {
    id: 'flamekeeper',
    name: 'Flamekeeper',
    nodes: [
      node('flamekeeper-kindle', 'Kindle', 1, boost('fire', 1.05)),
      node('flamekeeper-banked-coals', 'Banked Coals', 2, boost('fire', 1.1)),
      node('flamekeeper-ash-skin', 'Ash Skin', 3, [{ kind: 'statusImmunity', status: 'burn' }]),
      node('flamekeeper-forge-heart', 'Forge Heart', 4, boost('fire', 1.15)),
      node('flamekeeper-wildfire', 'Wildfire', 5, boost('fire', 1.25)),
    ],
  },
  {
    id: 'stoneguard',
    name: 'Stoneguard',
    nodes: [
      node('stoneguard-pebble-hide', 'Pebble Hide', 1, [{ kind: 'statusImmunity', status: 'poison' }]),
      node('stoneguard-bedrock', 'Bedrock', 2, boost('rock', 1.1)),
      node('stoneguard-steady-pulse', 'Steady Pulse', 3, [{ kind: 'statusImmunity', status: 'paralysis' }]),
      node('stoneguard-quarry-fist', 'Quarry Fist', 4, boost('rock', 1.15)),
      node('stoneguard-mountain-root', 'Mountain Root', 5, [{ kind: 'statusImmunity', status: 'sleep' }]),
    ],
  },
  {
    id: 'skydancer',
    name: 'Skydancer',
    nodes: [
      node('skydancer-updraft', 'Updraft', 1, boost('air', 1.05)),
      node('skydancer-lift', 'Lift', 2, [{ kind: 'airborne' }]),
      node('skydancer-tailwind', 'Tailwind Rider', 3, boost('air', 1.1)),
      node('skydancer-squall', 'Squall Heart', 4, boost('air', 1.15)),
      node('skydancer-jetstream', 'Jetstream', 5, boost('air', 1.25)),
    ],
  },
] satisfies Raw<ArchetypeDef>[]);
