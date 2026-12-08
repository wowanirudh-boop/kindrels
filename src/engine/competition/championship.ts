/**
 * The championship machine (trainers-competition draft §3.7, track TC5), with the owner's
 * answers of 2026-12-07 (M1d) and the checkpoint rules of §5 v0.51:
 *
 *   registration → bracket → council → finalStage → complete
 *
 * - **Bracket.** A power-of-two field (64 regionally). Finishing in the top three clears it:
 *   win or lose the final, or lose a semifinal and win the third-place match. Any other loss
 *   resets the bracket: the same entrants, a new draw (`attempt` + 1).
 * - **High Council.** An endurance stage of consecutive battles with the loadout locked. A loss
 *   restarts the High Council only.
 * - **Final stage.** The champion and one or more rivals (`finalStage.ts`), also an endurance
 *   stage: consecutive battles, the loadout locked. Every battle in it is its own checkpoint
 *   (§5 v0.51: "after the champion battle; after the rival battle"), so a loss restarts the
 *   battle that was lost, never the champion or a rival already beaten (`finalCheckpoint`).
 * - **Leaving (track CHAMP).** Leaving an endurance stage between two of its battles forfeits it
 *   as a loss would, back to the last checkpoint (`forfeitStage`): the stage's battles are
 *   consecutive (§5 v0.10), so a break to heal or retrain is not part of the stage.
 * - **Healing (M1d).** After any trainer battle ends the player may heal with items from the
 *   bag, inside endurance stages too. Free recovery (without items) and reconfiguration come
 *   only before a stage's first battle; inside an endurance stage roster, moves, talents and
 *   class stay locked (T10's `classSwitchAllowed`).
 *
 * The state is plain JSON for the `championship` save slice, and every function returns a new
 * state, so a save taken between any two calls restores exactly. Every random choice comes
 * from `hash(saveSeed, region, attempt, matchId)`, so a save seed fixes the whole run.
 */
import type { LevelBand } from '../../contracts/bands';
import type { BattleKind } from '../../contracts/battle';
import type { OnBattleSettled, TrainerBattleOutcome } from '../../contracts/competition';
import type { RegionId, TrainerId } from '../../contracts/ids';
import type { ChampionshipProgress, TrainerRole } from '../../contracts/trainer';
import { createRng } from '../rng';
import { classSwitchAllowed } from '../trainers/classes';
import {
  type BracketMatch,
  type BracketState,
  createBracket,
  isBracketState,
  openMatches,
  openMatchOf,
  placings,
  recordWinner,
  roundCount,
  THIRD_PLACE_MATCH,
} from './bracket';
import { ENTRANT_ROLE, type EntrantSpec, isEntrantSpec, matchSeed, simulateMatch } from './entrant';
import {
  buildFinalOrder,
  COUNCIL_BAND_POS,
  type FinalBattle,
  REGIONAL_CHAMPION_BAND_POS,
  staffRating,
} from './finalStage';
import { drawBracket } from './seeding';

/** The player's id inside the bracket. */
export const PLAYER_ENTRANT = 'player';

export type ChampionshipPhase = 'registration' | 'bracket' | 'council' | 'finalStage' | 'complete';

export interface ChampionshipState {
  regionId: RegionId | 'world';
  k: number;
  band: LevelBand;
  saveSeed: number;
  stage: ChampionshipPhase;
  /** The bracket draw attempt, from 1; a bracket reset adds one. */
  attempt: number;
  entrants: EntrantSpec[];
  bracket: BracketState | null;
  /** The player's bracket finish once the bracket stage is cleared. */
  placing: 1 | 2 | 3 | null;
  councilIds: TrainerId[];
  councilIndex: number;
  /** Times the High Council stage was started over after a loss. */
  councilRestarts: number;
  championId: TrainerId;
  finalOrder: FinalBattle[];
  finalIndex: number;
  finalRestarts: number;
  /**
   * The final-stage battle the current run of consecutive battles started at (v0.51: each
   * final-stage battle is a checkpoint; a loss or a forfeit moves this to the lost battle).
   * Missing in saves written before track CHAMP: read as 0.
   */
  finalCheckpoint?: number;
  /** The roster locked for the current endurance stage, as Kindrel uids, or null. */
  lockedRoster: string[] | null;
  /** True between `beginBattle` and `reportBattle`. */
  inBattle: boolean;
}

