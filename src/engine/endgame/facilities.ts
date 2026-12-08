/**
 * Post-game battle facilities (design document §23 v0.45; track T27): venues with their own
 * formats and rules, separate from championship replays. A facility runs streaks:
 *
 *   enter (entry checked and locked) → battles in sets → a loss or leaving ends the run
 *
 * Rules (T27 minor decisions, planning/DECISIONS.md):
 * - **Entry.** `entrySize` Kindrels, locked for the run; legendaries and repeated families are
 *   refused where the facility says so.
 * - **Levels.** Fixed (every Kindrel on both sides fights at one level) or capped (the player's
 *   Kindrels above the cap fight at the cap); `facilityLevel` says which level a Kindrel uses.
 * - **Opponents.** Generated per battle from the run's seed: a team of `opponentSize` distinct
 *   families, a role and an AI tier that rise every set. The same save, run and battle always
 *   meet the same opponent.
 * - **Recovery.** After every battle: item healing (M1d), plus a full heal where the facility
 *   gives one. At a set's end the player may also change moves and talents, save and leave;
 *   leaving there keeps the streak for the next visit (`suspended`). Leaving mid-set ends the run.
 * - **No money.** Every battle settles with kind `facility`, which the economy never pays or
 *   charges (M6, T28). Rewards are items, each granted once, the first time a run reaches it.
 *
 * The state is plain JSON (the `endgame` save slice) and every function returns a new state.
 */

import type { BattleRestriction, KindrelBattleReport } from '../../contracts/battle';
import type { TrainerBattleOutcome } from '../../contracts/competition';
import type { FacilityDef, FacilityPartner, FacilityReward } from '../../contracts/endgame';
import { type FamilyId, type TrainerId, type TypeId, trainerId } from '../../contracts/ids';
import type { MajorStatusId } from '../../contracts/statuses';
import type { AiTier, TrainerDef, TrainerRole } from '../../contracts/trainer';
import type { RecoveryRules } from '../competition/championship';
import type { RosterFamily } from '../competition/rosterGen';
import { TEAM_PLANS } from '../competition/rosterGen';
import { combine32, createRng, fnv1a32 } from '../rng';

export class FacilityError extends Error {
  override name = 'FacilityError';
}

/** A Kindrel offered for a facility entry. */
export interface FacilityEntrant {
  uid: string;
  familyId: FamilyId;
  legendary: boolean;
  level: number;
  /** The Kindrel's types, for an entry rule (`sharedType`). */
  types?: readonly TypeId[];
}

/** An endurance facility's carried state of one entrant (track ENDGAME). */
export interface CarriedKindrel {
  /** HP as a share of the maximum, per mille (levels may differ between battles). */
  hpPm: number;
  status: MajorStatusId | null;
  /** Stamina as a share of the maximum, per mille. */
  staminaPm: number;
}

export interface FacilityRun {
  /** Which run this is, from 1. */
  number: number;
  /** The locked entry, Kindrel uids in order. */
  entry: string[];
  /** Wins in this run. */
  streak: number;
  inBattle: boolean;
  /** Left at a set's end; the next visit resumes the streak. */
  suspended: boolean;
  /**
   * Endurance facilities: each entrant's state after the last battle of this set, by uid.
   * Absent at a set's start (everyone restored).
   */
  carry?: Record<string, CarriedKindrel>;
}

export interface FacilityRecord {
  runs: number;
  bestStreak: number;
  totalWins: number;
  /** Reward streaks already granted. */
  claimed: number[];
  run: FacilityRun | null;
}

export function initFacilityRecord(): FacilityRecord {
  return { runs: 0, bestStreak: 0, totalWins: 0, claimed: [], run: null };
}

export interface EntryIssue {
  code: 'size' | 'legendary' | 'duplicateFamily' | 'duplicateKindrel' | 'entryRule';
  message: string;
}

/** Checks an entry against the facility's rules; empty when it may enter. */
export function checkEntry(def: FacilityDef, entry: readonly FacilityEntrant[]): EntryIssue[] {
  const issues: EntryIssue[] = [];
  if (entry.length !== def.entrySize)
    issues.push({
      code: 'size',
      message: `${def.name} takes ${def.entrySize} Kindrels, got ${entry.length}`,
    });
  if (new Set(entry.map((e) => e.uid)).size !== entry.length)
    issues.push({ code: 'duplicateKindrel', message: 'a Kindrel is entered twice' });
  if (def.bansLegendaries)
    for (const e of entry)
      if (e.legendary) issues.push({ code: 'legendary', message: `${e.uid} is a legendary` });
  if (def.uniqueFamilies && new Set(entry.map((e) => e.familyId)).size !== entry.length)
    issues.push({ code: 'duplicateFamily', message: 'a family is entered twice' });
  if (def.entryRule?.kind === 'sharedType' && entry.length > 0) {
    const shared = (entry[0]?.types ?? []).filter((t) => entry.every((e) => e.types?.includes(t)));
    if (shared.length === 0)
      issues.push({ code: 'entryRule', message: `${def.name} takes Kindrels that share a type` });
  }
  return issues;
}

