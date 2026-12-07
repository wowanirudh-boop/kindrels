/**
 * Spending, resetting and repairing talent points (creatures-progression draft §3.9; REVIEW.md
 * C25). Every function returns a new Kindrel and never mutates its input.
 *
 * - `allocate` buys one node; `setTalents` replaces the whole set (the UI's "apply").
 * - `respec` is free and instant outside battle, and refused under a championship stage lock.
 * - `autoAllocate` spends free points along one path, for NPCs and the "auto-allocate" button.
 * - `pruneTalents` makes an owned set legal again after the allowance shrinks or the form
 *   changes, refunding exactly the nodes it drops.
 */
import type { ContentDb } from '../../../contracts/content';
import type { FormDef } from '../../../contracts/form';
import type { ArchetypeId, TalentId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import { TALENT_ALLOWANCE, type TalentAllowance } from '../../../contracts/talent';
import type { LockReason, Result } from '../../../contracts/ui';
import { formOf } from '../kindrel/create';
import type { LibraryContext } from '../library/library';
import {
  allocationProblems,
  describeTalentProblem,
  type OfferedNode,
  offeredNodes,
  spentOn,
  TALENT_TIERS,
  type TalentProblem,
  talentPoints,
} from './rules';

/** Talent changes share the loadout's context: refused in battle and inside endurance stages (§5 v0.10). */
export type TalentContext = LibraryContext;

/** Out of battle, no championship lock. */
export const FREE_TALENT_CONTEXT: TalentContext = Object.freeze({ inBattle: false, stageLocked: false });

const refuse = <T>(code: LockReason['code'], text: string): Result<T, LockReason> => ({
  ok: false,
  error: { code, text },
});

/** The first lock that forbids changing talents now, or null. */
export function talentLock(ctx: TalentContext): LockReason | null {
  if (ctx.stageLocked)
    return { code: 'championshipStage', text: 'Talents are locked until this stage is over.' };
  if (ctx.inBattle) return { code: 'inBattle', text: 'Talents cannot be changed during a battle.' };
  return null;
}

function asReason(problems: readonly TalentProblem[]): LockReason {
  const points = problems.find((p) => p.code === 'points');
  if (points) return { code: 'insufficient', text: describeTalentProblem(points) };
  return { code: 'incompatible', text: problems.map(describeTalentProblem).join('; ') };
}

/** Replaces the owned set after checking it whole. */
export function setTalents(
  k: Kindrel,
  ids: readonly TalentId[],
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
  ctx: TalentContext,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): Result<Kindrel, LockReason> {
  const lock = talentLock(ctx);
  if (lock) return { ok: false, error: lock };
  const problems = allocationProblems(ids, formOf(db, k.formId), k.level, db, allowance);
  if (problems.length > 0) return { ok: false, error: asReason(problems) };
  return { ok: true, value: { ...k, talents: [...ids] } };
}

/** Buys one node. */
export function allocate(
  k: Kindrel,
  id: TalentId,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
  ctx: TalentContext,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): Result<Kindrel, LockReason> {
  if (k.talents.includes(id)) return refuse('incompatible', `${id} is already owned`);
  return setTalents(k, [...k.talents, id], db, ctx, allowance);
}

/** Frees every point: free and instant outside battle, refused under a championship lock. */
export function respec(k: Kindrel, ctx: TalentContext): Result<Kindrel, LockReason> {
  const lock = talentLock(ctx);
  if (lock) return { ok: false, error: lock };
  return { ok: true, value: { ...k, talents: [] } };
}

/** True when adding the node keeps the set legal, points aside. */
function legalIgnoringPoints(
  owned: readonly TalentId[],
  id: TalentId,
  form: FormDef,
  db: Pick<ContentDb, 'archetypes'>,
  allowance: TalentAllowance,
  offered: ReadonlyMap<TalentId, OfferedNode>,
): boolean {
  return (
    allocationProblems([...owned, id], form, Number.MAX_SAFE_INTEGER, db, allowance, offered).length === 0
  );
}

/**
 * The nodes auto-allocation buys, in order, for a form at a level starting from `owned`.
 * Deterministic and legal: the chosen path first, then the form's other paths in their listed
 * order, then the family nodes; inside each, tier by tier in list order. Within the current
 * path it buys the first node that is legal (points aside); when that node costs more than
 * the free points it stops and saves them, so "along path X" reaches X's capstone at level
 * 340. A path is left only when none of its remaining nodes can ever be bought (owned,
 * excluded, over the allowance, or stage-gated).
 */
export function autoAllocation(
  form: FormDef,
  level: number,
  owned: readonly TalentId[],
  primary: ArchetypeId,
  db: Pick<ContentDb, 'archetypes'>,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): TalentId[] {
  const offered = offeredNodes(db, form);
  const out = [...owned];
  let free = talentPoints(level) - spentOn(out, offered);
  const groups: (ArchetypeId | null)[] = [primary, ...form.talentPaths.filter((p) => p !== primary), null];
  for (const group of groups) {
    const nodes = [...offered.values()]
      .filter((o) => o.path === group)
      .map((o) => o.node)
      .sort((a, b) => a.tier - b.tier);
    for (;;) {
      const next = nodes.find(
        (n) => !out.includes(n.id) && legalIgnoringPoints(out, n.id, form, db, allowance, offered),
      );
      if (!next) break;
      if (next.cost > free) return out;
      out.push(next.id);
      free -= next.cost;
    }
  }
  return out;
}

/** Spends the free points along `primary` (see `autoAllocation`); refused when the form lacks the path. */
export function autoAllocate(
  k: Kindrel,
  primary: ArchetypeId,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
  ctx: TalentContext,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): Result<Kindrel, LockReason> {
  const lock = talentLock(ctx);
  if (lock) return { ok: false, error: lock };
  const form = formOf(db, k.formId);
  if (!form.talentPaths.includes(primary))
    return refuse('incompatible', `${form.name} does not offer the path ${primary}`);
  const before = allocationProblems(k.talents, form, k.level, db, allowance);
  if (before.length > 0) return { ok: false, error: asReason(before) };
  return {
    ok: true,
    value: { ...k, talents: autoAllocation(form, k.level, k.talents, primary, db, allowance) },
  };
}

/** An NPC's talents: everything auto-allocation buys along its first path (or the given one). */
export function npcAutoTalents(
  form: FormDef,
  level: number,
  db: Pick<ContentDb, 'archetypes'>,
  primary: ArchetypeId = form.talentPaths[0],
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): TalentId[] {
  return autoAllocation(form, level, [], primary, db, allowance);
}

export interface PruneResult {
  talents: TalentId[];
  /** The nodes dropped, in the order they were owned; their points return to the pool. */
  refunded: TalentId[];
  refundedPoints: number;
}

/**
 * Makes an owned set legal for the form, level and allowance by dropping as few nodes as the
 * simple rules below allow, deterministically, and refunds exactly what it drops:
 * unknown, repeated and stage-gated nodes; surplus capstones (the latest owned first);
 * surplus tier-4 nodes (outside a capstone's path first, the latest owned first); the later
 * member of an exclusive group; nodes whose path no longer unlocks them; and, while points
 * are short, the latest-owned node of the highest tier.
 */
export function pruneTalents(
  owned: readonly TalentId[],
  form: FormDef,
  level: number,
  db: Pick<ContentDb, 'archetypes'>,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): PruneResult {
  const offered = offeredNodes(db, form);
  const keep: TalentId[] = [];
  const dropped = new Set<TalentId>();
  const groups = new Set<string>();
  for (const id of owned) {
    const o = offered.get(id);
    const n = o?.node;
    if (
      !n ||
      keep.includes(id) ||
      (n.minStage !== undefined && form.stage < n.minStage) ||
      (n.exclusiveGroup !== undefined && groups.has(n.exclusiveGroup))
    ) {
      if (n) dropped.add(id);
      continue;
    }
    if (n.exclusiveGroup !== undefined) groups.add(n.exclusiveGroup);
    keep.push(id);
  }
  const tierOf = (id: TalentId) => offered.get(id)?.node.tier ?? 0;
  const drop = (id: TalentId) => {
    keep.splice(keep.indexOf(id), 1);
    dropped.add(id);
  };
  const latest = (pred: (id: TalentId) => boolean) => [...keep].reverse().find(pred);

  while (keep.filter((id) => tierOf(id) === 5).length > allowance.capstones)
    drop(latest((id) => tierOf(id) === 5) as TalentId);
  const capstonePaths = new Set(keep.filter((id) => tierOf(id) === 5).map((id) => offered.get(id)?.path));
  while (keep.filter((id) => tierOf(id) === 4).length > allowance.tier4) {
    const outside = latest((id) => tierOf(id) === 4 && !capstonePaths.has(offered.get(id)?.path));
    drop(outside ?? (latest((id) => tierOf(id) === 4) as TalentId));
  }

  const cascade = () => {
    for (;;) {
      const locked = allocationProblems(keep, form, Number.MAX_SAFE_INTEGER, db, allowance, offered).find(
        (p) => p.code === 'locked',
      );
      if (locked?.code !== 'locked') return;
      drop(locked.id);
    }
  };
  cascade();
  const points = talentPoints(level);
  while (spentOn(keep, offered) > points) {
    const top = Math.max(...keep.map(tierOf));
    drop(latest((id) => tierOf(id) === top) as TalentId);
    cascade();
  }
  const refunded = owned.filter((id, i) => dropped.has(id) && owned.indexOf(id) === i);
  return { talents: keep, refunded, refundedPoints: spentOn(refunded, offered) };
}

/** `pruneTalents` on a Kindrel, e.g. after its trainer's Beastmaster designation moved. */
export function pruneKindrel(
  k: Kindrel,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
  allowance: TalentAllowance = TALENT_ALLOWANCE,
): { kindrel: Kindrel; refunded: TalentId[]; refundedPoints: number } {
  const r = pruneTalents(k.talents, formOf(db, k.formId), k.level, db, allowance);
  return { kindrel: { ...k, talents: r.talents }, refunded: r.refunded, refundedPoints: r.refundedPoints };
}

export interface EvolutionRefund {
  /** Nodes owned before and gone after (the old form's nodes the new form does not offer). */
  refunded: TalentId[];
  /** Exactly the cost of those nodes under the old form. */
  refundedPoints: number;
  /** Free points before and after; `after = before + refundedPoints`. */
  freeBefore: number;
  freeAfter: number;
}

/**
 * The refund of a branching evolution (§3.9): the nodes the new form does not offer return
 * their exact cost. Pass the Kindrel before and after `evolve` (which drops those nodes).
 */
export function evolutionRefund(
  before: Kindrel,
  after: Kindrel,
  db: Pick<ContentDb, 'forms' | 'archetypes'>,
): EvolutionRefund {
  const oldOffered = offeredNodes(db, formOf(db, before.formId));
  const newOffered = offeredNodes(db, formOf(db, after.formId));
  const refunded = before.talents.filter((t) => !after.talents.includes(t));
  const refundedPoints = spentOn(refunded, oldOffered);
  const points = talentPoints(before.level);
  return {
    refunded,
    refundedPoints,
    freeBefore: points - spentOn(before.talents, oldOffered),
    freeAfter: talentPoints(after.level) - spentOn(after.talents, newOffered),
  };
}

/** The unlock threshold of a tier, re-exported for the UI's locked-node hint. */
export function unlockAt(tier: keyof typeof TALENT_TIERS): number {
  return TALENT_TIERS[tier].unlock;
}
