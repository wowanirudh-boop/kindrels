/**
 * The global championship (trainers-competition draft §3.10, track TC10; design document §5
 * v0.56 and §23 v0.45; story bible chapter 9). Owner answer M5b: a 64-player format. It reuses
 * the regional machine unchanged (`championship.ts`): the same bracket with a third-place
 * match, the same stage rules, item healing after every trainer battle (M1d) and a loss that
 * restarts the current stage only. Its region id is `world`, its band k = 8 (380–460).
 *
 * The invitation list is built from the save (a T27 minor decision, planning/DECISIONS.md):
 *
 * - The eight regional champions are ordered by strength (the k at which their region was
 *   entered, higher first). The strongest is the reigning world number one and holds the final
 *   stage; the next four form the World Council, the global High Council stage. The other
 *   champions enter the bracket.
 * - Every persistent rival enters the bracket (their career sets their rating), and the final
 *   stage puts the best of them against the player, as regionally: "five rivals compete for
 *   world number one".
 * - The regional High Councils' members enter the bracket.
 * - The remaining places go to the top NPCs of the regional championships: best bracket
 *   finish first, then rating, taken in turn from each region so every region is represented.
 *
 * The 63 invitees are ranked by a provisional rating and given the regional tier counts (S 4,
 * A 8, B 16, C 16, D 19), so the regional draw rules apply unchanged: S invitees in separate
 * quarters, a D or C first opponent, a strong expected final opponent.
 *
 * Final rankings for the epilogue come from the completed state (`globalStandings`).
 */
import { bandFor, type LevelBand, levelAt } from '../../contracts/bands';
import type { RegionId, RivalId, TrainerId } from '../../contracts/ids';
import type { TrainerDef, TrainerRole } from '../../contracts/trainer';
import { RIVAL_RATING_BONUS, type RivalState, rivalEntrant } from '../rivals';
import type { RivalRecord } from '../rivals/rivalState';
import { aiTierFor } from '../scaling';
import { finishRank } from './bracket';
import { type ChampionshipState, createChampionship, PLAYER_ENTRANT } from './championship';
import {
  ENTRANT_BAND_POS,
  ENTRANT_ROLE,
  ENTRANT_TIERS,
  type EntrantSpec,
  type EntrantTier,
  entrantRating,
} from './entrant';
import { CHAMPION_BAND_POS, COUNCIL_BAND_POS, staffRating } from './finalStage';
import { tierCountsFor } from './rosterGen';

/** The global championship's region id in the `championship` save slice. */
export const GLOBAL_REGION = 'world';
/** Owner answer M5b: 64 players, the player and 63 invitees. */
export const GLOBAL_FIELD_SIZE = 64;
export const GLOBAL_NPC_COUNT = GLOBAL_FIELD_SIZE - 1;
/** The band index of the global championship (bands.ts: k = 8). */
export const GLOBAL_K = 8;
/** World Council seats: the four champions after the reigning world number one. */
export const WORLD_COUNCIL_SIZE = 4;
/** Rating bonus by origin over the tier rating (the rivals' comes from their careers). */
export const GLOBAL_ORIGIN_BONUS = Object.freeze({ champion: 60, councillor: 30, entrant: 0 });
/** The milestone key a rival's record takes from the global championship (applied once). */
export const GLOBAL_RESULT_MILESTONE = 'championshipEnd:world';

export class GlobalChampionshipError extends Error {
  override name = 'GlobalChampionshipError';
}

/** One completed region as the save holds it. */
export interface RegionalRecord {
  regionId: RegionId;
  /** Completed regions when this region was first entered (its band). */
  k: number;
  /** The region's champion, from region data. */
  champion: TrainerDef;
  /** The region's High Council, in battle order, from region data. */
  council: readonly TrainerDef[];
  /** The region's saved championship (its entrants and last bracket), if any. */
  championship: ChampionshipState | null;
}

export interface GlobalSetupInput {
  saveSeed: number;
  /** All completed regions; at least 1 + `WORLD_COUNCIL_SIZE` (all eight in play). */
  regions: readonly RegionalRecord[];
  /** The persistent rivals as their careers stand. */
  rivals: readonly RivalState[];
}

export type InviteOrigin = 'champion' | 'rival' | 'councillor' | 'entrant';