/** The restriction a set plays under (restricted facilities), or null. The last one repeats. */
export function facilityRestriction(def: FacilityDef, setIndex: number): BattleRestriction | null {
  if (def.style?.kind !== 'restricted' || def.style.bySet.length === 0) return null;
  return at(def.style.bySet, setIndex);
}

/** A co-op facility's partner for a run (in turn by run number), or null. */
export function facilityPartner(def: FacilityDef, runNumber: number): FacilityPartner | null {
  if (def.style?.kind !== 'coop' || def.style.partners.length === 0) return null;
  return def.style.partners[(runNumber - 1) % def.style.partners.length] ?? null;
}

/** The opponents' level bonus of a boss, survive or guard facility (0 elsewhere). */
export function foeLevelBonus(def: FacilityDef): number {
  const st = def.style;
  return st?.kind === 'boss' || st?.kind === 'survive' || st?.kind === 'guard' ? st.foeLevelBonus : 0;
}

/** The level a Kindrel fights at in this facility. */
export function facilityLevel(def: FacilityDef, ownLevel: number): number {
  return def.levelRule.kind === 'fixed' ? def.levelRule.level : Math.min(ownLevel, def.levelRule.level);
}

/** Starts a run, or resumes a suspended one with the same entry. */
export function enterFacility(
  r: FacilityRecord,
  def: FacilityDef,
  entry: readonly FacilityEntrant[],
): FacilityRecord {
  const issues = checkEntry(def, entry);
  if (issues.length > 0) throw new FacilityError(issues.map((i) => i.message).join('; '));
  const uids = entry.map((e) => e.uid);
  if (r.run) {
    if (!r.run.suspended) throw new FacilityError('a run is already under way');
    if (r.run.entry.length !== uids.length || r.run.entry.some((u, i) => u !== uids[i]))
      throw new FacilityError('a suspended run resumes with the same entry');
    return { ...r, run: { ...r.run, suspended: false } };
  }
  const number = r.runs + 1;
  return { ...r, runs: number, run: { number, entry: uids, streak: 0, inBattle: false, suspended: false } };
}

const at = <T>(list: readonly T[], i: number): T => {
  const v = list[Math.min(i, list.length - 1)];
  if (v === undefined) throw new FacilityError('empty facility table');
  return v;
};

/** The set a battle number (from 0) falls in. */
export function setIndexOf(def: FacilityDef, battle: number): number {
  return Math.floor(battle / def.setLength);
}

/** The next opponent, built by T10's `buildNpcTeam` from `trainer` at `level`. */
export interface FacilityOpponent {
  /** Battle number in the run, from 0. */
  battle: number;
  setIndex: number;
  /** True for a set's last battle. */
  setEnd: boolean;
  trainer: TrainerDef;
  aiTier: AiTier;
  level: number;
  seed: number;
  kind: 'facility';
  /** Co-op facilities: the second opposing trainer (one per foe slot). */
  second?: TrainerDef;
  /** Co-op facilities: the player's partner trainer. */
  ally?: TrainerDef;
  /** Restricted facilities: the set's restriction. */
  restriction?: BattleRestriction;
}

export function facilitySeed(saveSeed: number, facilityId: string, run: number, battle: number): number {
  return combine32(
    combine32(saveSeed >>> 0, fnv1a32(`facility:${facilityId}`)),
    combine32(run >>> 0, battle >>> 0),
  );
}

/**
 * The opponent of the run's next battle. `pool` is the families the facility may field
 * (legendaries left out); it must hold at least `opponentSize` families.
 */
