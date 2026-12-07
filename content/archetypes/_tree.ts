/**
 * Helpers for the shared talent trees (creatures-progression draft §3.9). A tree is written as
 * its five tiers; the helper sets each node's cost from its tier, prefixes node ids with the
 * tree id and scopes exclusive groups to the tree. Effects use only kinds the battle effect
 * registry lists for talents (src/engine/battle/effects; talent kinds from track T13).
 */
import type { EffectSpec } from '../../src/contracts/move';
import type { ArchetypeDef, TalentNodeDef, TalentTier } from '../../src/contracts/talent';
import type { Raw } from '../_lib';

export const TREE_PROVENANCE = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/creatures-progression.md §3.9; planning/tracks/T14.md',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
} as const;

/** Point cost per tier (§3.9). */
export const TIER_COST: Readonly<Record<TalentTier, number>> = { 1: 5, 2: 15, 3: 30, 4: 60, 5: 100 };

/** One node before the helper fills in its id prefix, tier and cost. */
export interface NodeSpec {
  key: string;
  name: string;
  effects: EffectSpec[];
  /** Nodes of one tree sharing this key are mutually exclusive. */
  exclusive?: string;
  minStage?: 1 | 2 | 3;
}

export interface TreeSpec {
  t1: [NodeSpec, NodeSpec, NodeSpec];
  t2: [NodeSpec, NodeSpec, NodeSpec];
  t3: [NodeSpec, NodeSpec];
  t4: [NodeSpec, NodeSpec];
  t5: NodeSpec;
}

function node(tree: string, tier: TalentTier, s: NodeSpec): Raw<TalentNodeDef> {
  return {
    id: `${tree}-${s.key}`,
    name: s.name,
    tier,
    cost: TIER_COST[tier],
    effects: s.effects,
    ...(s.exclusive !== undefined ? { exclusiveGroup: `${tree}-${s.exclusive}` } : {}),
    ...(s.minStage !== undefined ? { minStage: s.minStage } : {}),
  };
}

export function tree(id: string, name: string, spec: TreeSpec): Raw<ArchetypeDef> {
  return {
    id,
    name,
    nodes: [
      ...spec.t1.map((s) => node(id, 1, s)),
      ...spec.t2.map((s) => node(id, 2, s)),
      ...spec.t3.map((s) => node(id, 3, s)),
      ...spec.t4.map((s) => node(id, 4, s)),
      node(id, 5, spec.t5),
    ],
  };
}

/** A node in a family's own set (no path, no unlock threshold): id, tier and cost filled in. */
export function familyNode(family: string, tier: TalentTier, s: NodeSpec): Raw<TalentNodeDef> {
  return node(`${family}-family`, tier, s);
}

// ---- effect shorthands (talent kinds of the registry) --------------------------------

type Filter = { moveId?: string; type?: string; tag?: string; category?: string };

export const typeBoost = (type: string, mul: number): EffectSpec => ({ kind: 'typeBoost', type, mul });
export const statBoost = (stat: 'atk' | 'def' | 'spa' | 'spd', mul: number): EffectSpec => ({
  kind: 'statBoost',
  stat,
  mul,
});
export const costMul = (mul: number, filter?: Filter): EffectSpec => ({
  kind: 'staminaCost',
  mul,
  ...(filter ? { filter } : {}),
});
export const costAdd = (add: number, filter?: Filter): EffectSpec => ({
  kind: 'staminaCost',
  add,
  ...(filter ? { filter } : {}),
});
export const regen = (add: number): EffectSpec => ({ kind: 'staminaRegen', add });
export const pool = (by: number): EffectSpec => ({ kind: 'staminaPool', by });
export const accuracy = (mul: number, filter?: Filter): EffectSpec => ({
  kind: 'accuracyBoost',
  mul,
  ...(filter ? { filter } : {}),
});
export const crit = (by: 1 | 2, filter?: Filter): EffectSpec => ({
  kind: 'critBoost',
  by,
  ...(filter ? { filter } : {}),
});
export const priority = (filter: Filter): EffectSpec => ({ kind: 'priorityBoost', by: 1, filter });
export const immune = (status: string): EffectSpec => ({ kind: 'statusImmunity', status });
export const airborne: EffectSpec = { kind: 'airborne' };
/** Unlocks tier-3 (conditional and reactive) combos (§3.8). */
export const reactive: EffectSpec = { kind: 'comboReactive' };
/** Unlocks signature combos (§3.8); every capstone carries it. */
export const signature: EffectSpec = { kind: 'comboSignature' };
