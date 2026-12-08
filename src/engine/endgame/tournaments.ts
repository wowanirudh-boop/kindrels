/**
 * Endgame tournaments (§23 v0.45 "dedicated battle facilities and tournaments"; track
 * ENDGAME): a bracket venue on the World Arena's bracket engine (T19's `createBracket`,
 * `drawBracket`, `simulateMatch`). One entry is a **cup**:
 *
 *   enter (entry locked; entrants drawn) → the player's bracket matches, round by round →
 *   a loss in an early round eliminates; semi-final losers play for third → finish
 *
 * Rules (track ENDGAME minor decisions):
 * - the NPC entrants are generated per cup (the cup number varies the draw); NPC-only matches
 *   are settled by the rating model as soon as both sides are known;
 * - the player fights as battle copies at the venue's level (the caller's job);
 * - first-time rewards by finish (1st, 2nd, 3rd), each granted once; no money (M6);
 * - leaving mid-cup forfeits it (the finish is the round reached).
 *
 * Plain JSON in, new JSON out.
 */
import type { TournamentDef } from '../../contracts/endgame';
import {
  type BracketMatch,
  type BracketState,
  createBracket,
  drawBracket,
  type EntrantSpec,
  isBracketState,
  matchSeed,
  openMatches,
  openMatchOf,
  PLAYER_ENTRANT,
  placings,
  recordWinner,
  roundLabel,
  simulateMatch,
} from '../competition';
import { combine32, createRng, fnv1a32 } from '../rng';

export class TournamentError extends Error {
  override name = 'TournamentError';
}

export interface TournamentCup {
  /** Which cup this is, from 1. */
  number: number;
  /** The locked entry, Kindrel uids. */
  entry: string[];
  entrants: EntrantSpec[];
  bracket: BracketState;
}

export interface TournamentRecord {
  cups: number;
  /** Cups won. */
  titles: number;
  /** Best finish (1 = champion), or null before any cup ended. */
  bestFinish: number | null;
  /** Finishes already rewarded. */
  claimed: number[];
  cup: TournamentCup | null;
}

export function initTournamentRecord(): TournamentRecord {
  return { cups: 0, titles: 0, bestFinish: null, claimed: [], cup: null };
}

/** The seed a cup's entrants are generated with. */
export function cupSeed(saveSeed: number, def: TournamentDef, cup: number): number {
  return combine32(combine32(saveSeed >>> 0, fnv1a32(`tournament:${def.id}`)), cup >>> 0);
}

const region = (def: TournamentDef, cup: number) => `tournament:${def.id}:${cup}`;

/** Settles every open match without the player by the rating model. */
function settleNpcMatches(
  cup: Pick<TournamentCup, 'number' | 'entrants'>,
  b: BracketState,
  def: TournamentDef,
  saveSeed: number,
) {
  const byId = new Map(cup.entrants.map((e) => [e.id as string, e]));
  let out = b;
  for (;;) {
    const m = openMatches(out).find((x) => x.a !== PLAYER_ENTRANT && x.b !== PLAYER_ENTRANT);
    if (!m) return out;
    const a = byId.get(m.a) as EntrantSpec;
    const c = byId.get(m.b) as EntrantSpec;
    const w = simulateMatch(a, c, matchSeed(saveSeed, region(def, cup.number), 1, m.id)) === 'a' ? m.a : m.b;
    out = recordWinner(out, m.id, w);
  }
}

/** Starts a cup: `entrants` are the NPCs (one less than the bracket size). */
export function startCup(
  r: TournamentRecord,
  def: TournamentDef,
  entry: readonly string[],
  entrants: readonly EntrantSpec[],
  saveSeed: number,
): TournamentRecord {
  if (r.cup) throw new TournamentError('a cup is already under way');
  if (entry.length !== def.entrySize)
    throw new TournamentError(`${def.name} takes ${def.entrySize} Kindrels`);
  if (new Set(entry).size !== entry.length) throw new TournamentError('a Kindrel is entered twice');
  if (entrants.length !== def.size - 1)
    throw new TournamentError(`${def.name} needs ${def.size - 1} entrants`);
  const number = r.cups + 1;
  const rng = createRng(combine32(cupSeed(saveSeed, def, number), fnv1a32('draw')));
  const cup = { number, entrants: structuredClone([...entrants]) };
  const bracket = settleNpcMatches(
    cup,
    createBracket(drawBracket(entrants, PLAYER_ENTRANT, rng)),
    def,
    saveSeed,
  );
  return { ...r, cups: number, cup: { ...cup, entry: [...entry], bracket } };
}