export interface GlobalInvitee {
  spec: EntrantSpec;
  origin: InviteOrigin;
  /** The region the invitee comes from; null for a rival. */
  regionId: RegionId | null;
}

export interface GlobalField {
  /** The 63 invitees in standing order (provisional rating), strongest first; tiers S down to D. */
  invitees: GlobalInvitee[];
  /** The reigning world number one: the final stage's champion. */
  championId: TrainerId;
  /** The World Council in battle order (weakest first). */
  councilIds: TrainerId[];
  /** The staff's trainer definitions, re-banded for the World Arena (`globalStaffDef`). */
  staff: TrainerDef[];
}

/** The global band (380–460). */
export function globalBand(): LevelBand {
  return bandFor(GLOBAL_K);
}

/** A regional champion or councillor re-banded to fight at the World Arena. */
export function globalStaffDef(def: TrainerDef, role: 'champion' | 'councillor', relPos: number): TrainerDef {
  return {
    ...structuredClone(def),
    role,
    regionId: 'global',
    relLevel: [relPos, relPos],
    storyPos: 1000,
  };
}

function byStrength(a: RegionalRecord, b: RegionalRecord): number {
  return b.k - a.k || (a.regionId < b.regionId ? -1 : a.regionId > b.regionId ? 1 : 0);
}

interface Candidate {
  base: Pick<EntrantSpec, 'id' | 'name' | 'title' | 'source' | 'archetype' | 'aiProfile' | 'team'> & {
    rivalId?: RivalId;
  };
  origin: InviteOrigin;
  regionId: RegionId | null;
  provisional: EntrantTier;
  bonus: number;
}

function fromTrainer(
  def: TrainerDef,
  origin: 'champion' | 'councillor',
  regionId: RegionId,
  provisional: EntrantTier,
): Candidate {
  return {
    base: {
      id: def.id,
      name: def.name,
      title: def.title,
      source: 'returning',
      archetype: def.team.archetype ?? 'authored',
      aiProfile: def.aiProfile,
      team: structuredClone(def.team),
    },
    origin,
    regionId,
    provisional,
    bonus: GLOBAL_ORIGIN_BONUS[origin],
  };
}

function rivalCandidate(r: RivalState, band: LevelBand): Candidate {
  const e = rivalEntrant(r, band, GLOBAL_K);
  return {
    base: {
      id: e.id,
      name: e.name,
      title: e.title,
      source: 'rival',
      archetype: e.archetype,
      aiProfile: e.aiProfile,
      team: e.team,
      ...(e.rivalId !== undefined ? { rivalId: e.rivalId } : {}),
    },
    origin: 'rival',
    regionId: null,
    provisional: e.tier,
    bonus: RIVAL_RATING_BONUS.base + RIVAL_RATING_BONUS.perCareerTenth * r.careerTenths,
  };
}

/** Rating at the World Arena: every invitee's ace sits at its tier's position in the global band. */
function ratingAt(tier: EntrantTier, bonus: number, band: LevelBand): number {
  const ai = aiTierFor(ENTRANT_ROLE[tier], GLOBAL_K, 'normal');
  return entrantRating(tier, ai, levelAt(band, ENTRANT_BAND_POS[tier]), band, bonus);
}

/** Regional NPC entrants, best first: bracket finish, then rating, then id. */
function regionalBest(rec: RegionalRecord): EntrantSpec[] {
  const c = rec.championship;
  if (!c) return [];
  const rank = (e: EntrantSpec) =>
    (c.bracket ? finishRank(c.bracket, e.id) : null) ?? Number.MAX_SAFE_INTEGER;
  return c.entrants
    .filter((e) => e.source !== 'rival')
    .sort((a, b) => rank(a) - rank(b) || b.rating - a.rating || (a.id < b.id ? -1 : 1));
}

/**
 * Builds the global field from the save. Deterministic: it reads no random stream (the draw
 * does, inside the machine). Throws when the save cannot fill 63 places.
 */