export interface ChampionshipSetup {
  regionId: RegionId | 'world';
  k: number;
  band: LevelBand;
  saveSeed: number;
  /** The NPC entrants: one less than a power of two (63 regionally). */
  entrants: readonly EntrantSpec[];
  /** The High Council in battle order, from region data. */
  councilIds: readonly TrainerId[];
  championId: TrainerId;
}

export class ChampionshipError extends Error {
  override name = 'ChampionshipError';
}

export interface ChampionshipHooks {
  /** The economy's hook: one call per settled battle (owner answer M6). */
  onBattleSettled?: OnBattleSettled;
  /** Once, when the final stage is won: the region and the roster that won it. */
  onChampionshipComplete?: (regionId: RegionId | 'world', rosterUids: readonly string[]) => void;
}

/** The battle the player faces next. */
export interface ChampionshipBattle {
  stage: 'bracket' | 'council' | 'finalStage';
  /** Bracket match id, or the battle's index inside the endurance stage. */
  matchId: string;
  index: number;
  trainerId: TrainerId;
  role: TrainerRole;
  kind: BattleKind;
  /** e.g. `r64`, `qf`, `sf`, `final`, `third`, `council-2`, `champion`, `rival`. */
  label: string;
  prizeKey: string;
}

/** What the player may do between battles at this point. */
export interface RecoveryRules {
  /** Heal with items from the bag (M1d: after every trainer battle, always). */
  itemHealing: boolean;
  /** Full recovery without items. */
  freeRecovery: boolean;
  /** Change roster, equipped moves, talents and class. */
  reconfigure: boolean;
  /** Leave the venue (not the region) to train. */
  leaveVenue: boolean;
}

export function createChampionship(setup: ChampionshipSetup): ChampionshipState {
  roundCount(setup.entrants.length + 1);
  if (setup.councilIds.length === 0)
    throw new ChampionshipError('the High Council needs at least one member');
  if (setup.councilIds.length > COUNCIL_BAND_POS.length)
    throw new ChampionshipError(`at most ${COUNCIL_BAND_POS.length} High Council members are supported`);
  const ids = setup.entrants.map((e) => e.id as string);
  if (new Set(ids).size !== ids.length || ids.includes(PLAYER_ENTRANT))
    throw new ChampionshipError('entrant ids must be distinct and differ from the player');
  return {
    regionId: setup.regionId,
    k: setup.k,
    band: { lo: setup.band.lo, hi: setup.band.hi },
    saveSeed: setup.saveSeed >>> 0,
    stage: 'registration',
    attempt: 0,
    entrants: structuredClone([...setup.entrants]),
    bracket: null,
    placing: null,
    councilIds: [...setup.councilIds],
    councilIndex: 0,
    councilRestarts: 0,
    championId: setup.championId,
    finalOrder: [],
    finalIndex: 0,
    finalRestarts: 0,
    finalCheckpoint: 0,
    lockedRoster: null,
    inBattle: false,
  };
}

/** The final-stage battle the current run of consecutive battles started at. */
export function finalCheckpointOf(s: { finalCheckpoint?: number }): number {
  return s.finalCheckpoint ?? 0;
}

function entrantMap(s: ChampionshipState): Map<string, EntrantSpec> {
  return new Map(s.entrants.map((e) => [e.id as string, e]));
}

