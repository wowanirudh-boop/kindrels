/**
 * A single-elimination bracket for any power-of-two field (trainers-competition draft §3.7;
 * owner answer M5b: the regional championship uses 64 entrants and the later global one 64 or
 * 32, so one bracket serves both). The two semifinal losers play a third-place match, so the
 * top three are decided by knockout (§5 v0.53).
 *
 * The state is plain JSON (it lives in the `championship` save slice) and every function
 * returns a new state.
 */

/** The smallest field: a third-place match needs semifinals. */
export const MIN_BRACKET_SIZE = 4;
/** The largest field this engine accepts. */
export const MAX_BRACKET_SIZE = 256;
/** The third-place match's id. */
export const THIRD_PLACE_MATCH = 'third';

export interface BracketState {
  /** Entrant ids in slot order; slots 2i and 2i + 1 meet in round 0. */
  slots: string[];
  /** Winners per round: `winners[r][i]` won match i of round r, or null while unplayed. */
  winners: (string | null)[][];
  /** Winner of the third-place match, or null. */
  third: string | null;
}

export interface BracketMatch {
  /** `r<round>m<index>`, or `third`. */
  id: string;
  /** Round index from 0 (round of N) to rounds − 1 (the final); the third-place match is `rounds`. */
  round: number;
  index: number;
  a: string;
  b: string;
}

export class BracketError extends Error {
  override name = 'BracketError';
}

export function isPowerOfTwo(n: number): boolean {
  return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}

/** Number of rounds: log2(size). */
export function roundCount(size: number): number {
  if (!isPowerOfTwo(size) || size < MIN_BRACKET_SIZE || size > MAX_BRACKET_SIZE)
    throw new BracketError(
      `bracket size must be a power of two in ${MIN_BRACKET_SIZE}..${MAX_BRACKET_SIZE}, got ${size}`,
    );
  return Math.log2(size);
}

export function createBracket(slots: readonly string[]): BracketState {
  const rounds = roundCount(slots.length);
  if (new Set(slots).size !== slots.length) throw new BracketError('bracket entrants must be distinct');
  return {
    slots: [...slots],
    winners: Array.from({ length: rounds }, (_, r) => Array(slots.length >> (r + 1)).fill(null)),
    third: null,
  };
}

/** The two entrants of match i in round r, or null while either is undecided. */
function pairing(b: BracketState, round: number, index: number): [string, string] | null {
  if (round === 0) {
    const a = b.slots[2 * index];
    const c = b.slots[2 * index + 1];
    return a !== undefined && c !== undefined ? [a, c] : null;
  }
  const prev = b.winners[round - 1];
  const a = prev?.[2 * index];
  const c = prev?.[2 * index + 1];
  return a && c ? [a, c] : null;
}

export function matchId(round: number, index: number): string {
  return `r${round}m${index}`;
}

/** The semifinal losers, once both semifinals are decided. */
export function semifinalLosers(b: BracketState): [string, string] | null {
  const rounds = b.winners.length;
  const sf = rounds - 2;
  const out: string[] = [];
  for (let i = 0; i < 2; i++) {
    const p = pairing(b, sf, i);
    const w = b.winners[sf]?.[i];
    if (!p || !w) return null;
    out.push(p[0] === w ? p[1] : p[0]);
  }
  return out as [string, string];
}

/** Every match that can be played now (both entrants known, no winner yet). */
export function openMatches(b: BracketState): BracketMatch[] {
  const out: BracketMatch[] = [];
  const rounds = b.winners.length;
  for (let r = 0; r < rounds; r++) {
    const row = b.winners[r] ?? [];
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== null) continue;
      const p = pairing(b, r, i);
      if (p) out.push({ id: matchId(r, i), round: r, index: i, a: p[0], b: p[1] });
    }
  }
  if (b.third === null) {
    const l = semifinalLosers(b);
    if (l) out.push({ id: THIRD_PLACE_MATCH, round: rounds, index: 0, a: l[0], b: l[1] });
  }
  return out;
}

/** The open match an entrant is in, if any. */
export function openMatchOf(b: BracketState, entrant: string): BracketMatch | undefined {
  return openMatches(b).find((m) => m.a === entrant || m.b === entrant);
}

/** Records a winner. Throws when the match is not open or the winner is not in it. */
export function recordWinner(b: BracketState, id: string, winner: string): BracketState {
  const m = openMatches(b).find((x) => x.id === id);
  if (!m) throw new BracketError(`match ${id} is not open`);
  if (winner !== m.a && winner !== m.b) throw new BracketError(`${winner} is not in match ${id}`);
  if (id === THIRD_PLACE_MATCH) return { ...b, third: winner };
  const winners = b.winners.map((row, r) =>
    r === m.round ? row.map((w, i) => (i === m.index ? winner : w)) : row,
  );
  return { ...b, winners };
}

export function isComplete(b: BracketState): boolean {
  return b.third !== null && b.winners.at(-1)?.[0] != null;
}

/** First, second and third place once the bracket is complete; otherwise null. */
export function placings(b: BracketState): [string, string, string] | null {
  if (!isComplete(b)) return null;
  const rounds = b.winners.length;
  const final = pairing(b, rounds - 1, 0) as [string, string];
  const first = b.winners[rounds - 1]?.[0] as string;
  return [first, final[0] === first ? final[1] : final[0], b.third as string];
}

/**
 * How far an entrant got, lower is better: 1, 2 and 3 for the placings, 4 for the third-place
 * match's loser, 5 for a quarterfinal loser, 6 for the round before, and so on. Null while the
 * entrant's finish is not yet decided.
 */
export function finishRank(b: BracketState, entrant: string): number | null {
  const p = placings(b);
  if (p) {
    const i = p.indexOf(entrant);
    if (i >= 0) return i + 1;
  }
  const rounds = b.winners.length;
  for (let r = 0; r < rounds; r++) {
    const row = b.winners[r] ?? [];
    for (let i = 0; i < row.length; i++) {
      const w = row[i];
      const pr = pairing(b, r, i);
      if (!w || !pr?.includes(entrant) || w === entrant) continue;
      if (r === rounds - 2) return b.third === null ? null : 4;
      return 4 + (rounds - 2 - r);
    }
  }
  return null;
}

/** Validates a JSON value as a bracket state (for the save slice). */
export function isBracketState(x: unknown): x is BracketState {
  if (typeof x !== 'object' || x === null) return false;
  const b = x as BracketState;
  if (!Array.isArray(b.slots) || !b.slots.every((s) => typeof s === 'string')) return false;
  if (!isPowerOfTwo(b.slots.length) || b.slots.length < MIN_BRACKET_SIZE) return false;
  if (!Array.isArray(b.winners) || b.winners.length !== Math.log2(b.slots.length)) return false;
  for (let r = 0; r < b.winners.length; r++) {
    const row = b.winners[r];
    if (!Array.isArray(row) || row.length !== b.slots.length >> (r + 1)) return false;
    if (!row.every((w) => w === null || typeof w === 'string')) return false;
  }
  return b.third === null || typeof b.third === 'string';
}
