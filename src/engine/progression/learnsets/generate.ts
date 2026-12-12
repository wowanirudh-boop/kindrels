/**
 * The learnset generator (creatures-progression draft §3.7, "Authoring"). A family file lists
 * an ordered `movePlan` per form; `layPlan` lays a full plan onto the shared schedule
 * `LEARN_LEVELS`. `generatePlan` completes a partial plan (or builds one from nothing) from
 * the catalog so that every slot's tier window, band coverage and the tier IV-by-180 rule
 * hold. Authors then copy the result into the family file and may hand-edit it; the
 * invariant test checks whatever ends up there.
 *
 * Pure and deterministic: the same form, catalog and options always give the same plan.
 */
import type { FormDef, LearnEntry } from '../../../contracts/form';
import { type MoveId, TYPE_IDS, type TypeId } from '../../../contracts/ids';
import type { MoveCategory, MoveDef } from '../../../contracts/move';
import type { TypeChart } from '../../../contracts/typechart';
import { LEARN_LEVELS } from '../bands/learnLevels';
import { canUse } from '../library/library';
import { HIGH_TIER, HIGH_TIER_BY_LEVEL, tierWindow } from './tiers';

/** Lays a full plan onto the schedule: plan[i] is learned at schedule[i]. */
export function layPlan(plan: readonly MoveId[], schedule: readonly number[] = LEARN_LEVELS): LearnEntry[] {
  if (plan.length !== schedule.length)
    throw new RangeError(`a plan needs ${schedule.length} moves, got ${plan.length}`);
  return plan.map((moveId, i) => ({ level: schedule[i] as number, moveId }));
}

/** Where a candidate move comes from. */
export type PlanPool = 'own' | 'normal' | 'coverage';

/** Target share of each pool in a generated plan (own types, Normal, coverage types). */
export const PLAN_POOL_SHARE: Readonly<Record<PlanPool, number>> = Object.freeze({
  own: 0.55,
  normal: 0.2,
  coverage: 0.25,
});

/** Target share of each kind of move: the form's stronger attacking side, the other side, status. */
export const PLAN_KIND_SHARE = Object.freeze({ preferred: 0.5, other: 0.2, status: 0.3 });

/** Coverage types a generated plan draws from when none are given (one more for Normal forms). */
export const DEFAULT_COVERAGE_TYPES = 2;

/** Scoring weights: pool balance first, then preferring the slot's own tier, then kind balance. */
export const PLAN_WEIGHTS = Object.freeze({ pool: 4, tier: 3, kind: 2 });

export interface GeneratePlanOptions {
  /** Coverage types; by default the `DEFAULT_COVERAGE_TYPES` types that add the most 2× targets. */
  coverage?: readonly TypeId[];
  /** The type chart, for choosing coverage types. */
  chart?: TypeChart;
  /** Moves that must appear, in this order (the form's authored, possibly partial, plan). */
  pinned?: readonly MoveId[];
  schedule?: readonly number[];
}

export interface GeneratedPlan {
  plan: MoveId[];
  learnset: LearnEntry[];
  coverage: TypeId[];
}

/** Attacking types that hit the most types super-effectively that `own` does not, best first. */
export function chooseCoverageTypes(
  own: readonly TypeId[],
  chart: TypeChart | undefined,
  n: number,
): TypeId[] {
  const hitsHard = (t: TypeId) => new Set(TYPE_IDS.filter((d) => chart?.[t]?.[d] === 2));
  const covered = new Set<TypeId>();
  for (const t of own) for (const d of hitsHard(t)) covered.add(d);
  const out: TypeId[] = [];
  const candidates = TYPE_IDS.filter((t) => !own.includes(t) && t !== 'normal');
  while (out.length < n) {
    let best: TypeId | null = null;
    let bestGain = -1;
    for (const t of candidates) {
      if (out.includes(t)) continue;
      const gain = [...hitsHard(t)].filter((d) => !covered.has(d)).length;
      if (gain > bestGain) {
        best = t;
        bestGain = gain;
      }
    }
    if (best === null) break;
    out.push(best);
    for (const d of hitsHard(best)) covered.add(d);
  }
  return out;
}

type Kind = keyof typeof PLAN_KIND_SHARE;

interface Candidate {
  move: MoveDef;
  pool: PlanPool;
  kind: Kind;
}

/**
 * Whether the remaining slots can still be filled: pinned moves are placed as soon as they
 * fit (as the generator does), other slots take the lowest-tier move that fits. Windows only
 * move upward, so taking the lowest tier first is optimal.
 */
function feasible(levels: readonly number[], pinned: readonly MoveDef[], free: readonly number[]): boolean {
  const tiers = [...free].sort((a, b) => a - b);
  let p = 0;
  for (const level of levels) {
    const w = tierWindow(level);
    const next = pinned[p];
    if (next && next.learnTier >= w.lo && next.learnTier <= w.hi) {
      p++;
      continue;
    }
    if (next && next.learnTier < w.lo) return false;
    const i = tiers.findIndex((t) => t >= w.lo && t <= w.hi);
    if (i < 0) return false;
    tiers.splice(i, 1);
  }
  return p === pinned.length;
}

