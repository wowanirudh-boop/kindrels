/**
 * Checks for talent data beyond the registry's (shape, unlockability and effect kinds). Each
 * returns a list of problems; empty means valid.
 */
import type { FormDef } from '../../../contracts/form';
import type { ArchetypeDef, TalentNodeDef } from '../../../contracts/talent';
import type { EffectRegistry } from '../../battle/effects/registry';
import {
  FAMILY_NODE_MAX_TIER,
  FAMILY_NODES_MAX,
  FAMILY_NODES_MIN,
  maxSpendBelow,
  pathShapeProblems,
  TALENT_TIER_LIST,
  TALENT_TIERS,
} from './rules';

function nodeProblems(n: TalentNodeDef, effects: EffectRegistry, at: string): string[] {
  const out: string[] = [];
  if (!n.name) out.push(`${at}: node ${n.id} has no name`);
  if (n.effects.length === 0) out.push(`${at}: node ${n.id} has no effects`);
  if (n.minStage !== undefined && ![1, 2, 3].includes(n.minStage))
    out.push(`${at}: node ${n.id} has a bad minStage`);
  out.push(...effects.validateAll(n.effects, 'talent', `${at} node ${n.id}`));
  return out;
}

/**
 * One shared tree: the §3.9 shape (3/3/2/2/1 nodes at 5/15/30/60/100), node ids prefixed with
 * the tree id, valid talent effects, exclusive groups of at least two nodes of one tier, and
 * every tier still unlockable when each group holds only one node.
 */
export function validateTalentTree(a: ArchetypeDef, effects: EffectRegistry): string[] {
  const at = `archetype ${a.id}`;
  const out = pathShapeProblems(a).map((m) => `${at}: ${m}`);
  if (!a.name) out.push(`${at}: missing name`);
  const ids = new Set<string>();
  for (const n of a.nodes) {
    if (ids.has(n.id)) out.push(`${at}: repeated node ${n.id}`);
    ids.add(n.id);
    if (!n.id.startsWith(`${a.id}-`)) out.push(`${at}: node ${n.id} must start with "${a.id}-"`);
    out.push(...nodeProblems(n, effects, at));
  }
  const groups = new Map<string, TalentNodeDef[]>();
  for (const n of a.nodes)
    if (n.exclusiveGroup !== undefined)
      groups.set(n.exclusiveGroup, [...(groups.get(n.exclusiveGroup) ?? []), n]);
  for (const [g, ns] of groups) {
    if (ns.length < 2) out.push(`${at}: exclusive group ${g} has one node`);
    if (new Set(ns.map((n) => n.tier)).size > 1) out.push(`${at}: exclusive group ${g} spans tiers`);
  }
  for (const t of TALENT_TIER_LIST) {
    const can = maxSpendBelow(a, t);
    if (can < TALENT_TIERS[t].unlock)
      out.push(`${at}: tier ${t} never unlocks (${can} of ${TALENT_TIERS[t].unlock} points reachable)`);
  }
  return out;
}

/** A form's family nodes: 2–4, tiers 1–4 at the tier costs, valid effects, unique ids. */
export function validateFamilyNodes(
  form: Pick<FormDef, 'id' | 'talentExtras'>,
  effects: EffectRegistry,
): string[] {
  const at = `form ${form.id} family nodes`;
  const out: string[] = [];
  const nodes = form.talentExtras;
  if (nodes.length < FAMILY_NODES_MIN || nodes.length > FAMILY_NODES_MAX)
    out.push(`${at}: ${nodes.length} nodes, needs ${FAMILY_NODES_MIN}–${FAMILY_NODES_MAX}`);
  const ids = new Set<string>();
  for (const n of nodes) {
    if (ids.has(n.id)) out.push(`${at}: repeated node ${n.id}`);
    ids.add(n.id);
    if (n.tier > FAMILY_NODE_MAX_TIER) out.push(`${at}: ${n.id} is tier ${n.tier}; family nodes stop at 4`);
    else if (n.cost !== TALENT_TIERS[n.tier].cost)
      out.push(`${at}: ${n.id} tier ${n.tier} must cost ${TALENT_TIERS[n.tier].cost}`);
    out.push(...nodeProblems(n, effects, at));
  }
  return out;
}

/** Tree ids must be unique across the catalog and node ids unique across every tree. */
export function talentCatalogProblems(trees: readonly ArchetypeDef[]): string[] {
  const out: string[] = [];
  const treeIds = new Set<string>();
  const nodeIds = new Map<string, string>();
  for (const a of trees) {
    if (treeIds.has(a.id)) out.push(`archetype ${a.id} is defined twice`);
    treeIds.add(a.id);
    for (const n of a.nodes) {
      const prev = nodeIds.get(n.id);
      if (prev !== undefined && prev !== a.id) out.push(`node ${n.id} is in ${prev} and ${a.id}`);
      nodeIds.set(n.id, a.id);
    }
  }
  return out;
}
