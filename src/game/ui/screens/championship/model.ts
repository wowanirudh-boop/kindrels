/**
 * The Championship screen's view model (ui-ux §3.5, UI-5): pure functions from T19's
 * `ChampionshipState` to what the screen draws: the bracket's round columns with the
 * third-place match, the player's path, the stage tracker with its four checkpoints (GDD v0.51)
 * and the public facts about the next opponent. No DOM here, so it is unit-tested in node.
 */
import {
  type BracketState,
  type ChampionshipState,
  currentBattle,
  type EntrantSpec,
  type EntrantTier,
  matchId,
  PLAYER_ENTRANT,
  roundCount,
  roundLabel,
  semifinalLosers,
  THIRD_PLACE_MATCH,
} from '../../../../engine/competition';

export type MatchStatus = 'done' | 'open' | 'pending';

export interface MatchView {
  /** `r<round>m<index>` or `third`. */
  id: string;
  round: number;
  index: number;
  /** Entrant ids, or null while undecided. */
  a: string | null;
  b: string | null;
  winner: string | null;
  status: MatchStatus;
  hasPlayer: boolean;
}

export interface RoundColumn {
  round: number;
  /** The engine's label: `r64` … `r16`, `qf`, `sf`, `final`. */
  label: string;
  matches: MatchView[];
}

export interface BracketView {
  size: number;
  columns: RoundColumn[];
  third: MatchView;
}

function view(
  id: string,
  round: number,
  index: number,
  pair: [string | null, string | null],
  winner: string | null,
): MatchView {
  const [a, b] = pair;
  const status: MatchStatus = winner ? 'done' : a && b ? 'open' : 'pending';
  return { id, round, index, a, b, winner, status, hasPlayer: a === PLAYER_ENTRANT || b === PLAYER_ENTRANT };
}

function pairOf(b: BracketState, round: number, index: number): [string | null, string | null] {
  if (round === 0) return [b.slots[2 * index] ?? null, b.slots[2 * index + 1] ?? null];
  const prev = b.winners[round - 1] ?? [];
  return [prev[2 * index] ?? null, prev[2 * index + 1] ?? null];
}

/** Every match of the bracket in round columns (6 for 64 entrants), plus the third-place match. */
export function bracketView(b: BracketState): BracketView {
  const size = b.slots.length;
  const rounds = roundCount(size);
  const columns: RoundColumn[] = [];
  for (let r = 0; r < rounds; r++) {
    const row = b.winners[r] ?? [];
    columns.push({
      round: r,
      label: roundLabel(size, r),
      matches: row.map((w, i) => view(matchId(r, i), r, i, pairOf(b, r, i), w ?? null)),
    });
  }
  const losers = semifinalLosers(b);
  const third = view(THIRD_PLACE_MATCH, rounds, 0, losers ?? [null, null], b.third);
  return { size, columns, third };
}

export type PathResult = 'won' | 'lost' | 'open' | 'pending';

export interface PathStep {
  matchId: string;
  /** The engine's round label, `third` for the third-place match. */
  label: string;
  round: number;
  opponent: string | null;
  result: PathResult;
}

/** The player's matches in the current draw, round by round, with results. */
export function myPath(b: BracketState): PathStep[] {
  const slot = b.slots.indexOf(PLAYER_ENTRANT);
  if (slot < 0) return [];
  const size = b.slots.length;
  const rounds = roundCount(size);
  const out: PathStep[] = [];
  for (let r = 0; r < rounds; r++) {
    const index = slot >> (r + 1);
    const pair = pairOf(b, r, index);
    if (r > 0 && b.winners[r - 1]?.[slot >> r] !== PLAYER_ENTRANT) break;
    const opponent = pair[0] === PLAYER_ENTRANT ? pair[1] : pair[0];
    const w = b.winners[r]?.[index] ?? null;
    const result: PathResult = w ? (w === PLAYER_ENTRANT ? 'won' : 'lost') : opponent ? 'open' : 'pending';
    out.push({ matchId: matchId(r, index), label: roundLabel(size, r), round: r, opponent, result });
    if (result !== 'won') break;
  }
  // A semifinal loser plays the third-place match.
  const losers = semifinalLosers(b);
  if (losers?.includes(PLAYER_ENTRANT)) {
    const opponent = losers[0] === PLAYER_ENTRANT ? losers[1] : losers[0];
    const result: PathResult = b.third ? (b.third === PLAYER_ENTRANT ? 'won' : 'lost') : 'open';
    out.push({ matchId: THIRD_PLACE_MATCH, label: 'third', round: rounds, opponent, result });
  }
  return out;
}

export type StepState = 'done' | 'current' | 'upcoming';
export type StepId = 'bracket' | 'council' | 'champion' | 'rival';

export interface TrackerStep {
  id: StepId;
  state: StepState;
  /** Rivals in the final stage (the rival step may hold more than one). */
  count: number;
}

export interface Tracker {
  /** Bracket, High Council, then champion and rival in `finalOrder`'s order. */
  steps: TrackerStep[];
  attempt: number;
  councilDone: number;
  councilTotal: number;
  councilRestarts: number;
  finalDone: number;
  finalTotal: number;
  finalRestarts: number;
  placing: 1 | 2 | 3 | null;
  complete: boolean;
}

/**
 * The stage tracker. Its four steps each end at a checkpoint (GDD v0.51): after the bracket,
 * after the High Council, after the champion battle and after the rival battle. The rival step
 * comes before the champion when every rival battle precedes the champion's; before the final
 * order exists (it is drawn when the bracket is cleared) the champion is shown first.
 */
