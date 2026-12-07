/**
 * Championship entrants and the rating model (trainers-competition draft §3.8). An entrant is
 * a saved spec, not a built team: its team is built when its battle is built, through T10's
 * `buildNpcTeam`, so a difficulty change outside battle applies at once.
 */
import type { LevelBand } from '../../contracts/bands';
import type { RegionId, RivalId, TrainerId } from '../../contracts/ids';
import type { AiTier, TeamTemplate, TrainerDef, TrainerRole } from '../../contracts/trainer';
import { combine32, createRng, fnv1a32 } from '../rng';

export const ENTRANT_TIERS = ['D', 'C', 'B', 'A', 'S'] as const;
export type EntrantTier = (typeof ENTRANT_TIERS)[number];

/** The role an entrant tier builds its team with. */
export const ENTRANT_ROLE: Readonly<Record<EntrantTier, TrainerRole>> = Object.freeze({
  D: 'entrantD',
  C: 'entrantC',
  B: 'entrantB',
  A: 'entrantA',
  S: 'entrantS',
});

/** Band positions per tier, in per mille (draft §3.7: D 0.80 … S 0.95). */
export const ENTRANT_BAND_POS: Readonly<Record<EntrantTier, number>> = Object.freeze({
  D: 800,
  C: 840,
  B: 880,
  A: 920,
  S: 950,
});

/** Team size per tier: 6 for D up to 8 for S (draft §3.8). */
export const ENTRANT_TEAM_SIZE: Readonly<Record<EntrantTier, number>> = Object.freeze({
  D: 6,
  C: 6,
  B: 7,
  A: 7,
  S: 8,
});

/** Story position of every championship battle (late in the region; picks the NPC stage). */
export const CHAMPIONSHIP_STORY_POS = 900;

export type EntrantSource = 'generated' | 'returning' | 'rival';

export interface EntrantSpec {
  id: TrainerId;
  name: string;
  title: string;
  tier: EntrantTier;
  source: EntrantSource;
  rivalId?: RivalId;
  archetype: string;
  aiProfile: string;
  team: TeamTemplate;
  /** Band position of the ace, per mille. */
  relPos: number;
  aceLevel: number;
  /** AI tier at Normal difficulty, used for the rating only. */
  aiTier: AiTier;
  rating: number;
}

/** The rating model's constants (draft §3.8). */
export const RATING = Object.freeze({
  base: 1000,
  perTier: 60,
  perAiTier: 40,
  perLevelAboveBandLo: 3,
  /** The logistic scale: a 400-point gap is 10:1. */
  scale: 400,
});

export function tierIndex(t: EntrantTier): number {
  return ENTRANT_TIERS.indexOf(t);
}

/** `R = 1000 + 60·tierIndex + 40·aiTier + 3·(aceLevel − bandLo) + bonus`. */
export function entrantRating(
  tier: EntrantTier,
  aiTier: AiTier,
  aceLevel: number,
  band: LevelBand,
  bonus = 0,
): number {
  return (
    RATING.base +
    RATING.perTier * tierIndex(tier) +
    RATING.perAiTier * aiTier +
    RATING.perLevelAboveBandLo * (aceLevel - band.lo) +
    bonus
  );
}

/** P(a beats b) in units of 1/10000, from the logistic rating model. */
export function winChance(ra: number, rb: number): number {
  const p = 1 / (1 + 10 ** ((rb - ra) / RATING.scale));
  return Math.min(10_000, Math.max(0, Math.round(p * 10_000)));
}

/** The seed of one simulated match: `hash(saveSeed, region, attempt, matchId)`. */
export function matchSeed(saveSeed: number, regionId: string, attempt: number, id: string): number {
  return combine32(combine32(saveSeed >>> 0, fnv1a32(regionId)), combine32(attempt >>> 0, fnv1a32(id)));
}

/** An NPC-against-NPC match by the rating model: one draw from the match's own stream. */
export function simulateMatch(a: { rating: number }, b: { rating: number }, seed: number): 'a' | 'b' {
  return createRng(seed).chance(winChance(a.rating, b.rating), 10_000) ? 'a' : 'b';
}

/** The trainer definition an entrant battles with (built by T10's `buildNpcTeam`). */
export function entrantTrainerDef(e: EntrantSpec, regionId: RegionId | 'global'): TrainerDef {
  return {
    id: e.id,
    name: e.name,
    title: e.title,
    role: e.source === 'rival' ? 'rival' : ENTRANT_ROLE[e.tier],
    regionId,
    relLevel: [e.relPos, e.relPos],
    storyPos: CHAMPIONSHIP_STORY_POS,
    aiProfile: e.aiProfile,
    team: structuredClone(e.team),
    format: 'singles',
    ...(e.rivalId !== undefined ? { rivalId: e.rivalId } : {}),
    intro: [],
    defeat: [],
  };
}

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

export function isEntrantSpec(x: unknown): x is EntrantSpec {
  if (!isObj(x)) return false;
  return (
    typeof x.id === 'string' &&
    typeof x.name === 'string' &&
    typeof x.title === 'string' &&
    (ENTRANT_TIERS as readonly unknown[]).includes(x.tier) &&
    (x.source === 'generated' || x.source === 'returning' || x.source === 'rival') &&
    typeof x.archetype === 'string' &&
    typeof x.aiProfile === 'string' &&
    isObj(x.team) &&
    Array.isArray(x.team.members) &&
    Number.isInteger(x.relPos) &&
    Number.isInteger(x.aceLevel) &&
    Number.isInteger(x.aiTier) &&
    typeof x.rating === 'number'
  );
}
