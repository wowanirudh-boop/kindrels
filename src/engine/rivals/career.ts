/**
 * Rival careers (trainers-competition draft §3.9, track TC7). Careers advance in light steps
 * at the player's milestones (entering a region, each hall crest, a championship's end):
 * a step may add a Kindrel from the rival's current region, levels the roster towards the next
 * encounter's band position plus half the career score (capped at the champion's level + 3),
 * and moves the career score. Battles against the player add real expertise.
 *
 * A rival's edge over a champion comes from AI tier, kit and expertise, never from levels
 * beyond the cap. Everything is deterministic for the save seed.
 */
import { type LevelBand, levelAt } from '../../contracts/bands';
import type { BattleResult, SideId } from '../../contracts/battle';
import type { RegionId } from '../../contracts/ids';
import type { NpcTeam } from '../../contracts/npcTeam';
import type { ScalingCtx, TrainerDef } from '../../contracts/trainer';
import { ENTRANT_BAND_POS, type EntrantSpec, type EntrantTier, entrantRating } from '../competition/entrant';
import type { RosterFamily } from '../competition/rosterGen';
import { accrueExpertise } from '../progression/expertise';
import { combine32, createRng, fnv1a32 } from '../rng';
import { mintKindrelUid } from '../save';
import { aiTierFor } from '../scaling';
import { buildNpcTeam, type NpcTeamDeps } from '../trainers/buildTeam';
import {
  CAREER_MAX_TENTHS,
  RIVAL_COUNT,
  RIVAL_TEAM_MAX,
  type RivalDef,
  type RivalMember,
  type RivalState,
} from './rivalState';

/** A rival's starting band position (early in its first region), per mille. */
export const RIVAL_START_POS = 300;
/** Band position of the next encounter after entering a region. */
export const RIVAL_ENTRY_POS = 400;
/** Band position after the last crest; crests step evenly from the entry position to here. */
export const RIVAL_LAST_CREST_POS = 950;
/** The level cap above the region's champion level (draft §3.9). */
export const RIVAL_LEVEL_CAP_ABOVE_CHAMPION = 3;
/** Levels between consecutive roster members. */
export const RIVAL_LEVEL_SPREAD = 1;
/** Career score in tenths at which a rival enters a championship as an S entrant, else A. */
export const RIVAL_S_TIER_CAREER_TENTHS = 50;
/** Career score changes, in tenths. */
export const CAREER_STEP = Object.freeze({
  crest: 1,
  title: 15,
  topThree: 10,
  topEight: 5,
  entered: 2,
});
/**
 * The rival career bonus in the rating model (draft §3.8): a flat part plus a part per career
 * tenth. Tuned so P(at least one rival in the top three) sits in 0.75–0.9 (TC7).
 */
export const RIVAL_RATING_BONUS = Object.freeze({ base: 40, perCareerTenth: 2 });

export class RivalError extends Error {
  override name = 'RivalError';
}

export type Milestone =
  | { kind: 'regionEntered'; regionId: RegionId; k: number; band: LevelBand }
  | { kind: 'crest'; regionId: RegionId; hallIndex: number; hallCount: number; k: number; band: LevelBand }
  | {
      kind: 'championshipEnd';
      regionId: RegionId;
      k: number;
      band: LevelBand;
      /** Each rival's bracket finish rank (1 = title), by rival id. */
      finishes: Readonly<Record<string, number>>;
    };

export interface CareerDeps {
  saveSeed: number;
  /** The families a rival may catch in a region. */
  familiesOf(regionId: RegionId): readonly RosterFamily[];
}

export function milestoneKey(m: Milestone): string {
  if (m.kind === 'crest') return `crest:${m.regionId}:${m.hallIndex}`;
  return `${m.kind}:${m.regionId}`;
}

/** The champion's level + 3: no rival is ever levelled above it. */
export function rivalLevelCap(band: LevelBand): number {
  return levelAt(band, 1000) + RIVAL_LEVEL_CAP_ABOVE_CHAMPION;
}

function nextEncounterPos(m: Milestone): number {
  if (m.kind === 'regionEntered') return RIVAL_ENTRY_POS;
  if (m.kind === 'championshipEnd') return 1000;
  if (!Number.isInteger(m.hallCount) || m.hallCount < 1)
    throw new RivalError(`bad hall count ${m.hallCount}`);
  const step = Math.floor(((RIVAL_LAST_CREST_POS - RIVAL_ENTRY_POS) * (m.hallIndex + 1)) / m.hallCount);
  return Math.min(RIVAL_LAST_CREST_POS, RIVAL_ENTRY_POS + step);
}