export function nextOpponent(
  r: FacilityRecord,
  def: FacilityDef,
  saveSeed: number,
  pool: readonly RosterFamily[],
): FacilityOpponent {
  const run = r.run;
  if (!run || run.suspended) throw new FacilityError('no run under way');
  if (pool.length < def.opponentSize)
    throw new FacilityError(`the family pool holds ${pool.length}, a team needs ${def.opponentSize}`);
  const battle = run.streak;
  const setIndex = setIndexOf(def, battle);
  const seed = facilitySeed(saveSeed, def.id, run.number, battle);
  const rng = createRng(seed);
  const left = [...pool];
  const draw = (n: number) => {
    const members: { familyId: FamilyId }[] = [];
    for (let i = 0; i < n && left.length > 0; i++) {
      const f = left.splice(rng.int(0, left.length - 1), 1)[0] as RosterFamily;
      members.push({ familyId: f.familyId });
    }
    return members;
  };
  const members = draw(def.opponentSize);
  const plan = rng.pick(Object.keys(TEAM_PLANS) as (keyof typeof TEAM_PLANS)[]);
  const role: TrainerRole = at(def.roleBySet, setIndex);
  const level = facilityLevel(def, def.levelRule.level) + foeLevelBonus(def);
  const id: TrainerId = trainerId(`${def.id}-r${run.number}-b${battle}`);
  const trainer = (tid: TrainerId, name: string, title: string, m: { familyId: FamilyId }[]): TrainerDef => ({
    id: tid,
    name,
    title,
    role,
    regionId: 'global',
    relLevel: [1000, 1000],
    storyPos: 1000,
    aiProfile: TEAM_PLANS[plan],
    team: { members: m },
    format: def.format,
    intro: [],
    defeat: [],
  });
  const out: FacilityOpponent = {
    battle,
    setIndex,
    setEnd: (battle + 1) % def.setLength === 0,
    trainer: trainer(id, `Challenger ${battle + 1}`, `${def.name}, set ${setIndex + 1}`, members),
    aiTier: at(def.aiTierBySet, setIndex),
    level,
    seed,
    kind: 'facility',
  };
  const partner = facilityPartner(def, run.number);
  if (partner) {
    // Drawn after the main team, so the main opponent is the same as in any other facility.
    out.second = trainer(
      trainerId(`${id}-second`),
      `Challenger ${battle + 1}B`,
      `${def.name}, set ${setIndex + 1}`,
      draw(def.opponentSize),
    );
    out.ally = {
      ...trainer(
        trainerId(`${def.id}-r${run.number}-partner`),
        partner.name,
        partner.title,
        draw(def.entrySize),
      ),
      role: 'rival',
    };
  }
  const restriction = facilityRestriction(def, setIndex);
  if (restriction) out.restriction = restriction;
  return out;
}

export function beginFacilityBattle(r: FacilityRecord): FacilityRecord {
  const run = r.run;
  if (!run || run.suspended) throw new FacilityError('no run under way');
  if (run.inBattle) throw new FacilityError('a battle is already in progress');
  return { ...r, run: { ...run, inBattle: true } };
}

export interface FacilityReport {
  record: FacilityRecord;
  outcome: TrainerBattleOutcome;
  effect: 'advanced' | 'setCleared' | 'runEnded';
  /** Rewards earned by this battle (first time a run reaches them). */
  rewards: FacilityReward[];
}

export interface FacilityHooks {
  /** The settle hub: facility outcomes carry kind `facility`, which never moves money. */
  onBattleSettled?: (o: TrainerBattleOutcome) => void;
}

/** Reports the battle started with `beginFacilityBattle` (a draw counts as a loss). */
export function reportFacilityBattle(
  r: FacilityRecord,
  def: FacilityDef,
  opponent: FacilityOpponent,
  won: boolean,
  hooks: FacilityHooks = {},
): FacilityReport {
  const run = r.run;
  if (!run?.inBattle) throw new FacilityError('no battle in progress');
  if (opponent.battle !== run.streak) throw new FacilityError('the report is for another battle');
  const outcome: TrainerBattleOutcome = {
    trainerId: opponent.trainer.id,
    role: opponent.trainer.role,
    won,
    prizeKey: `facility:${def.id}:${run.number}:${opponent.battle}`,
    regionId: 'world',
    kind: 'facility',
  };
  let out: FacilityReport;
  if (!won) {
    out = {
      record: { ...r, bestStreak: Math.max(r.bestStreak, run.streak), run: null },
      outcome,
      effect: 'runEnded',
      rewards: [],
    };
  } else {
    const streak = run.streak + 1;
    const rewards = def.rewards.filter((x) => x.streak <= streak && !r.claimed.includes(x.streak));
    out = {
      record: {
        ...r,
        totalWins: r.totalWins + 1,
        bestStreak: Math.max(r.bestStreak, streak),
        claimed: [...r.claimed, ...rewards.map((x) => x.streak)].sort((a, b) => a - b),
        run: dropCarryAtSetEnd({ ...run, streak, inBattle: false }, def),
      },
      outcome,
      effect: streak % def.setLength === 0 ? 'setCleared' : 'advanced',
      rewards,
    };
  }
  hooks.onBattleSettled?.(outcome);
  return out;
}