/** Plays every open match without the player by the rating model. */
function simulateNpcMatches(s: ChampionshipState, b: BracketState): BracketState {
  const byId = entrantMap(s);
  let out = b;
  for (;;) {
    const m = openMatches(out).find((x) => x.a !== PLAYER_ENTRANT && x.b !== PLAYER_ENTRANT);
    if (!m) return out;
    const a = byId.get(m.a) as EntrantSpec;
    const c = byId.get(m.b) as EntrantSpec;
    const w = simulateMatch(a, c, matchSeed(s.saveSeed, s.regionId, s.attempt, m.id)) === 'a' ? m.a : m.b;
    out = recordWinner(out, m.id, w);
  }
}

/** A fresh draw for the next attempt; NPC-only matches are played at once. */
function newDraw(s: ChampionshipState): ChampionshipState {
  const attempt = s.attempt + 1;
  const rng = createRng(matchSeed(s.saveSeed, s.regionId, attempt, 'draw'));
  const next = { ...s, attempt, stage: 'bracket' as const, placing: null };
  const bracket = simulateNpcMatches(next, createBracket(drawBracket(s.entrants, PLAYER_ENTRANT, rng)));
  return { ...next, bracket };
}

/** Registration: the first draw. */
export function register(s: ChampionshipState): ChampionshipState {
  if (s.stage !== 'registration') throw new ChampionshipError(`cannot register in stage ${s.stage}`);
  return newDraw(s);
}

/** A round's label from the number of entrants left in it: r64 … r16, qf, sf, final. */
export function roundLabel(size: number, round: number): string {
  if (round === roundCount(size)) return 'third';
  const left = size >> round;
  if (left === 2) return 'final';
  if (left === 4) return 'sf';
  if (left === 8) return 'qf';
  return `r${left}`;
}

function prizeBase(s: ChampionshipState): string {
  return `championship:${s.regionId}`;
}

function bracketBattle(s: ChampionshipState, m: BracketMatch): ChampionshipBattle {
  const foeId = m.a === PLAYER_ENTRANT ? m.b : m.a;
  const foe = entrantMap(s).get(foeId) as EntrantSpec;
  const label = roundLabel(s.bracket?.slots.length ?? 0, m.round);
  const rival = foe.source === 'rival';
  return {
    stage: 'bracket',
    matchId: m.id,
    index: m.round,
    trainerId: foe.id,
    role: rival ? 'rival' : ENTRANT_ROLE[foe.tier],
    kind: rival ? 'rival' : 'championship',
    label,
    prizeKey: `${prizeBase(s)}:bracket:${label}`,
  };
}

/** The player's next battle, or null outside the battle stages. */
export function currentBattle(s: ChampionshipState): ChampionshipBattle | null {
  switch (s.stage) {
    case 'bracket': {
      const m = s.bracket ? openMatchOf(s.bracket, PLAYER_ENTRANT) : undefined;
      if (!m) throw new ChampionshipError('the player has no open bracket match');
      return bracketBattle(s, m);
    }
    case 'council': {
      const id = s.councilIds[s.councilIndex] as TrainerId;
      return {
        stage: 'council',
        matchId: `council-${s.councilIndex}`,
        index: s.councilIndex,
        trainerId: id,
        role: 'councillor',
        kind: 'championship',
        label: `council-${s.councilIndex + 1}`,
        prizeKey: `${prizeBase(s)}:council:${s.councilIndex + 1}`,
      };
    }
    case 'finalStage': {
      const f = s.finalOrder[s.finalIndex] as FinalBattle;
      return {
        stage: 'finalStage',
        matchId: `final-${s.finalIndex}`,
        index: s.finalIndex,
        trainerId: f.trainerId,
        role: f.role,
        kind: f.role === 'rival' ? 'rival' : 'championship',
        label: f.role,
        prizeKey: `${prizeBase(s)}:final:${f.trainerId}`,
      };
    }
    default:
      return null;
  }
}