function rivalRng(saveSeed: number, rivalId: string, key: string) {
  return createRng(combine32(saveSeed >>> 0, fnv1a32(`${rivalId}|${key}`)));
}

/** The region a rival is in when the player has completed `k` regions. */
export function rivalRegion(r: Pick<RivalState, 'regionOrder'>, k: number): RegionId {
  const region = r.regionOrder[Math.min(k, r.regionOrder.length - 1)];
  if (!region) throw new RivalError('a rival needs a region order');
  return region;
}

/** The starting rivals: exactly five, each with its first Kindrels at the start position. */
export function initRivals(defs: readonly RivalDef[], saveSeed: number, band: LevelBand): RivalState[] {
  if (defs.length !== RIVAL_COUNT)
    throw new RivalError(`there are ${RIVAL_COUNT} rivals, got ${defs.length}`);
  const taken = new Set<string>();
  return defs.map((d) => {
    if (d.startFamilies.length === 0 || d.startFamilies.length > RIVAL_TEAM_MAX)
      throw new RivalError(`rival ${d.id} needs 1–${RIVAL_TEAM_MAX} starting families`);
    const uidRng = rivalRng(saveSeed, d.id, 'start').fork('uid');
    const region = rivalRegion(d, 0);
    const level = levelAt(band, RIVAL_START_POS);
    const members: RivalMember[] = d.startFamilies.map((familyId, i) => {
      const uid = mintKindrelUid(uidRng, taken);
      taken.add(uid);
      return {
        uid,
        familyId,
        captureRegion: region,
        level: Math.max(1, level - RIVAL_LEVEL_SPREAD * i),
        expertise: {},
        talents: [],
      };
    });
    return {
      id: d.id,
      trainerId: d.trainerId,
      name: d.name,
      aiProfile: d.aiProfile,
      regionOrder: [...d.regionOrder],
      careerTenths: Math.min(CAREER_MAX_TENTHS, Math.max(0, d.startCareerTenths)),
      members,
      record: { titles: [], finishes: [], vsPlayer: { won: 0, lost: 0 } },
      milestones: [],
    };
  });
}

function careerDelta(r: RivalState, m: Milestone): number {
  if (m.kind === 'crest') return CAREER_STEP.crest;
  if (m.kind === 'regionEntered') return 0;
  const rank = m.finishes[r.id];
  if (rank === undefined) return 0;
  if (rank === 1) return CAREER_STEP.title;
  if (rank <= 3) return CAREER_STEP.topThree;
  if (rank <= 8) return CAREER_STEP.topEight;
  return CAREER_STEP.entered;
}

/** One rival's career step at a milestone; a milestone already applied changes nothing. */
export function advanceRivalCareer(r: RivalState, m: Milestone, deps: CareerDeps): RivalState {
  const key = milestoneKey(m);
  if (r.milestones.includes(key)) return r;
  const rng = rivalRng(deps.saveSeed, r.id, key);
  const careerTenths = Math.min(CAREER_MAX_TENTHS, r.careerTenths + careerDelta(r, m));
  const members = r.members.map((x) => ({ ...x, expertise: { ...x.expertise }, talents: [...x.talents] }));

  // A new Kindrel from the rival's current region on entering a region and after a championship.
  if ((m.kind === 'regionEntered' || m.kind === 'championshipEnd') && members.length < RIVAL_TEAM_MAX) {
    const region = rivalRegion(r, m.kind === 'championshipEnd' ? m.k + 1 : m.k);
    const have = new Set(members.map((x) => x.familyId));
    const pool = deps.familiesOf(region).filter((f) => !have.has(f.familyId));
    if (pool.length > 0) {
      const f = rng.pick(pool);
      const uid = mintKindrelUid(rng.fork('uid'), new Set(members.map((x) => x.uid)));
      members.push({
        uid,
        familyId: f.familyId,
        captureRegion: region,
        level: 1,
        expertise: {},
        talents: [],
      });
    }
  }

  // Level towards the next encounter, never down, never above the cap.
  const cap = rivalLevelCap(m.band);
  const target = Math.min(cap, levelAt(m.band, nextEncounterPos(m)) + Math.floor(careerTenths / 20));
  members.forEach((x, i) => {
    x.level = Math.max(x.level, Math.max(1, target - RIVAL_LEVEL_SPREAD * i));
  });

  const record = structuredClone(r.record);
  if (m.kind === 'championshipEnd') {
    const rank = m.finishes[r.id];
    if (rank !== undefined) {
      record.finishes.push({ regionId: m.regionId, rank });
      if (rank === 1) record.titles.push(m.regionId);
    }
  }
  return { ...r, careerTenths, members, record, milestones: [...r.milestones, key] };
}