function dropCarryAtSetEnd(run: FacilityRun, def: FacilityDef): FacilityRun {
  if (run.streak % def.setLength !== 0 || run.carry === undefined) return run;
  const { carry: _dropped, ...rest } = run;
  return rest;
}

/**
 * Records an endurance battle's end state for the run's entrants (track ENDGAME): HP, status
 * and stamina as shares of their maxima. Other styles, and a battle that ends a set, carry
 * nothing. Call it with the record from `reportFacilityBattle`.
 */
export function carryAfterBattle(
  r: FacilityRecord,
  def: FacilityDef,
  reports: readonly KindrelBattleReport[],
  maxOf: (uid: string) => { hp: number; stamina: number } | null,
): FacilityRecord {
  const run = r.run;
  if (def.style?.kind !== 'endurance' || !run || run.streak % def.setLength === 0) return r;
  const carry: Record<string, CarriedKindrel> = { ...(run.carry ?? {}) };
  for (const rep of reports) {
    if (rep.side !== 0 || !run.entry.includes(rep.uid)) continue;
    const max = maxOf(rep.uid);
    if (!max) continue;
    const pm = (v: number, m: number) =>
      m > 0 ? Math.max(0, Math.min(1000, Math.round((v / m) * 1000))) : 0;
    carry[rep.uid] = {
      hpPm: rep.fainted ? 0 : Math.max(1, pm(rep.finalHp, max.hp)),
      status: rep.fainted ? null : rep.finalStatus,
      staminaPm: pm(rep.finalStamina, max.stamina),
    };
  }
  return { ...r, run: { ...run, carry } };
}

/** True at a run's start or right after a set is cleared. */
export function atSetBoundary(r: FacilityRecord, def: FacilityDef): boolean {
  return !!r.run && !r.run.inBattle && r.run.streak % def.setLength === 0;
}

/** What the player may do between facility battles. */
export function facilityRecovery(r: FacilityRecord, def: FacilityDef): RecoveryRules {
  if (!r.run || r.run.inBattle) {
    const idle = !r.run;
    return { itemHealing: idle, freeRecovery: idle, reconfigure: idle, leaveVenue: idle };
  }
  const boundary = atSetBoundary(r, def);
  return {
    itemHealing: true,
    freeRecovery: def.recovery === 'full' || boundary,
    reconfigure: boundary,
    leaveVenue: true,
  };
}

/**
 * Leaves the venue between battles. At a set boundary the run is suspended and resumes next
 * visit; mid-set the run ends with its streak recorded.
 */
export function leaveFacility(r: FacilityRecord, def: FacilityDef): FacilityRecord {
  const run = r.run;
  if (!run || run.suspended) return r;
  if (run.inBattle) throw new FacilityError('cannot leave during a battle');
  if (atSetBoundary(r, def) && run.streak > 0) return { ...r, run: { ...run, suspended: true } };
  return { ...r, bestStreak: Math.max(r.bestStreak, run.streak), run: null };
}

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}
const isCount = (v: unknown) => Number.isInteger(v) && (v as number) >= 0;

function isCarried(x: unknown): x is CarriedKindrel {
  return (
    isObj(x) && isCount(x.hpPm) && isCount(x.staminaPm) && (x.status === null || typeof x.status === 'string')
  );
}

export function isFacilityRun(x: unknown): x is FacilityRun {
  return (
    isObj(x) &&
    isCount(x.number) &&
    (x.number as number) >= 1 &&
    Array.isArray(x.entry) &&
    x.entry.every((u) => typeof u === 'string') &&
    isCount(x.streak) &&
    typeof x.inBattle === 'boolean' &&
    typeof x.suspended === 'boolean' &&
    (x.carry === undefined || (isObj(x.carry) && Object.values(x.carry).every(isCarried)))
  );
}

export function isFacilityRecord(x: unknown): x is FacilityRecord {
  return (
    isObj(x) &&
    isCount(x.runs) &&
    isCount(x.bestStreak) &&
    isCount(x.totalWins) &&
    Array.isArray(x.claimed) &&
    x.claimed.every(isCount) &&
    (x.run === null || isFacilityRun(x.run))
  );
}
