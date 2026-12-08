/**
 * The draw (trainers-competition draft §3.8, "Seeding"). NPC entrants are seeded by rating,
 * shuffled within their tier so a redraw gives fresh paths; the player takes a random seed. A
 * draw is rejected unless S entrants sit in separate quarters and the player's opponents ramp
 * up: the first opponent is a low tier, no S entrant before round `S_FROM_ROUND`, and the
 * expected final opponent a high one.
 */
import type { Rng } from '../../contracts/rng';
import { roundCount } from './bracket';
import { type EntrantSpec, type EntrantTier, tierIndex } from './entrant';

/** The player's first opponent must be one of these tiers. */
export const FIRST_OPPONENT_TIERS: readonly EntrantTier[] = Object.freeze(['D', 'C']);
/**
 * S entrants may not meet the player before this round (integrator ruling P6, provisional, track
 * T25c): no S entrant in the player's block of 2^(round − 1) slots. Applied when the bracket has
 * more rounds than that and more such blocks than S entrants, so smaller brackets keep their S
 * entrants.
 */
export const S_FROM_ROUND = 4;
/** The strongest entrant in the player's opposite half must be at least this tier. */
export const MIN_FINAL_OPPONENT_TIER: EntrantTier = 'A';
/** Draws tried before giving up. */
export const MAX_DRAW_TRIES = 500;

export class DrawError extends Error {
  override name = 'DrawError';
}

/**
 * Seed numbers (1 = top) in slot order, so seeds 1 and 2 can meet only in the final and seeds
 * 1–4 sit in separate quarters: [1, 2] → [1, 4, 2, 3] → [1, 8, 4, 5, 2, 7, 3, 6] …
 */
export function standardSeedOrder(size: number): number[] {
  roundCount(size);
  let order = [1, 2];
  while (order.length < size) {
    const n = order.length * 2;
    order = order.flatMap((s) => [s, n + 1 - s]);
  }
  return order;
}

function byRating(a: EntrantSpec, b: EntrantSpec): number {
  return b.rating - a.rating || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** NPC seeding: tiers from S down, rating order inside a tier, then shuffled inside the tier. */
export function seedOrder(npcs: readonly EntrantSpec[], rng: Rng): EntrantSpec[] {
  const sorted = [...npcs].sort((a, b) => tierIndex(b.tier) - tierIndex(a.tier) || byRating(a, b));
  const out: EntrantSpec[] = [];
  let i = 0;
  while (i < sorted.length) {
    const tier = sorted[i]?.tier;
    const group: EntrantSpec[] = [];
    while (i < sorted.length && sorted[i]?.tier === tier) group.push(sorted[i++] as EntrantSpec);
    for (let j = group.length - 1; j > 0; j--) {
      const r = rng.int(0, j);
      [group[j], group[r]] = [group[r] as EntrantSpec, group[j] as EntrantSpec];
    }
    out.push(...group);
  }
  return out;
}

export interface DrawCheck {
  ok: boolean;
  reason?: string;
}

/** Checks a draw against the rules above. `slots` holds entrant ids, `player` the player's id. */
export function checkDraw(
  slots: readonly string[],
  player: string,
  byId: ReadonlyMap<string, EntrantSpec>,
): DrawCheck {
  const size = slots.length;
  const quarter = size / 4;
  const sQuarters = new Set<number>();
  let sCount = 0;
  slots.forEach((id, i) => {
    if (byId.get(id)?.tier === 'S') {
      sCount++;
      sQuarters.add(Math.floor(i / quarter));
    }
  });
  if (sCount <= 4 && sQuarters.size !== sCount)
    return { ok: false, reason: 'two S entrants share a quarter' };
  const p = slots.indexOf(player);
  if (p < 0) return { ok: false, reason: 'the player is not in the draw' };
  const first = byId.get(slots[p ^ 1] as string);
  if (!first || !FIRST_OPPONENT_TIERS.includes(first.tier))
    return { ok: false, reason: `first opponent is tier ${first?.tier ?? '?'}` };
  const block = 2 ** (S_FROM_ROUND - 1);
  // Only where an S-free block can exist: with S entrants in separate quarters, a 32-slot
  // bracket's blocks of 8 are its quarters, so every block holds one.
  if (roundCount(size) > S_FROM_ROUND - 1 && size > block && size / block > sCount) {
    const start = p - (p % block);
    if (slots.slice(start, start + block).some((id) => id !== player && byId.get(id)?.tier === 'S'))
      return { ok: false, reason: `an S entrant could meet the player before round ${S_FROM_ROUND}` };
  }
  const half = size / 2;
  const other = p < half ? slots.slice(half) : slots.slice(0, half);
  let best: EntrantSpec | undefined;
  for (const id of other) {
    const e = byId.get(id);
    if (e && (!best || byRating(e, best) < 0)) best = e;
  }
  if (!best || tierIndex(best.tier) < tierIndex(MIN_FINAL_OPPONENT_TIER))
    return { ok: false, reason: 'the expected final opponent is too weak' };
  return { ok: true };
}

/**
 * Draws a bracket of `npcs.length + 1` slots (a power of two). Deterministic for `rng`;
 * throws `DrawError` when no draw passes in `MAX_DRAW_TRIES`.
 */
export function drawBracket(npcs: readonly EntrantSpec[], player: string, rng: Rng): string[] {
  const size = npcs.length + 1;
  const order = standardSeedOrder(size);
  const byId = new Map(npcs.map((e) => [e.id as string, e]));
  for (let t = 0; t < MAX_DRAW_TRIES; t++) {
    const seeded = seedOrder(npcs, rng);
    const playerSeed = rng.int(1, size);
    const bySeed: string[] = [];
    let n = 0;
    for (let s = 1; s <= size; s++) bySeed[s] = s === playerSeed ? player : (seeded[n++]?.id as string);
    const slots = order.map((s) => bySeed[s] as string);
    if (checkDraw(slots, player, byId).ok) return slots;
  }
  throw new DrawError(`no valid draw in ${MAX_DRAW_TRIES} tries`);
}