function isEndurance(stage: ChampionshipPhase): stage is 'council' | 'finalStage' {
  return stage === 'council' || stage === 'finalStage';
}

/** Battles already won in the current stage (0 at a stage's start or restart). */
export function battlesInStage(s: ChampionshipState): number {
  if (s.stage === 'council') return s.councilIndex;
  if (s.stage === 'finalStage') return Math.max(0, s.finalIndex - finalCheckpointOf(s));
  return 0;
}

/** The recovery and reconfiguration rules at this point (M1d; v0.10 for the locks). */
export function recoveryRules(s: ChampionshipState): RecoveryRules {
  if (s.inBattle) return { itemHealing: false, freeRecovery: false, reconfigure: false, leaveVenue: false };
  const atStart = !isEndurance(s.stage) || battlesInStage(s) === 0;
  const reconfigure =
    s.stage === 'registration' || s.stage === 'complete'
      ? true
      : classSwitchAllowed({ kind: 'championship', stage: s.stage, battlesInStage: battlesInStage(s) });
  return { itemHealing: true, freeRecovery: atStart, reconfigure, leaveVenue: atStart };
}

/** The `championship` save slice's cross-area view (contract `ChampionshipProgress`). */
export function progressOf(s: ChampionshipState): ChampionshipProgress {
  return {
    regionId: s.regionId,
    stage: s.stage,
    attempt: s.attempt,
    councilIndex: s.councilIndex,
    locked: s.lockedRoster !== null,
  };
}

/**
 * Starts the next battle with the player's roster (Kindrel uids in party order). Inside an
 * endurance stage the first battle locks the roster and later battles must bring the same one.
 */
export function beginBattle(s: ChampionshipState, rosterUids: readonly string[]): ChampionshipState {
  if (s.inBattle) throw new ChampionshipError('a battle is already in progress');
  if (!currentBattle(s)) throw new ChampionshipError(`no battle to start in stage ${s.stage}`);
  if (rosterUids.length === 0) throw new ChampionshipError('the roster is empty');
  let locked = s.lockedRoster;
  if (isEndurance(s.stage)) {
    if (battlesInStage(s) === 0 || locked === null) locked = [...rosterUids];
    else if (locked.length !== rosterUids.length || locked.some((u, i) => u !== rosterUids[i]))
      throw new ChampionshipError('the roster is locked inside an endurance stage');
  }
  return { ...s, inBattle: true, lockedRoster: locked };
}

export interface ReportResult {
  state: ChampionshipState;
  outcome: TrainerBattleOutcome;
  /** What the result did: `advanced`, `stageCleared`, `bracketReset`, `stageRestarted`, `complete`. */
  effect: 'advanced' | 'stageCleared' | 'bracketReset' | 'stageRestarted' | 'complete';
}

function placingOf(b: BracketState): 1 | 2 | 3 | null {
  const p = placings(b);
  const i = p ? p.indexOf(PLAYER_ENTRANT) : -1;
  return i >= 0 ? ((i + 1) as 1 | 2 | 3) : null;
}

function enterCouncil(s: ChampionshipState, bracket: BracketState): ChampionshipState {
  const final = simulateNpcMatches(s, bracket);
  const championRating = staffRating('champion', REGIONAL_CHAMPION_BAND_POS, s.band, s.k);
  const finalOrder = buildFinalOrder({
    regionId: s.regionId,
    saveSeed: s.saveSeed,
    attempt: s.attempt,
    bracket: final,
    entrants: s.entrants,
    championId: s.championId,
    championRating,
  });
  return {
    ...s,
    bracket: final,
    placing: placingOf(final),
    stage: 'council',
    councilIndex: 0,
    finalOrder,
    finalIndex: 0,
    finalCheckpoint: 0,
    lockedRoster: null,
  };
}