/** Every rival's career step at a milestone (the draft's `advanceRivalCareers`). */
export function advanceRivalCareers(
  rivals: readonly RivalState[],
  m: Milestone,
  deps: CareerDeps,
): RivalState[] {
  return rivals.map((r) => advanceRivalCareer(r, m, deps));
}

/**
 * Persists what a battle against the player taught the rival (v0.20): every counted damage pair
 * adds expertise to the rival's Kindrel, by the same rules as the player's. `rivalSide` is the
 * rival's side in the result.
 */
export function applyPlayerBattle(r: RivalState, result: BattleResult, rivalSide: SideId): RivalState {
  const rivalLost = result.winner !== rivalSide;
  const members = r.members.map((x) => {
    const rep = result.perKindrel.find((p) => p.side === rivalSide && p.uid === x.uid);
    if (!rep) return x;
    let expertise = x.expertise;
    for (const pair of rep.pairs)
      expertise = accrueExpertise(expertise, pair, {
        ratio: pair.foeLevel / x.level,
        faintedAndLost: rep.fainted && rivalLost,
        firstMeeting: false,
      });
    return { ...x, expertise };
  });
  const vsPlayer = {
    won: r.record.vsPlayer.won + (rivalLost ? 0 : 1),
    lost: r.record.vsPlayer.lost + (rivalLost ? 1 : 0),
  };
  return { ...r, members, record: { ...r.record, vsPlayer } };
}

/** A rival as a championship entrant: tier S or A from its career, rated with its career bonus. */
export function rivalEntrant(r: RivalState, band: LevelBand, k: number): EntrantSpec {
  const tier: EntrantTier = r.careerTenths >= RIVAL_S_TIER_CAREER_TENTHS ? 'S' : 'A';
  const aceLevel = Math.max(...r.members.map((x) => x.level));
  const aiTier = aiTierFor('rival', k, 'normal');
  const bonus = RIVAL_RATING_BONUS.base + RIVAL_RATING_BONUS.perCareerTenth * r.careerTenths;
  return {
    id: r.trainerId,
    name: r.name,
    title: 'Rival',
    tier,
    source: 'rival',
    rivalId: r.id,
    archetype: 'rival',
    aiProfile: r.aiProfile,
    team: { members: r.members.map((x) => ({ familyId: x.familyId })) },
    relPos: ENTRANT_BAND_POS[tier],
    aceLevel,
    aiTier,
    rating: entrantRating(tier, aiTier, aceLevel, band, bonus),
  };
}

/** The rival's trainer definition for a battle in `regionId`. */
export function rivalTrainerDef(r: RivalState, regionId: RegionId, storyPos: number): TrainerDef {
  const ace = r.members[0]?.level ?? 1;
  return {
    id: r.trainerId,
    name: r.name,
    title: 'Rival',
    role: 'rival',
    regionId,
    relLevel: [ace, ace],
    storyPos,
    aiProfile: r.aiProfile,
    // Offsets put each member at its own level on the identity band below.
    team: {
      members: r.members.map((x, i) => ({
        familyId: x.familyId,
        talents: [...x.talents],
        offset: x.level - ace + 30 * i,
      })),
    },
    format: 'singles',
    rivalId: r.id,
    intro: [],
    defeat: [],
  };
}

/**
 * Builds a rival's battle team through T10's `buildNpcTeam`, at the rival's own levels: the team
 * is built on the identity band (lo 0, hi 1000, so a band position is a level) and every Kindrel
 * then takes the rival's uid, capture region and real expertise. Kit, AI tier and Calls follow
 * the rival role, k and difficulty.
 */
export function buildRivalTeam(
  r: RivalState,
  ctx: Omit<ScalingCtx, 'band'> & { regionId: RegionId; storyPos: number },
  deps: NpcTeamDeps,
): NpcTeam {
  if (r.members.length === 0) throw new RivalError(`rival ${r.id} has no Kindrels`);
  if (r.members.some((x) => x.level > 1000)) throw new RivalError('rival levels must be at most 1000');
  const def = rivalTrainerDef(r, ctx.regionId, ctx.storyPos);
  const team = buildNpcTeam(def, { ...ctx, band: { lo: 0, hi: 1000 } }, deps);
  const kindrels = team.kindrels.map((k, i) => {
    const m = r.members[i] as RivalMember;
    if (k.level !== m.level)
      throw new RivalError(`rival ${r.id} member ${i} built at ${k.level}, not ${m.level}`);
    return {
      ...k,
      uid: m.uid as typeof k.uid,
      capture: { ...k.capture, regionId: m.captureRegion },
      expertise: { ...m.expertise },
    };
  });
  return { ...team, expertisePoints: 0, kindrels };
}
