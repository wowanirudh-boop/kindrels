/** Helpers the tiers share: per-slot assembly, matchups for replacements, the reference agents' rules. */
import type {
  BattleAction,
  OwnKindrelView,
  ReplacementRequest,
  SideView,
  SlotIndex,
  SlotRef,
  TurnRequest,
} from '../../../contracts/battle';
import type { Rng } from '../../../contracts/rng';
import { replacementOptions } from '../../battle/core';
import { expectedDamage } from '../../battle/view';
import { planReplacementBonus } from '../plan';
import { type Ctx, foeOf, withOwnActive } from '../search';

/** One action per requested slot; a slot asked twice (a boss) gets no second switch or combo. */
export function perSlot(
  req: TurnRequest,
  choose: (slot: SlotIndex, again: boolean, taken: Taken) => BattleAction,
): BattleAction[] {
  const seen = new Set<SlotIndex>();
  const taken: Taken = { switched: new Set<number>(), combo: false, item: false };
  return req.slots.map((slot) => {
    const again = seen.has(slot);
    seen.add(slot);
    const a = choose(slot, again, taken);
    if (a.kind === 'switch') taken.switched.add(a.rosterIndex);
    if (a.kind === 'combo') taken.combo = true;
    if (a.kind === 'item') taken.item = true;
    return a;
  });
}

/** What earlier slots of the same command already took. */
export interface Taken {
  switched: Set<number>;
  combo: boolean;
  item: boolean;
}

/** Removes options the slot may not take (second action of a boss, a used switch target, a second combo or item). */
export function allowed(a: BattleAction, again: boolean, taken: Taken): boolean {
  if (a.kind === 'switch') return !again && !taken.switched.has(a.rosterIndex);
  if (a.kind === 'combo') return !again && !taken.combo;
  if (a.kind === 'item') return !again && !taken.item;
  if (again) return a.kind === 'move' || a.kind === 'rest' || a.kind === 'strain';
  return true;
}

function foeActiveRefs(view: SideView): SlotRef[] {
  const out: SlotRef[] = [];
  view.foe.active.forEach((f, s) => {
    if (f && f.hpPct > 0) out.push({ side: foeOf(view.side), slot: s as SlotIndex });
  });
  return out;
}

/**
 * How well `b` would do in `slot` against the current foes, from the view: its best
 * expected damage per cent on a foe minus the foes' best believed damage per cent on it.
 */
export function matchup(ctx: Ctx, slot: SlotIndex, b: OwnKindrelView, view: SideView = ctx.view): number {
  const v = withOwnActive(view, slot, b);
  const me = { side: ctx.me, slot };
  let offence = 0;
  let defence = 0;
  for (const t of foeActiveRefs(v)) {
    const foe = v.foe.active[t.slot];
    if (!foe) continue;
    const foeMax = ctx.beliefs.priors.stats?.(foe.formId, foe.level, foe.types).hp ?? 1;
    const foeHp = Math.max(1, (foe.hpPct * foeMax) / 100);
    for (const { moveId, cost } of b.moveCosts) {
      if (cost > b.kindrel.stamina) continue;
      const d = expectedDamage(v, me, moveId, t, ctx.data, ctx.beliefs.priors);
      offence = Math.max(offence, (Math.min(d, foeHp) * 100) / foeHp);
    }
    for (const moveId of ctx.beliefs.foeMoves(foe)) {
      const d = expectedDamage(v, t, moveId, me, ctx.data, ctx.beliefs.priors);
      defence = Math.max(defence, (d * 100) / Math.max(1, b.kindrel.hp));
    }
  }
  return offence - defence + b.hpPct * 0.2;
}

/** Replacements by matchup (best first, distinct). */
export function replaceByMatchup(ctx: Ctx, req: ReplacementRequest): number[] {
  const pool = replacementOptions(ctx.view);
  const out: number[] = [];
  for (const slot of req.slots) {
    let best = -1;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const r of pool) {
      if (out.includes(r)) continue;
      const b = ctx.view.own.bench.find((x) => x.rosterIndex === r) as OwnKindrelView;
      const s =
        matchup(ctx, slot, b) + planReplacementBonus(ctx.plan, ctx.view, b, candidates(ctx, pool, out));
      if (s > bestScore) {
        bestScore = s;
        best = r;
      }
    }
    if (best >= 0) out.push(best);
  }
  return out;
}

/** The bench members still to choose from (for the plan's replacement term). */
export function candidates(ctx: Ctx, pool: readonly number[], taken: readonly number[]): OwnKindrelView[] {
  return ctx.view.own.bench.filter((x) => pool.includes(x.rosterIndex) && !taken.includes(x.rosterIndex));
}

/** First able bench members (the MVP rule). */
export function replaceInOrder(view: SideView, req: ReplacementRequest): number[] {
  return replacementOptions(view).slice(0, req.slots.length);
}

/** Distinct random replacements. */
export function replaceRandom(view: SideView, req: ReplacementRequest, rng: Rng): number[] {
  const pool = [...replacementOptions(view)];
  const out: number[] = [];
  for (let i = 0; i < req.slots.length && pool.length > 0; i++)
    out.push(pool.splice(rng.int(0, pool.length - 1), 1)[0] as number);
  return out;
}

/** A weighted pick with integer weights (at least one positive). */
export function weightedPick<T>(items: readonly T[], weights: readonly number[], rng: Rng): T {
  const ints = weights.map((w) => Math.max(0, Math.round(w * 1000)));
  const total = ints.reduce((a, b) => a + b, 0);
  if (total <= 0) return items[0] as T;
  let r = rng.int(0, total - 1);
  for (let i = 0; i < items.length; i++) {
    r -= ints[i] as number;
    if (r < 0) return items[i] as T;
  }
  return items[items.length - 1] as T;
}