function settledBracket(s: ChampionshipState, m: BracketMatch, won: boolean): Omit<ReportResult, 'outcome'> {
  const b = s.bracket as BracketState;
  const after = recordWinner(b, m.id, won ? PLAYER_ENTRANT : m.a === PLAYER_ENTRANT ? m.b : m.a);
  const rounds = roundCount(b.slots.length);
  const isFinal = m.round === rounds - 1;
  const isSemi = m.round === rounds - 2;
  const isThird = m.id === THIRD_PLACE_MATCH;
  // Top three: final won or lost, or the third-place match won.
  if (isFinal || (isThird && won)) return { state: enterCouncil(s, after), effect: 'stageCleared' };
  if (won || isSemi) return { state: { ...s, bracket: simulateNpcMatches(s, after) }, effect: 'advanced' };
  return { state: newDraw(s), effect: 'bracketReset' };
}

/**
 * Reports the result of the battle started with `beginBattle` (a draw counts as a loss) and
 * settles it through `hooks.onBattleSettled`.
 */
export function reportBattle(
  s: ChampionshipState,
  won: boolean,
  hooks: ChampionshipHooks = {},
): ReportResult {
  if (!s.inBattle) throw new ChampionshipError('no battle in progress');
  const battle = currentBattle(s) as ChampionshipBattle;
  const outcome: TrainerBattleOutcome = {
    trainerId: battle.trainerId,
    role: battle.role,
    won,
    prizeKey: battle.prizeKey,
    regionId: s.regionId,
    kind: battle.kind,
  };
  const base = { ...s, inBattle: false };
  let r: Omit<ReportResult, 'outcome'>;
  if (s.stage === 'bracket') {
    const m = openMatchOf(s.bracket as BracketState, PLAYER_ENTRANT) as BracketMatch;
    r = settledBracket(base, m, won);
  } else if (s.stage === 'council') {
    if (!won)
      r = {
        state: { ...base, councilIndex: 0, councilRestarts: s.councilRestarts + 1, lockedRoster: null },
        effect: 'stageRestarted',
      };
    else if (s.councilIndex + 1 >= s.councilIds.length)
      r = {
        state: { ...base, stage: 'finalStage', finalIndex: 0, finalCheckpoint: 0, lockedRoster: null },
        effect: 'stageCleared',
      };
    else r = { state: { ...base, councilIndex: s.councilIndex + 1 }, effect: 'advanced' };
  } else {
    if (!won)
      r = {
        state: {
          ...base,
          finalCheckpoint: s.finalIndex,
          finalRestarts: s.finalRestarts + 1,
          lockedRoster: null,
        },
        effect: 'stageRestarted',
      };
    else if (s.finalIndex + 1 >= s.finalOrder.length)
      r = { state: { ...base, stage: 'complete', finalIndex: s.finalIndex + 1 }, effect: 'complete' };
    else r = { state: { ...base, finalIndex: s.finalIndex + 1 }, effect: 'advanced' };
  }
  hooks.onBattleSettled?.(outcome);
  if (r.effect === 'complete') hooks.onChampionshipComplete?.(s.regionId, [...(s.lockedRoster ?? [])]);
  return { ...r, outcome };
}

/**
 * Adds the persistent rivals to a championship created without them (a save from before track
 * CHAMP), where that is safe: only before the player's first match of the current draw (just
 * registered, or right after a bracket reset), when the bracket can be drawn again without
 * taking anything from the player. Each rival takes the place of the lowest-rated generated
 * entrant of its own tier (else of any tier), so the field keeps 63 NPCs and its tier counts as
 * far as possible; the bracket is then drawn again for the same attempt. Null when it is not
 * safe (the player has played in this draw, or a later stage) or not needed.
 */