export function buildGlobalField(input: GlobalSetupInput): GlobalField {
  const band = globalBand();
  const regions = [...input.regions].sort(byStrength);
  if (regions.length < 1 + WORLD_COUNCIL_SIZE)
    throw new GlobalChampionshipError(
      `the global championship needs at least ${1 + WORLD_COUNCIL_SIZE} completed regions, got ${regions.length}`,
    );
  if (new Set(regions.map((r) => r.regionId)).size !== regions.length)
    throw new GlobalChampionshipError('a region is listed twice');

  const top = regions[0] as RegionalRecord;
  const councilRegions = regions.slice(1, 1 + WORLD_COUNCIL_SIZE);
  const championId = top.champion.id;
  // Battle order is weakest first, so the strongest councillor is met last.
  const councilIds = [...councilRegions].reverse().map((r) => r.champion.id);
  const staff = [
    globalStaffDef(top.champion, 'champion', CHAMPION_BAND_POS),
    ...[...councilRegions]
      .reverse()
      .map((r, i) => globalStaffDef(r.champion, 'councillor', COUNCIL_BAND_POS[i] as number)),
  ];

  const taken = new Set<string>([PLAYER_ENTRANT, ...staff.map((s) => s.id as string)]);
  const candidates: Candidate[] = [];
  const add = (c: Candidate) => {
    if (taken.has(c.base.id) || candidates.length >= GLOBAL_NPC_COUNT) return;
    taken.add(c.base.id);
    candidates.push(c);
  };

  for (const r of regions.slice(1 + WORLD_COUNCIL_SIZE))
    add(fromTrainer(r.champion, 'champion', r.regionId, 'S'));
  for (const r of input.rivals) add(rivalCandidate(r, band));
  const councillors = regions.flatMap((r) =>
    [...r.council].reverse().map((def) => fromTrainer(def, 'councillor', r.regionId, 'A')),
  );
  for (const c of councillors) add(c);
  const queues = regions.map((r) => ({ regionId: r.regionId, list: regionalBest(r) }));
  for (let i = 0; candidates.length < GLOBAL_NPC_COUNT; i++) {
    let any = false;
    for (const q of queues) {
      const e = q.list[i];
      if (!e) continue;
      any = true;
      add({
        base: {
          id: e.id,
          name: e.name,
          title: e.title,
          source: 'returning',
          archetype: e.archetype,
          aiProfile: e.aiProfile,
          team: structuredClone(e.team),
        },
        origin: 'entrant',
        regionId: q.regionId,
        provisional: e.tier,
        bonus: GLOBAL_ORIGIN_BONUS.entrant,
      });
    }
    if (!any) break;
  }
  if (candidates.length < GLOBAL_NPC_COUNT)
    throw new GlobalChampionshipError(
      `only ${candidates.length} invitees for ${GLOBAL_NPC_COUNT} places; the regional championships are missing`,
    );

  // Rank by provisional rating, then give the regional tier counts from S down.
  const pre = (c: Candidate) => ratingAt(c.provisional, c.bonus, band);
  const ranked = [...candidates].sort((a, b) => pre(b) - pre(a) || (a.base.id < b.base.id ? -1 : 1));
  const counts = tierCountsFor(GLOBAL_NPC_COUNT);
  const tiers: EntrantTier[] = [];
  for (const t of [...ENTRANT_TIERS].reverse()) for (let i = 0; i < counts[t]; i++) tiers.push(t);

  const invitees = ranked.map((c, i): GlobalInvitee => {
    const tier = tiers[i] as EntrantTier;
    const relPos = ENTRANT_BAND_POS[tier];
    const aiTier = aiTierFor(ENTRANT_ROLE[tier], GLOBAL_K, 'normal');
    const aceLevel = levelAt(band, relPos);
    return {
      spec: {
        ...c.base,
        tier,
        relPos,
        aceLevel,
        aiTier,
        rating: entrantRating(tier, aiTier, aceLevel, band, c.bonus),
      },
      origin: c.origin,
      regionId: c.regionId,
    };
  });
  return { invitees, championId, councilIds, staff };
}

/** The global championship's machine state, in registration (`register` draws the bracket). */
export function createGlobalChampionship(input: GlobalSetupInput): {
  state: ChampionshipState;
  field: GlobalField;
} {
  const field = buildGlobalField(input);
  const state = createChampionship({
    regionId: GLOBAL_REGION,
    k: GLOBAL_K,
    band: globalBand(),
    saveSeed: input.saveSeed,
    entrants: field.invitees.map((i) => i.spec),
    councilIds: field.councilIds,
    championId: field.championId,
  });
  return { state, field };
}

export type StandingKind = 'player' | 'rival' | 'worldChampion' | 'council' | 'invitee';

