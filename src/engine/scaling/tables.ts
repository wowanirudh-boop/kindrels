/**
 * NPC sophistication by role, completed regions and difficulty (trainers-competition draft
 * §3.1, track TC1 minus the bands). The band table and `levelAt` are the contract's
 * (`src/contracts/bands.ts`, REVIEW.md C16 and P2); this module holds only the stage, AI-tier,
 * kit-tier and expertise tables. Everything here is computed when a battle is built and never
 * stored, so a difficulty change outside battle applies at once (draft D4).
 */
import {
  type AiTier,
  type Difficulty,
  KIT_TIER_MAX,
  type KitTier,
  type TrainerRole,
} from '../../contracts/trainer';

/** One role's row of the draft's §3.1 table. */
export interface RoleScaling {
  /** Added to the AI tier before k and difficulty. */
  readonly ai: number;
  /** Added to the kit tier before k and difficulty. */
  readonly kit: number;
  /** NPC expertise base, in tenths of a per cent (8 % = 80). */
  readonly expertiseBaseTenths: number;
  /** Story-position bonus for the evolution stage, in per mille (0.10 = 100). */
  readonly stageBonus: number;
}

const row = (ai: number, kit: number, expertisePct: number, stageBonus: number): RoleScaling =>
  Object.freeze({ ai, kit, expertiseBaseTenths: expertisePct * 10, stageBonus });

/**
 * The §3.1 table. The draft lists no stage bonus for the faction grunt (taken as a route
 * trainer's, 0) or the faction leader (taken as the High Council's, 0.35, the row it shares
 * for AI and kit).
 */
export const ROLE_SCALING: Readonly<Record<TrainerRole, RoleScaling>> = Object.freeze({
  route: row(1, 0, 0, 0),
  factionGrunt: row(1, 0, 0, 0),
  story: row(2, 2, 5, 0),
  factionAdmin: row(2, 2, 5, 150),
  hallMaster: row(2, 2, 8, 100),
  entrantD: row(1, 1, 3, 250),
  entrantC: row(2, 2, 5, 250),
  entrantB: row(2, 3, 7, 250),
  entrantA: row(3, 4, 9, 250),
  entrantS: row(3, 5, 12, 250),
  councillor: row(3, 5, 12, 350),
  factionLeader: row(3, 5, 12, 350),
  champion: row(3, 6, 15, 350),
  rival: row(3, 6, 15, 350),
});

/** `diffAi`: Casual −1, Normal 0, Hard +1, Master +2. */
export const DIFFICULTY_AI: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: -1,
  normal: 0,
  hard: 1,
  master: 2,
});
/** `diffKit`, in the same order. */
export const DIFFICULTY_KIT: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: -1,
  normal: 0,
  hard: 1,
  master: 2,
});

/** AI tiers run 0–4 (Wild to Master). */
export const AI_TIER_MAX = 4;
/** The k step per extra AI tier: `floor(k / 3)`. */
export const AI_TIER_K_STEP = 3;
/** Kit tiers run 0–9 (the contract's `KIT_TIER_MAX`). */
export const NPC_KIT_TIER_MAX = KIT_TIER_MAX;

/** The contract's `KitTier` (0–9); kept as an alias for existing callers. */
export type NpcKitTier = KitTier;
/** The contract's `AiTier` (0–4); kept as an alias for existing callers. */
export type NpcAiTier = AiTier;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

function checkK(k: number): void {
  if (!Number.isInteger(k) || k < 0 || k > 8)
    throw new RangeError(`completed region count must be an integer in 0..8, got ${k}`);
}

/** `aiTier = clamp(roleAi + floor(k/3) + diffAi, 0, 4)`. */
export function aiTierFor(role: TrainerRole, k: number, difficulty: Difficulty): NpcAiTier {
  checkK(k);
  const t = ROLE_SCALING[role].ai + Math.floor(k / AI_TIER_K_STEP) + DIFFICULTY_AI[difficulty];
  return clamp(t, 0, AI_TIER_MAX) as NpcAiTier;
}

/** `kitTier = clamp(roleKit + k + diffKit, 0, 9)`. */
export function kitTierFor(role: TrainerRole, k: number, difficulty: Difficulty): NpcKitTier {
  checkK(k);
  return clamp(ROLE_SCALING[role].kit + k + DIFFICULTY_KIT[difficulty], 0, NPC_KIT_TIER_MAX) as NpcKitTier;
}

/** NPC expertise cap, in tenths of a per cent (30 %). */
export const NPC_EXPERTISE_CAP_TENTHS = 300;
/** Expertise added per completed region, in tenths of a per cent (2.5 %). */
export const NPC_EXPERTISE_PER_K_TENTHS = 25;

/**
 * Owner decision v0.76 (GDD §20): opponents carry more type Expertise on Hard and Master. Added to
 * the role formula, in tenths of a per cent, before the 30% cap: Hard +5%, Master +10%; Casual and
 * Normal add nothing. Why these: the RISK note of §11 prices an expertise edge e as a damage
 * exchange of (1 + e)², so +5% is about 1.10× and +10% about 1.21× in the NPC's favour against the
 * types it fears, the same order as the level raise of the same difficulty (5% and 10%), and well
 * under the 1.69× of a full 30% edge. A route trainer, which has none on Normal at k 0, gets the
 * allowance alone; a champion near the cap gains little. Expertise stays individual, earned by
 * type and capped at 30% for NPCs as for the player (§11 v0.20, v0.51); there are no IVs or EVs.
 */
export const DIFFICULTY_EXPERTISE_TENTHS: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: 0,
  normal: 0,
  hard: 50,
  master: 100,
});

/** `min(30, base + 2.5k + difficulty allowance)` per cent, in tenths of a per cent (an integer). */
export function npcExpertiseTenths(role: TrainerRole, k: number, difficulty: Difficulty = 'normal'): number {
  checkK(k);
  return Math.min(
    NPC_EXPERTISE_CAP_TENTHS,
    ROLE_SCALING[role].expertiseBaseTenths +
      NPC_EXPERTISE_PER_K_TENTHS * k +
      DIFFICULTY_EXPERTISE_TENTHS[difficulty],
  );
}

/**
 * The role formula as expertise points (contract scale: 100 points = 30 %), rounded to the
 * stored hundredths. 15 % is 50 points; the 30 % cap is 100.
 */
export function npcExpertisePoints(role: TrainerRole, k: number, difficulty: Difficulty = 'normal'): number {
  return Math.round((npcExpertiseTenths(role, k, difficulty) * 100 * 100) / NPC_EXPERTISE_CAP_TENTHS) / 100;
}

/**
 * Owner decision v0.76 (GDD §20): opponents carry more talent points on Hard and Master. A Kindrel
 * has as many talent points as its level (the player's rule); an NPC spends them only on its
 * authored talents, so on Casual and Normal most NPC Kindrels own none. On Hard and Master each
 * member also spends this share of its level's points (per mille) along its form's first talent
 * path, by the player's own auto-allocation and allowance (one capstone, two tier-4 nodes): Hard
 * half its points, Master all of them, a build like a player's fully allocated Kindrel and never
 * more. Authored talents are bought first and count against the same points.
 */
export const DIFFICULTY_TALENT_SHARE: Readonly<Record<Difficulty, number>> = Object.freeze({
  casual: 0,
  normal: 0,
  hard: 500,
  master: 1000,
});