export function tracker(s: ChampionshipState): Tracker {
  const order = s.finalOrder;
  const champAt = order.findIndex((f) => f.role === 'champion');
  const rivalAts = order.flatMap((f, i) => (f.role === 'rival' ? [i] : []));
  const lastRival = rivalAts.length ? Math.max(...rivalAts) : -1;
  const rivalFirst = order.length > 0 && rivalAts.length > 0 && lastRival < champAt;
  const stageRank = { registration: 0, bracket: 0, council: 1, finalStage: 2, complete: 3 }[s.stage];
  const finalDoneAt = (i: number) =>
    s.stage === 'complete' || (s.stage === 'finalStage' && i >= 0 && s.finalIndex > i);
  const champDone = finalDoneAt(champAt);
  const rivalDone = rivalAts.length > 0 ? finalDoneAt(lastRival) : s.stage === 'complete';
  const ids: StepId[] = rivalFirst
    ? ['bracket', 'council', 'rival', 'champion']
    : ['bracket', 'council', 'champion', 'rival'];
  const done: Record<StepId, boolean> = {
    bracket: stageRank > 0,
    council: stageRank > 1,
    champion: champDone,
    rival: rivalDone,
  };
  let currentSet = false;
  const steps = ids.map((id): TrackerStep => {
    let state: StepState = done[id] ? 'done' : 'upcoming';
    if (state === 'upcoming' && !currentSet && s.stage !== 'complete') {
      state = 'current';
      currentSet = true;
    }
    return { id, state, count: id === 'rival' ? Math.max(1, rivalAts.length) : 1 };
  });
  return {
    steps,
    attempt: Math.max(1, s.attempt),
    councilDone: stageRank > 1 ? s.councilIds.length : s.stage === 'council' ? s.councilIndex : 0,
    councilTotal: s.councilIds.length,
    councilRestarts: s.councilRestarts,
    finalDone: s.stage === 'complete' ? order.length : s.stage === 'finalStage' ? s.finalIndex : 0,
    finalTotal: order.length,
    finalRestarts: s.finalRestarts,
    placing: s.placing,
    complete: s.stage === 'complete',
  };
}

/** Wins of an entrant in the current draw. */
export function winsInDraw(b: BracketState, id: string): number {
  let n = 0;
  for (const row of b.winners) for (const w of row) if (w === id) n++;
  if (b.third === id) n++;
  return n;
}

/** What the scouting card may show: public facts only, never the team. */
export interface Scouting {
  trainerId: string;
  stage: 'bracket' | 'council' | 'finalStage';
  /** The engine's battle label: `r64` … `final`, `third`, `council-2`, `champion`, `rival`. */
  label: string;
  /** Bracket entrants only. */
  title: string | null;
  tier: EntrantTier | null;
  rival: boolean;
  /** Wins in the current draw, for bracket entrants. */
  wins: number | null;
  /** 1-based position in the High Council. */
  councilPos: number | null;
  councilTotal: number;
  role: 'entrant' | 'rival' | 'councillor' | 'champion';
}

export function entrantOf(s: ChampionshipState, id: string): EntrantSpec | undefined {
  return s.entrants.find((e) => e.id === id);
}

/** The next opponent's public facts, or null when no battle is ahead. */
export function scouting(s: ChampionshipState): Scouting | null {
  let battle: ReturnType<typeof currentBattle>;
  try {
    battle = currentBattle(s);
  } catch {
    return null;
  }
  if (!battle) return null;
  const spec = entrantOf(s, battle.trainerId);
  const rival = battle.role === 'rival' || spec?.source === 'rival';
  const role: Scouting['role'] =
    battle.stage === 'council'
      ? 'councillor'
      : battle.role === 'champion'
        ? 'champion'
        : rival
          ? 'rival'
          : 'entrant';
  return {
    trainerId: battle.trainerId,
    stage: battle.stage,
    label: battle.label,
    title: spec?.title ?? null,
    tier: battle.stage === 'bracket' ? (spec?.tier ?? null) : null,
    rival,
    wins: battle.stage === 'bracket' && s.bracket ? winsInDraw(s.bracket, battle.trainerId) : null,
    councilPos: battle.stage === 'council' ? battle.index + 1 : null,
    councilTotal: s.councilIds.length,
    role,
  };
}

/** Resolves display names: the player, bracket entrants, then the caller's lookup, then the id. */
export function nameResolver(
  s: ChampionshipState,
  you: string,
  lookup?: (id: string) => string | undefined,
): (id: string) => string {
  const byId = new Map(s.entrants.map((e) => [e.id as string, e.name]));
  return (id) => (id === PLAYER_ENTRANT ? you : (byId.get(id) ?? lookup?.(id) ?? id));
}

/** The round a match id belongs to in the column list, or the third-place match. */
export function roundOfMatch(id: string): number | 'third' | null {
  if (id === THIRD_PLACE_MATCH) return 'third';
  const m = /^r(\d+)m\d+$/.exec(id);
  return m ? Number(m[1]) : null;
}

/** The round the player is in now (their open match's round), else the last round with results. */
export function focusRound(b: BracketState): number {
  const path = myPath(b);
  const open = path.find((p) => p.result === 'open' || p.result === 'pending');
  if (open) return Math.min(open.round, b.winners.length - 1);
  let last = 0;
  b.winners.forEach((row, r) => {
    if (row.some((w) => w !== null)) last = r;
  });
  return last;
}