export function addRivalEntrants(
  s: ChampionshipState,
  rivals: readonly EntrantSpec[],
): ChampionshipState | null {
  if (rivals.length === 0 || s.inBattle) return null;
  if (s.entrants.some((e) => e.source === 'rival')) return null;
  if (s.stage !== 'bracket' || !s.bracket) return null;
  const m = openMatchOf(s.bracket, PLAYER_ENTRANT);
  if (m?.round !== 0) return null;
  const entrants = [...s.entrants];
  const taken = new Set<number>();
  for (const r of rivals) {
    if (entrants.some((e) => e.id === r.id)) return null;
    const pick = (sameTier: boolean) =>
      entrants
        .map((e, i) => ({ e, i }))
        .filter(({ e, i }) => e.source === 'generated' && !taken.has(i) && (!sameTier || e.tier === r.tier))
        .sort((a, b) => a.e.rating - b.e.rating || (a.e.id < b.e.id ? -1 : 1))[0];
    const slot = pick(true) ?? pick(false);
    if (!slot) return null;
    taken.add(slot.i);
    entrants[slot.i] = structuredClone(r);
  }
  return newDraw({ ...s, entrants, attempt: s.attempt - 1 });
}

/** True between two battles of an endurance stage's run (leaving here forfeits the run). */
export function midEnduranceStage(s: ChampionshipState): boolean {
  return isEndurance(s.stage) && battlesInStage(s) > 0;
}

/**
 * The player leaves an endurance stage between two of its battles (track CHAMP; §5 v0.10 and
 * v0.56): the run is forfeited as a loss would forfeit it. The High Council starts over from
 * its first seat; the final stage goes back to its last checkpoint, the next battle (v0.51).
 * The lock is released, so the restart brings free recovery and reconfiguration. Unchanged
 * outside a run (at a stage start, in the bracket, or once complete).
 */
export function forfeitStage(s: ChampionshipState): ChampionshipState {
  if (!midEnduranceStage(s)) return s.inBattle ? { ...s, inBattle: false } : s;
  if (s.stage === 'council')
    return {
      ...s,
      inBattle: false,
      councilIndex: 0,
      councilRestarts: s.councilRestarts + 1,
      lockedRoster: null,
    };
  return {
    ...s,
    inBattle: false,
    finalCheckpoint: s.finalIndex,
    finalRestarts: s.finalRestarts + 1,
    lockedRoster: null,
  };
}

const PHASES: readonly ChampionshipPhase[] = ['registration', 'bracket', 'council', 'finalStage', 'complete'];

function isStrArray(x: unknown): x is string[] {
  return Array.isArray(x) && x.every((v) => typeof v === 'string');
}

/** Validates a JSON value as a championship state (for the save slice). */
export function isChampionshipState(x: unknown): x is ChampionshipState {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const s = x as ChampionshipState;
  const int = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;
  return (
    typeof s.regionId === 'string' &&
    int(s.k) &&
    typeof s.band === 'object' &&
    s.band !== null &&
    int(s.band.lo) &&
    int(s.band.hi) &&
    int(s.saveSeed) &&
    PHASES.includes(s.stage) &&
    int(s.attempt) &&
    Array.isArray(s.entrants) &&
    s.entrants.every(isEntrantSpec) &&
    (s.bracket === null || isBracketState(s.bracket)) &&
    (s.placing === null || s.placing === 1 || s.placing === 2 || s.placing === 3) &&
    isStrArray(s.councilIds) &&
    int(s.councilIndex) &&
    int(s.councilRestarts) &&
    typeof s.championId === 'string' &&
    Array.isArray(s.finalOrder) &&
    s.finalOrder.every(
      (f) => typeof f?.trainerId === 'string' && (f.role === 'champion' || f.role === 'rival'),
    ) &&
    int(s.finalIndex) &&
    int(s.finalRestarts) &&
    (s.finalCheckpoint === undefined || (int(s.finalCheckpoint) && s.finalCheckpoint <= s.finalIndex)) &&
    (s.lockedRoster === null || isStrArray(s.lockedRoster)) &&
    typeof s.inBattle === 'boolean'
  );
}
