/**
 * Talent rules (design document §13; creatures-progression draft §3.9; REVIEW.md C25).
 *
 * A Kindrel has as many talent points as its level. A form offers three shared archetype
 * paths and its family nodes. Inside a path, a node of tier t unlocks once the path's nodes of
 * lower tiers cost at least `TALENT_TIERS[t].unlock` points. Owned nodes are the active ones
 * (C25), limited to one capstone and two tier-4 nodes in total (the Beastmaster raises the
 * tier-4 allowance on one Kindrel) and to one node of each exclusive group.
 *
 * Family nodes belong to no path: they have no unlock threshold, only their tier's cost, the
 * limits above and any `minStage` (decision `FAMILY_NODES_UNGATED`).
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { ArchetypeId, TalentId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import type { ArchetypeDef, TalentAllowance, TalentNodeDef, TalentTier } from '../../../contracts/talent';
import { TALENT_ALLOWANCE } from '../../../contracts/talent';
import type { ClassModifier } from '../../../contracts/trainer';

export interface TalentTierRule {
  /** Nodes of this tier in every path. */
  nodes: number;
  /** Points each node costs. */
  cost: number;
  /** Points spent on the path's lower tiers before a node of this tier can be bought. */
  unlock: number;
}

/** The path structure of §3.9. */
export const TALENT_TIERS: Readonly<Record<TalentTier, TalentTierRule>> = Object.freeze({
  1: { nodes: 3, cost: 5, unlock: 0 },
  2: { nodes: 3, cost: 15, unlock: 10 },
  3: { nodes: 2, cost: 30, unlock: 40 },
  4: { nodes: 2, cost: 60, unlock: 100 },
  5: { nodes: 1, cost: 100, unlock: 200 },
});

export const TALENT_TIER_LIST: readonly TalentTier[] = Object.freeze([1, 2, 3, 4, 5]);

/** Every node of a path without exclusive groups: 3×5 + 3×15 + 2×30 + 2×60 + 100. */
export const PATH_FULL_COST = TALENT_TIER_LIST.reduce(
  (s, t) => s + TALENT_TIERS[t].nodes * TALENT_TIERS[t].cost,
  0,
);

/** Family nodes: 2–4 per form, tiers 1–4, no unlock threshold. */
export const FAMILY_NODES_MIN = 2;
export const FAMILY_NODES_MAX = 4;
export const FAMILY_NODE_MAX_TIER: TalentTier = 4;
/** Decision: family nodes have no unlock threshold (they belong to no path). */
export const FAMILY_NODES_UNGATED = true;

/** Talent points = level (creatures-progression decision 10), also for captures. */
export function talentPoints(level: number): number {
  return Math.max(0, Math.floor(level));
}

/** Where a node a form offers comes from: one of its paths, or its family. */
export interface OfferedNode {
  node: TalentNodeDef;
  /** The path, or null for a family node. */
  path: ArchetypeId | null;
}

/** Every node a form offers, keyed by id, in path order then family order. */
export function offeredNodes(db: Pick<ContentDb, 'archetypes'>, form: FormDef): Map<TalentId, OfferedNode> {
  const out = new Map<TalentId, OfferedNode>();
  for (const p of form.talentPaths) {
    const a = db.archetypes.get(p);
    for (const node of a?.nodes ?? []) out.set(node.id, { node, path: p });
  }
  for (const node of form.talentExtras) out.set(node.id, { node, path: null });
  return out;
}

/** The allowance for a Kindrel: the default, plus the class's extra tier-4 nodes when it is designated. */
export function allowanceFor(passives: readonly ClassModifier[] = [], designated = false): TalentAllowance {
  let tier4 = TALENT_ALLOWANCE.tier4;
  if (designated) for (const p of passives) if (p.kind === 'extraTier4') tier4 += p.count;
  return { capstones: TALENT_ALLOWANCE.capstones, tier4 };
}

/** Points a set of nodes costs (unknown ids cost nothing). */
export function spentOn(ids: readonly TalentId[], offered: ReadonlyMap<TalentId, OfferedNode>): number {
  let s = 0;
  for (const id of ids) s += offered.get(id)?.node.cost ?? 0;
  return s;
}

/** Points the lower tiers of a node's path cost among the owned nodes. */
function lowerTierSpend(
  owned: readonly TalentId[],
  offered: ReadonlyMap<TalentId, OfferedNode>,
  path: ArchetypeId,
  tier: TalentTier,
): number {
  let s = 0;
  for (const id of owned) {
    const o = offered.get(id);
    if (o && o.path === path && o.node.tier < tier) s += o.node.cost;
  }
  return s;
}

export type TalentProblem =
  | { code: 'unknown'; id: TalentId }
  | { code: 'duplicate'; id: TalentId }
  | { code: 'points'; spent: number; points: number }
  | { code: 'stage'; id: TalentId; minStage: number }
  | { code: 'locked'; id: TalentId; need: number; have: number }
  | { code: 'exclusive'; id: TalentId; group: string }
  | { code: 'capstones'; owned: number; allowed: number }
  | { code: 'tier4'; owned: number; allowed: number };

