/**
 * Halls and faction battles (trainers-competition draft §3.5–3.6, track TC8; owner answer M4a).
 *
 * - **Hall count** comes from region data (`RegionDef.hallIds`). The owner's counts (6 in each
 *   standard region; 5, 7 and 5 in the advanced ones, in play order) are a validator, not a
 *   loop bound: nothing here assumes 8.
 * - **Eligibility** is per individual: a Kindrel may fight in a hall only if it was caught, or
 *   given, in that hall's region. It survives evolution; the starter counts as given in the
 *   first region (minor resolution m1). The rule itself is T8's `isHallEligible`.
 * - **The hall door** builds the eligible-only party from the party and storage, and shows the
 *   ineligible Kindrels greyed out with the reason.
 * - **Faction doctrines** bias the evolution stage (`stageBias`) and the AI profile; faction
 *   identities and lore are the story's.
 */
import { HALL_GRADE_BONUS_PCT } from '../../../content/economy/prizes';
import { CREST_MANUAL_EVERY, CREST_MANUALS } from '../../../content/items/manual-rewards';
import type { BattleEnvironment, BattleRequest } from '../../contracts/battle';
import type { CallId, HallId, KindrelUid, RegionId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { Difficulty, HallDef, ScalingCtx, TrainerDef } from '../../contracts/trainer';
import type { RegionDef } from '../../contracts/world';
import { presetIdFor } from '../battle/features/presets';
import { isHallEligible } from '../progression/capture/eligibility';
import { levelStep } from '../progression/xp/xp';

export { isHallEligible };

/** Halls per region tier (owner answer M4a); advanced regions by play order 1–3. */
export const HALL_COUNTS = Object.freeze({
  standard: 6,
  advanced: Object.freeze([5, 7, 5]) as readonly number[],
});
/** The hall party is at most the full party size. */
export const HALL_PARTY_MAX = 8;
/** A hall master fields 3 to 8 Kindrels (draft §3.5; 3 from v0.72, `hallMasterTeamSize`). */
export const HALL_LEADER_TEAM_MIN = 3;
export const HALL_LEADER_TEAM_MAX = 8;
/**
 * Owner decision v0.72 (2026-12-09; replaces v0.71's eight for every master): within each standard
 * region, in the region's hall order (`RegionDef.hallIds`), hall masters field 3, 3, 6, 6, 8, 8
 * Kindrels, and every hall past the sixth fields eight (integrator reading). Owner decision v0.74:
 * the three advanced regions field eight at every hall. Champions, faction bosses and the league
 * keep eight. `tests/sim/trainers/hall-master-ladder.test.ts` checks it region by region.
 * Owner decision v0.76 (GDD §20): this ladder is Casual and Normal's; Hard and Master start higher
 * (`HALL_MASTER_TEAM_LADDERS`).
 */
export const HALL_MASTER_TEAM_LADDER: readonly number[] = Object.freeze([3, 3, 6, 6, 8, 8]);
/** An advanced region's hall master team size (v0.74), on every difficulty. */
export const ADVANCED_HALL_MASTER_TEAM = 8;

/**
 * The standard-region ladder per difficulty (owner decision v0.76, integrator proposal,
 * provisional): Casual and Normal 3, 3, 6, 6, 8, 8; Hard 6, 6, 6, 6, 8, 8; Master 8 at every
 * hall. Past the sixth hall every ladder fields eight.
 */
export const HALL_MASTER_TEAM_LADDERS: Readonly<Record<Difficulty, readonly number[]>> = Object.freeze({
  casual: HALL_MASTER_TEAM_LADDER,
  normal: HALL_MASTER_TEAM_LADDER,
  hard: Object.freeze([6, 6, 6, 6, 8, 8]),
  master: Object.freeze([8, 8, 8, 8, 8, 8]),
});

/**
 * The team size of the hall master at 0-based `position` in its region's hall order (the region,
 * or its tier) on `difficulty`: the difficulty's ladder in a standard region (v0.72, v0.76), eight in an advanced
 * one (v0.74). The team builder fields this many from the authored team (`hallMasterSizeOf` in
 * the campaign; `NpcTeamDeps.teamSize`); on Hard and Master the authored team carries the extra
 * members with `difficulties: ['hard', 'master']` or `['master']`.
 */
export function hallMasterTeamSize(
  position: number,
  region: 'standard' | 'advanced' | Pick<RegionDef, 'tier'> = 'standard',
  difficulty: Difficulty = 'normal',
): number {
  if (!Number.isInteger(position) || position < 0) throw new RangeError(`bad hall position ${position}`);
  const tier = typeof region === 'string' ? region : region.tier;
  if (tier === 'advanced') return ADVANCED_HALL_MASTER_TEAM;
  const ladder = HALL_MASTER_TEAM_LADDERS[difficulty];
  return ladder[position] ?? ladder[ladder.length - 1] ?? HALL_LEADER_TEAM_MAX;
}

/** The owner's hall count for a region, or undefined for an advanced region without an order. */
export function expectedHallCount(region: Pick<RegionDef, 'tier' | 'order'>): number | undefined {
  if (region.tier === 'standard') return HALL_COUNTS.standard;
  return region.order === undefined ? undefined : HALL_COUNTS.advanced[region.order - 1];
}

/** A region's halls in story order, from its data. */
export function hallsOf(region: Pick<RegionDef, 'hallIds'>): readonly HallId[] {
  return region.hallIds;
}

export interface HallIssue {
  code: 'hallCount' | 'leaderTeamSize' | 'hallRegion' | 'masterRole' | 'format';
  message: string;
}

/** Validates a region's halls against the owner's count and each hall's own rules. */
export function validateRegionHalls(
  region: Pick<RegionDef, 'id' | 'tier' | 'order' | 'hallIds'>,
  halls: ReadonlyMap<HallId, HallDef>,
  trainers?: ReadonlyMap<string, TrainerDef>,
): HallIssue[] {
  const issues: HallIssue[] = [];
  const want = expectedHallCount(region);
  if (want !== undefined && region.hallIds.length !== want)
    issues.push({
      code: 'hallCount',
      message: `${region.id} lists ${region.hallIds.length} halls, expected ${want}`,
    });
  for (const id of region.hallIds) {
    const h = halls.get(id);
    if (!h) continue;
    if (h.regionId !== region.id)
      issues.push({
        code: 'hallRegion',
        message: `hall ${id} belongs to ${h.regionId}, listed by ${region.id}`,
      });
    if (h.leaderTeamSize < HALL_LEADER_TEAM_MIN || h.leaderTeamSize > HALL_LEADER_TEAM_MAX)
      issues.push({ code: 'leaderTeamSize', message: `hall ${id} leader fields ${h.leaderTeamSize}` });
    const master = trainers?.get(h.hallMasterId);
    if (master && master.role !== 'hallMaster')
      issues.push({ code: 'masterRole', message: `hall ${id} master ${master.id} has role ${master.role}` });
    if (master && master.format !== h.format)
      issues.push({
        code: 'format',
        message: `hall ${id} is ${h.format} but its master battles ${master.format}`,
      });
  }
  return issues;
}

/** Crests earned so far, by hall id. */
export type CrestSet = ReadonlySet<HallId> | readonly HallId[];

function hasCrest(crests: CrestSet, id: HallId): boolean {
  return Array.isArray(crests) ? crests.includes(id) : (crests as ReadonlySet<HallId>).has(id);
}

/** The first hall in story order without a crest, or undefined when all are won. */
export function nextHall(region: Pick<RegionDef, 'hallIds'>, crests: CrestSet): HallId | undefined {
  return region.hallIds.find((id) => !hasCrest(crests, id));
}

/** True once every hall the region lists is won: the championship's entry condition. */
export function regionHallsComplete(region: Pick<RegionDef, 'hallIds'>, crests: CrestSet): boolean {
  return region.hallIds.length > 0 && nextHall(region, crests) === undefined;
}

// ---- The hall door ----

export type IneligibleReason = 'otherRegion';

export interface HallDoorEntry {
  uid: KindrelUid;
  /** Where the Kindrel is now. */
  from: 'party' | 'storage';
  eligible: boolean;
  /** Set when not eligible: the reason, and the region it belongs to. */
  reason?: IneligibleReason;
  captureRegion: RegionId;
}

export interface HallDoorView {
  hallId: HallId;
  regionId: RegionId;
  /** Party first, then storage; ineligible entries stay listed, greyed out with their reason. */
  entries: HallDoorEntry[];
  /** The default hall party: eligible party members, then eligible storage, up to 8. */
  suggested: KindrelUid[];
}

/** The hall door roster (draft §3.5): the screens' view model. */
export function hallDoor(
  hall: Pick<HallDef, 'id' | 'regionId'>,
  party: readonly Kindrel[],
  storage: readonly Kindrel[],
): HallDoorView {
  const entry = (k: Kindrel, from: 'party' | 'storage'): HallDoorEntry => {
    const eligible = isHallEligible(k, hall.regionId);
    return {
      uid: k.uid,
      from,
      eligible,
      ...(eligible ? {} : { reason: 'otherRegion' as const }),
      captureRegion: k.capture.regionId,
    };
  };
  const entries = [...party.map((k) => entry(k, 'party')), ...storage.map((k) => entry(k, 'storage'))];
  const suggested = entries
    .filter((e) => e.eligible)
    .slice(0, HALL_PARTY_MAX)
    .map((e) => e.uid);
  return { hallId: hall.id, regionId: hall.regionId, entries, suggested };
}

export class HallPartyError extends Error {
  override name = 'HallPartyError';
}

/** Checks a chosen hall party: 1–8 distinct Kindrels, all listed at the door and all eligible. */
export function checkHallParty(door: HallDoorView, chosen: readonly KindrelUid[]): void {
  if (chosen.length === 0 || chosen.length > HALL_PARTY_MAX)
    throw new HallPartyError(`a hall party has 1–${HALL_PARTY_MAX} Kindrels, got ${chosen.length}`);
  if (new Set(chosen).size !== chosen.length) throw new HallPartyError('a Kindrel is chosen twice');
  for (const uid of chosen) {
    const e = door.entries.find((x) => x.uid === uid);
    if (!e) throw new HallPartyError(`${uid} is not in the party or storage`);
    if (!e.eligible)
      throw new HallPartyError(`${uid} was caught in ${e.captureRegion}, not ${door.regionId}`);
  }
}

/** The battle request for a hall master (the launcher builds the sides). */
export function hallBattleRequest(
  hall: Pick<HallDef, 'format' | 'hallMasterId'>,
  environment: BattleEnvironment,
): BattleRequest {
  return {
    kind: 'hall',
    format: hall.format,
    trainerIds: [hall.hallMasterId],
    rulesPreset: presetIdFor('hall'),
    environment: structuredClone(environment),
  };
}

// ---- Faction doctrines (mechanics only; the story owns the factions) ----

export interface FactionDoctrine {
  /** Whole stages added to every member's evolution stage (draft D13). */
  stageBias: number;
  preferredFormats: ('singles' | 'doubles')[];
  /** The AI profile the faction's trainers lean to. */
  profileBias?: string;
  signatureCall?: CallId;
}

/** The largest stage bias a doctrine may carry. */
export const MAX_DOCTRINE_STAGE_BIAS = 1;

/** The scaling context for a faction trainer: the doctrine's stage bias applied. */
export function doctrineCtx(ctx: ScalingCtx, doctrine: FactionDoctrine): ScalingCtx {
  if (!Number.isInteger(doctrine.stageBias) || Math.abs(doctrine.stageBias) > MAX_DOCTRINE_STAGE_BIAS)
    throw new RangeError(`doctrine stage bias must be an integer in ±${MAX_DOCTRINE_STAGE_BIAS}`);
  return { ...ctx, stageBias: (ctx.stageBias ?? 0) + doctrine.stageBias };
}

/**
 * The manuals due for holding `crests` crests (track ECON; content/items/manual-rewards.ts):
 * one for every `every`-th crest, in list order. A caller gives the ones the bag lacks, so a
 * save from before the rewards catches up on its next crest.
 */
export function manualsDueForCrests(
  crests: number,
  manuals: readonly string[] = CREST_MANUALS,
  every: number = CREST_MANUAL_EVERY,
): string[] {
  if (!Number.isFinite(crests) || crests <= 0 || every <= 0) return [];
  return manuals.slice(0, Math.floor(crests / every));
}

// ---- The hall grade (owner decision v0.70, "1+2") ----

/**
 * How a hall was won, by the hall team's highest level against the master's ace (design document
 * §21 v0.70): 3 within two grade steps above the ace (or below it), 2 within four steps, 1 beyond.
 * A grade step is the XP level step of the ace, max(2, round(ace / 20)), about 5% of the ace, so
 * the margin grows with the band. Over-levelled entry is allowed; it only earns a lesser grade.
 */
export type HallGrade = 1 | 2 | 3;

/**
 * The grade step at a master's ace: the XP stall's level step (`levelStep`, max(2, round(ace / 20))),
 * so the grade measures over-levelling on the same scale as the XP it stalls.
 */
export function hallGradeStep(masterAce: number): number {
  return levelStep(masterAce);
}

/** Grade 3 reaches this many level steps above the master's ace... */
export const HALL_GRADE_TOP_STEPS = 2;
/** ...and grade 2 this many. */
export const HALL_GRADE_SOLID_STEPS = 4;

/** The grade for a win with a hall team topped at `teamTop` against a master whose ace is `masterAce`. */
export function hallGrade(teamTop: number, masterAce: number): HallGrade {
  const step = hallGradeStep(masterAce);
  const over = teamTop - masterAce;
  if (over <= HALL_GRADE_TOP_STEPS * step) return 3;
  if (over <= HALL_GRADE_SOLID_STEPS * step) return 2;
  return 1;
}

/** The grade's name on the crest record and the hall result. */
export const HALL_GRADE_NAMES: Readonly<Record<HallGrade, string>> = Object.freeze({
  3: 'Masterful',
  2: 'Solid',
  1: 'Overpowered',
});

/** Marks paid on top of the prize for a win of `grade`: only grade 3 earns a bonus (`HALL_GRADE_BONUS_PCT`). */
export function hallGradeBonus(grade: HallGrade, masterPrize: number): number {
  return grade === 3 ? Math.floor((masterPrize * HALL_GRADE_BONUS_PCT) / 100) : 0;
}