export interface GlobalStanding {
  /** World rank from 1. */
  rank: number;
  /** The trainer id, or `player`. */
  id: string;
  kind: StandingKind;
  rivalId?: RivalId;
}

function staffRatingOf(s: ChampionshipState, id: string): number {
  if (id === s.championId) return staffRating('champion', CHAMPION_BAND_POS, s.band, s.k);
  const i = s.councilIds.indexOf(id as TrainerId);
  return staffRating('councillor', COUNCIL_BAND_POS[i] ?? COUNCIL_BAND_POS[0] ?? 960, s.band, s.k);
}

/**
 * The final world rankings once the global championship is complete (null before): the player
 * first; then the final stage's NPCs (rivals who beat the reigning number one in simulation,
 * that champion, the rivals who did not); then the World Council, strongest first; then every
 * other invitee by bracket finish, rating and id. Never assumed: it is read from the state.
 */
export function globalStandings(s: ChampionshipState): GlobalStanding[] | null {
  if (s.regionId !== GLOBAL_REGION) throw new GlobalChampionshipError('not the global championship');
  if (s.stage !== 'complete' || !s.bracket) return null;
  const byId = new Map(s.entrants.map((e) => [e.id as string, e]));
  const rating = (id: string) => byId.get(id)?.rating ?? staffRatingOf(s, id);
  const desc = (a: string, b: string) => rating(b) - rating(a) || (a < b ? -1 : 1);

  const order: { id: string; kind: StandingKind }[] = [{ id: PLAYER_ENTRANT, kind: 'player' }];
  const champAt = s.finalOrder.findIndex((f) => f.role === 'champion');
  const after = s.finalOrder.slice(champAt + 1).map((f) => f.trainerId as string);
  const before = s.finalOrder.slice(0, Math.max(0, champAt)).map((f) => f.trainerId as string);
  for (const id of [...after].sort(desc)) order.push({ id, kind: 'rival' });
  order.push({ id: s.championId, kind: 'worldChampion' });
  for (const id of [...before].sort(desc)) order.push({ id, kind: 'rival' });
  for (const id of [...s.councilIds].reverse()) order.push({ id, kind: 'council' });

  const placed = new Set(order.map((o) => o.id));
  const bracket = s.bracket;
  const rank = (id: string) => finishRank(bracket, id) ?? Number.MAX_SAFE_INTEGER;
  const rest = s.entrants
    .map((e) => e.id as string)
    .filter((id) => !placed.has(id))
    .sort((a, b) => rank(a) - rank(b) || desc(a, b));
  for (const id of rest) order.push({ id, kind: byId.get(id)?.source === 'rival' ? 'rival' : 'invitee' });

  return order.map((o, i) => {
    const rivalId = byId.get(o.id)?.rivalId;
    return { rank: i + 1, id: o.id, kind: o.kind, ...(rivalId !== undefined ? { rivalId } : {}) };
  });
}

/** Each rival's world rank, by rival id (for the epilogue's ranking cards). */
export function rivalWorldRanks(standings: readonly GlobalStanding[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of standings) if (s.rivalId !== undefined) out[s.rivalId] = s.rank;
  return out;
}

/**
 * Writes the global result into the rivals' records (a `world` finish; a title for rank 1,
 * which the player holds after a completed run). Applies once per rival.
 */
export function applyGlobalResults(
  rivals: readonly RivalState[],
  standings: readonly GlobalStanding[],
): RivalState[] {
  const ranks = rivalWorldRanks(standings);
  return rivals.map((r) => {
    const rank = ranks[r.id];
    if (rank === undefined || r.milestones.includes(GLOBAL_RESULT_MILESTONE)) return r;
    const record: RivalRecord = structuredClone(r.record);
    record.finishes.push({ regionId: 'world', rank });
    if (rank === 1) record.titles.push('world');
    return { ...r, record, milestones: [...r.milestones, GLOBAL_RESULT_MILESTONE] };
  });
}

/** The role a global battle's opponent builds its team with (for callers outside the machine). */
export function globalRoleOf(s: ChampionshipState, id: string): TrainerRole {
  if (id === s.championId) return 'champion';
  if (s.councilIds.includes(id as TrainerId)) return 'councillor';
  const e = s.entrants.find((x) => x.id === id);
  if (!e) throw new GlobalChampionshipError(`${id} is not in the global championship`);
  return e.source === 'rival' ? 'rival' : ENTRANT_ROLE[e.tier];
}