/** Everything that makes a set of owned nodes illegal for this form and level; empty when legal. */
export function allocationProblems(
  ids: readonly TalentId[],
  form: FormDef,
  level: number,
  db: Pick<ContentDb, 'archetypes'>,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
  offered: ReadonlyMap<TalentId, OfferedNode> = offeredNodes(db, form),
): TalentProblem[] {
  const out: TalentProblem[] = [];
  const seen = new Set<TalentId>();
  const groups = new Map<string, TalentId>();
  let capstones = 0;
  let tier4 = 0;
  for (const id of ids) {
    if (seen.has(id)) {
      out.push({ code: 'duplicate', id });
      continue;
    }
    seen.add(id);
    const o = offered.get(id);
    if (!o) {
      out.push({ code: 'unknown', id });
      continue;
    }
    const n = o.node;
    if (n.minStage !== undefined && form.stage < n.minStage)
      out.push({ code: 'stage', id, minStage: n.minStage });
    if (o.path !== null) {
      const need = TALENT_TIERS[n.tier].unlock;
      const have = lowerTierSpend(ids, offered, o.path, n.tier);
      if (have < need) out.push({ code: 'locked', id, need, have });
    }
    if (n.exclusiveGroup !== undefined) {
      if (groups.has(n.exclusiveGroup)) out.push({ code: 'exclusive', id, group: n.exclusiveGroup });
      else groups.set(n.exclusiveGroup, id);
    }
    if (n.tier === 5) capstones++;
    if (n.tier === 4) tier4++;
  }
  if (capstones > allowance.capstones)
    out.push({ code: 'capstones', owned: capstones, allowed: allowance.capstones });
  if (tier4 > allowance.tier4) out.push({ code: 'tier4', owned: tier4, allowed: allowance.tier4 });
  const spent = spentOn([...seen], offered);
  const points = talentPoints(level);
  if (spent > points) out.push({ code: 'points', spent, points });
  return out;
}

/** A short sentence for a problem, for the UI and test messages. */
export function describeTalentProblem(p: TalentProblem): string {
  switch (p.code) {
    case 'unknown':
      return `${p.id} is not offered by this form`;
    case 'duplicate':
      return `${p.id} is owned twice`;
    case 'points':
      return `needs ${p.spent} points, has ${p.points}`;
    case 'stage':
      return `${p.id} needs stage ${p.minStage}`;
    case 'locked':
      return `${p.id} needs ${p.need} points in lower tiers of its path, has ${p.have}`;
    case 'exclusive':
      return `${p.id} excludes another node of group ${p.group}`;
    case 'capstones':
      return `${p.owned} capstones owned, ${p.allowed} allowed`;
    case 'tier4':
      return `${p.owned} tier-4 nodes owned, ${p.allowed} allowed`;
  }
}

/** A Kindrel's talent budget. */
export interface TalentBudget {
  points: number;
  spent: number;
  free: number;
}

export function talentBudget(
  k: Pick<Kindrel, 'level' | 'talents'>,
  offered: ReadonlyMap<TalentId, OfferedNode>,
): TalentBudget {
  const points = talentPoints(k.level);
  const spent = spentOn(k.talents, offered);
  return { points, spent, free: points - spent };
}

/** The tier rules a path breaks; empty when it has the §3.9 shape. */
export function pathShapeProblems(a: ArchetypeDef): string[] {
  const out: string[] = [];
  for (const t of TALENT_TIER_LIST) {
    const n = a.nodes.filter((x) => x.tier === t).length;
    if (n !== TALENT_TIERS[t].nodes) out.push(`tier ${t} has ${n} nodes, needs ${TALENT_TIERS[t].nodes}`);
  }
  for (const n of a.nodes)
    if (n.cost !== TALENT_TIERS[n.tier]?.cost)
      out.push(`${n.id}: tier ${n.tier} costs ${TALENT_TIERS[n.tier]?.cost}, not ${n.cost}`);
  return out;
}

/**
 * The most points the nodes of a path can hold at once, below a tier (exclusive groups take
 * only their dearest member). Used to check that every tier, the capstone included, can unlock.
 */
export function maxSpendBelow(a: ArchetypeDef, tier: number): number {
  const groups = new Map<string, number>();
  let s = 0;
  for (const n of a.nodes) {
    if (n.tier >= tier) continue;
    if (n.exclusiveGroup === undefined) s += n.cost;
    else groups.set(n.exclusiveGroup, Math.max(groups.get(n.exclusiveGroup) ?? 0, n.cost));
  }
  for (const v of groups.values()) s += v;
  return s;
}

/** The most points one path can hold (every node, one per exclusive group). */
export function pathMaxSpend(a: ArchetypeDef): number {
  return maxSpendBelow(a, Number.POSITIVE_INFINITY);
}