/** The player's next match, its round label (`r16`, `qf`, `sf`, `final`, `third`) and foe. */
export function cupMatch(
  r: TournamentRecord,
): { match: BracketMatch; label: string; foe: EntrantSpec } | null {
  const cup = r.cup;
  if (!cup) return null;
  const m = openMatchOf(cup.bracket, PLAYER_ENTRANT);
  if (!m) return null;
  const foeId = m.a === PLAYER_ENTRANT ? m.b : m.a;
  const foe = cup.entrants.find((e) => e.id === foeId);
  if (!foe) throw new TournamentError(`no entrant ${foeId}`);
  return { match: m, label: roundLabel(cup.bracket.slots.length, m.round), foe };
}

export interface CupReport {
  record: TournamentRecord;
  effect: 'advanced' | 'finished';
  /** The player's finish when the cup ended (1 = champion). */
  finish?: number;
  /** Rewards granted by this finish (first time only). */
  rewards: TournamentDef['rewards'][number][];
}

function finishCup(r: TournamentRecord, def: TournamentDef, finish: number): CupReport {
  const rewards = def.rewards.filter((x) => finish <= x.finish && !r.claimed.includes(x.finish));
  return {
    record: {
      ...r,
      cup: null,
      titles: r.titles + (finish === 1 ? 1 : 0),
      bestFinish: r.bestFinish === null ? finish : Math.min(r.bestFinish, finish),
      claimed: [...r.claimed, ...rewards.map((x) => x.finish)].sort((a, b) => a - b),
    },
    effect: 'finished',
    finish,
    rewards,
  };
}

/**
 * The player's finish once it has no match left: 1–4 from the final and the third-place match,
 * else by the round lost (out in the round of 16 → 9th, quarter-final → 5th).
 */
export function cupFinish(b: BracketState): number {
  const p = placings(b);
  const i = p ? p.indexOf(PLAYER_ENTRANT) : -1;
  if (i >= 0) return i + 1;
  const size = b.slots.length;
  for (let r = 0; r < b.winners.length; r++) {
    const row = b.winners[r] ?? [];
    for (let m = 0; m < row.length; m++) {
      const w = row[m];
      const pair = [b.slots[2 * m], b.slots[2 * m + 1]];
      const inMatch = r === 0 ? pair.includes(PLAYER_ENTRANT) : playedIn(b, r, m);
      if (w && w !== PLAYER_ENTRANT && inMatch) {
        if (r === b.winners.length - 1) return 2;
        if (r === b.winners.length - 2) return b.third === PLAYER_ENTRANT ? 3 : 4;
        return (size >> (r + 1)) + 1;
      }
    }
  }
  throw new TournamentError('the player has no finish yet');
}

/** True when the player played match `m` of round `r` (it won one of the two feeding matches). */
function playedIn(b: BracketState, r: number, m: number): boolean {
  const prev = b.winners[r - 1] ?? [];
  return prev[2 * m] === PLAYER_ENTRANT || prev[2 * m + 1] === PLAYER_ENTRANT;
}

/** Reports the player's current match; NPC matches that become ready are settled. */
export function reportCupMatch(
  r: TournamentRecord,
  def: TournamentDef,
  won: boolean,
  saveSeed: number,
): CupReport {
  const cur = cupMatch(r);
  const cup = r.cup;
  if (!cur || !cup) throw new TournamentError('no match to report');
  const foe = cur.foe.id as string;
  let bracket = recordWinner(cup.bracket, cur.match.id, won ? PLAYER_ENTRANT : foe);
  bracket = settleNpcMatches(cup, bracket, def, saveSeed);
  const next = { ...r, cup: { ...cup, bracket } };
  if (openMatchOf(bracket, PLAYER_ENTRANT)) return { record: next, effect: 'advanced', rewards: [] };
  return finishCup(next, def, cupFinish(bracket));
}

/** Leaving mid-cup forfeits the current match. */
export function forfeitCup(r: TournamentRecord, def: TournamentDef, saveSeed: number): CupReport {
  let out: CupReport = { record: r, effect: 'advanced', rewards: [] };
  while (out.record.cup && cupMatch(out.record)) out = reportCupMatch(out.record, def, false, saveSeed);
  return out;
}

const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;

export function isTournamentRecord(x: unknown): x is TournamentRecord {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const r = x as TournamentRecord;
  const cupOk =
    r.cup === null ||
    (typeof r.cup === 'object' &&
      isCount(r.cup.number) &&
      Array.isArray(r.cup.entry) &&
      Array.isArray(r.cup.entrants) &&
      isBracketState(r.cup.bracket));
  return (
    isCount(r.cups) &&
    isCount(r.titles) &&
    (r.bestFinish === null || isCount(r.bestFinish)) &&
    Array.isArray(r.claimed) &&
    r.claimed.every(isCount) &&
    cupOk
  );
}