/**
 * Builds a full plan for a form. Throws a RangeError naming the slot when the catalog (with
 * the given pools and the form's anatomy) cannot fill the schedule, or a pinned move cannot
 * be placed in its order.
 */
export function generatePlan(
  form: Pick<FormDef, 'id' | 'types' | 'anatomy' | 'base'> & Partial<Pick<FormDef, 'familyId'>>,
  catalog: Iterable<MoveDef>,
  opts: GeneratePlanOptions = {},
): GeneratedPlan {
  const schedule = opts.schedule ?? LEARN_LEVELS;
  const own = [...form.types] as TypeId[];
  const coverage = [
    ...(opts.coverage ??
      chooseCoverageTypes(own, opts.chart, DEFAULT_COVERAGE_TYPES + (own.includes('normal') ? 1 : 0))),
  ];
  const preferred: MoveCategory = form.base.atk >= form.base.spa ? 'physical' : 'special';
  const poolOf = (t: TypeId): PlanPool | null =>
    own.includes(t) ? 'own' : t === 'normal' ? 'normal' : coverage.includes(t) ? 'coverage' : null;
  const kindOf = (m: MoveDef): Kind =>
    m.category === 'status' ? 'status' : m.category === preferred ? 'preferred' : 'other';

  const all = [...catalog].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const byId = new Map(all.map((m) => [m.id as string, m]));
  const pinned: MoveDef[] = (opts.pinned ?? []).map((id) => {
    const m = byId.get(id);
    if (!m) throw new RangeError(`${form.id}: pinned move "${id}" is not in the catalog`);
    if (!canUse(form, m))
      throw new RangeError(`${form.id}: pinned move "${id}" needs ${m.requires.join(', ')}`);
    return m;
  });
  if (new Set(pinned.map((m) => m.id)).size !== pinned.length)
    throw new RangeError(`${form.id}: the pinned plan repeats a move`);
  const pinnedIds = new Set(pinned.map((m) => m.id as string));
  const pool: Candidate[] = [];
  for (const m of all) {
    const p = poolOf(m.type);
    if (p && canUse(form, m) && !pinnedIds.has(m.id)) pool.push({ move: m, pool: p, kind: kindOf(m) });
  }

  const plan: MoveId[] = [];
  const poolCount: Record<PlanPool, number> = { own: 0, normal: 0, coverage: 0 };
  const kindCount: Record<Kind, number> = { preferred: 0, other: 0, status: 0 };
  const used = new Set<string>();
  let p = 0;
  let highTierEarly = false;

  for (let i = 0; i < schedule.length; i++) {
    const level = schedule[i] as number;
    const w = tierWindow(level);
    const rest = schedule.slice(i + 1);
    const freeTiers = (except: string | null) =>
      pool.filter((c) => !used.has(c.move.id) && c.move.id !== except).map((c) => c.move.learnTier as number);
    const next = pinned[p];
    if (next && next.learnTier < w.lo)
      throw new RangeError(
        `${form.id}: pinned move "${next.id}" (tier ${next.learnTier}) cannot be placed by level ${level}`,
      );
    let chosen: Candidate | null = null;
    if (next && next.learnTier <= w.hi) {
      chosen = { move: next, pool: poolOf(next.type) ?? 'coverage', kind: kindOf(next) };
      p++;
    } else {
      // A tier IV+ move is needed by level 180 if none has come yet and this is the last chance.
      const lastHighChance =
        !highTierEarly &&
        level <= HIGH_TIER_BY_LEVEL &&
        !rest.some((l) => l <= HIGH_TIER_BY_LEVEL && tierWindow(l).hi >= HIGH_TIER);
      const n = i + 1;
      const score = (c: Candidate) =>
        PLAN_WEIGHTS.pool * (PLAN_POOL_SHARE[c.pool] * n - poolCount[c.pool]) +
        PLAN_WEIGHTS.tier * (c.move.learnTier === w.hi ? 1 : 0) +
        PLAN_WEIGHTS.kind * (PLAN_KIND_SHARE[c.kind] * n - kindCount[c.kind]);
      const options = pool
        .filter((c) => !used.has(c.move.id) && c.move.learnTier >= w.lo && c.move.learnTier <= w.hi)
        .filter((c) => !lastHighChance || c.move.learnTier >= HIGH_TIER)
        .map((c, order) => ({ c, s: score(c), order }))
        .sort((a, b) => b.s - a.s || a.order - b.order);
      for (const { c } of options)
        if (feasible(rest, pinned.slice(p), freeTiers(c.move.id))) {
          chosen = c;
          break;
        }
      if (!chosen)
        throw new RangeError(
          `${form.id}: no move of tier ${w.lo}–${w.hi} fits slot ${i + 1} (level ${level}) from types ${[...new Set([...own, 'normal', ...coverage])].join(', ')}`,
        );
    }
    used.add(chosen.move.id);
    plan.push(chosen.move.id);
    poolCount[chosen.pool]++;
    kindCount[chosen.kind]++;
    if (level <= HIGH_TIER_BY_LEVEL && chosen.move.learnTier >= HIGH_TIER) highTierEarly = true;
  }
  return { plan, learnset: layPlan(plan, schedule), coverage };
}
