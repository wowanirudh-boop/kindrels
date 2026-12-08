/**
 * Trainers, classes, halls and the championship stages (trainers-competition draft §3–4;
 * REVIEW.md C14, C25, C26, D1, D7). Working terms: hall, hall master, High Council.
 */
import type { LevelBand, RelLevel } from './bands';
import type { BattleFormat } from './battle';
import type {
  AreaId,
  CallId,
  ClassId,
  CrestId,
  FactionId,
  FamilyId,
  FlagId,
  FormId,
  HallId,
  ItemId,
  MoveId,
  RegionId,
  RivalId,
  TalentId,
  TrainerId,
  TypeId,
} from './ids';
import type { EffectSpec } from './move';

export const TRAINER_ROLES = [
  'route',
  'story',
  'hallMaster',
  'factionGrunt',
  'factionAdmin',
  'factionLeader',
  'entrantD',
  'entrantC',
  'entrantB',
  'entrantA',
  'entrantS',
  'councillor',
  'champion',
  'rival',
] as const;
export type TrainerRole = (typeof TRAINER_ROLES)[number];

export const DIFFICULTIES = ['casual', 'normal', 'hard', 'master'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** AI tier 0–4 (design document §20). */
export type AiTier = 0 | 1 | 2 | 3 | 4;
/**
 * Team kit tier 0–9: moves, talents, combos and class use scale with k (§10 v0.51;
 * trainers-competition draft §3.1). Tiers above 4 add combos and team synergy.
 */
export type KitTier = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
/** The highest kit tier. */
export const KIT_TIER_MAX = 9;

export interface TeamMemberTemplate {
  familyId: FamilyId;
  /** Pins the form instead of letting story position choose the stage. */
  formOverride?: FormId;
  moves?: MoveId[];
  talents?: TalentId[];
  heldItem?: ItemId;
  /** Level offset in per mille of the band, added to the trainer's position. */
  offset?: number;
}

export interface TeamTemplate {
  members: TeamMemberTemplate[];
  archetype?: string;
}

export interface TrainerDef {
  id: TrainerId;
  name: string;
  /** Cosmetic title, separate from the mechanical class. */
  title: string;
  role: TrainerRole;
  regionId: RegionId | 'global';
  /** Position in the region's band. */
  relLevel: RelLevel;
  /** Story position 0..1000 (per mille); chooses NPC evolution stage. */
  storyPos: number;
  classId?: ClassId;
  aiProfile: string;
  team: TeamTemplate;
  format: BattleFormat;
  factionId?: FactionId;
  rivalId?: RivalId;
  intro: string[];
  defeat: string[];
  /**
   * What the trainer says when talked to after the player has beaten it (track NPC-CORE). Absent:
   * its `defeat` line again; a hall master without one points the player to the next hall.
   */
  after?: string[];
  setFlags?: FlagId[];
}

/** A class's passive and perks; the Beastmaster's is `extraTier4` (C25). */
export type ClassModifier =
  /** Raises the tier-4 talent allowance on one designated Kindrel. */
  { kind: 'extraTier4'; count: number } | { kind: 'effect'; effects: EffectSpec[] };

export interface TrainerClassDef {
  id: ClassId;
  name: string;
  passive: ClassModifier[];
  enhancedCalls: CallId[];
  /** Per-Call changes for this class's enhanced Calls. */
  callMods: Partial<Record<CallId, EffectSpec[]>>;
  fieldPerk: string;
  /**
   * The field perk's battle effects (owner decision v0.68: the Warden's perk guards against
   * battle hazards). They act for the primary class only, never for a secondary class.
   */
  fieldPerkEffects?: EffectSpec[];
  /**
   * The class-relevant accomplishments that earn mastery points. Absent: the engine's
   * default rules for the class id, if any.
   */
  masteryRules?: AccomplishmentRule[];
}

/** C26: one hall. A region lists its halls in `RegionDef.hallIds`. */
export interface HallDef {
  id: HallId;
  regionId: RegionId;
  areaId: AreaId;
  relLevel: RelLevel;
  storyPos: number;
  /** The hall's elemental identity, if it has one. */
  identity?: TypeId;
  philosophy: string;
  format: BattleFormat;
  /** 4–8. */
  leaderTeamSize: number;
  hallMasterId: TrainerId;
  juniorTrainerIds: TrainerId[];
  crestId: CrestId;
  /** The concept the hall teaches (§21). */
  teaches: string;
}

/** What hall eligibility reads: the permanent capture region (per individual, survives evolution). */
export interface HallEligibilitySubject {
  readonly capture: { readonly regionId: RegionId };
}
/** `isHallEligible(k, regionId)`: true when k was captured (or given) in that region. */
export type IsHallEligible = (k: HallEligibilitySubject, regionId: RegionId) => boolean;

/** Championship stages (C26): the 64-entrant bracket, the High Council, the final stage. */
export const CHAMPIONSHIP_STAGES = ['bracket', 'council', 'finalStage'] as const;
export type ChampionshipStage = (typeof CHAMPIONSHIP_STAGES)[number];

/** The cross-area part of a regional championship's progress (`championship` save slice). */
export interface ChampionshipProgress {
  regionId: RegionId | 'world';
  stage: ChampionshipStage | 'registration' | 'complete';
  attempt: number;
  /** Index of the current High Council battle. */
  councilIndex: number;
  /** Loadouts are locked inside endurance stages. */
  locked: boolean;
}

/** What NPC team building needs to know about the moment (trainers-competition draft §4). */
export interface ScalingCtx {
  /** Completed regions when the trainer's region was first entered. */
  k: number;
  /** The band stored at first entry (REVIEW.md C16); defaults to `bandFor(k)`. */
  band?: LevelBand;
  difficulty: Difficulty;
  saveSeed: number;
  /** The capture region for a trainer whose `regionId` is `'global'`. */
  regionId?: RegionId;
  /** Whole stages added to every member's stage (a faction doctrine, draft D13). */
  stageBias?: number;
  /** Per-difficulty level factors in per mille; defaults to the engine's table. */
  levelFactors?: Readonly<Record<Difficulty, number>>;
}

// ---- The accomplishment ledger (trainers-competition draft §3.3; design document §19) ----

export const ACCOMPLISHMENT_KINDS = [
  /** Any won trainer battle. */
  'battleWin',
  /** A win over a stronger opponent (higher-level team or higher AI tier). */
  'upsetWin',
  'hallWin',
  'championshipTitle',
  /** A top-three championship finish without the title. */
  'championshipPlacing',
  'habitatDiscovered',
  'capture',
  'comboCreated',
  'itemCrafted',
  /** A session at a training facility. */
  'trainingSession',
  /** A Kindrel evolved (training and evolution, design document §19 v0.37; track CLASS). */
  'evolution',
] as const;
export type AccomplishmentKind = (typeof ACCOMPLISHMENT_KINDS)[number];

/** One ledger entry. `classId` is the class active when it was earned. */
export interface Accomplishment {
  readonly kind: AccomplishmentKind;
  readonly gameDay: number;
  readonly regionId?: RegionId | 'world';
  readonly classId?: ClassId;
  /** Facts about the deed, e.g. `{ withdraws: 12, fainted: 0 }` for a hall win. */
  readonly stats?: Readonly<Record<string, number>>;
}

/**
 * Append-only. Ranks and class mastery are derived from it on demand and never stored; it
 * is the `trainer` save slice's core.
 */
export interface AccomplishmentLedger {
  readonly entries: readonly Accomplishment[];
}

/** A class-mastery rule: entries of `kind` whose stats meet every bound earn `points`. */
export interface AccomplishmentRule {
  readonly kind: AccomplishmentKind;
  readonly min?: Readonly<Record<string, number>>;
  readonly max?: Readonly<Record<string, number>>;
  readonly points: number;
}

/**
 * The `trainer` save slice: the accomplishment ledger. Later versions may add the player's
 * class choices next to it.
 */
export interface TrainerState {
  ledger: AccomplishmentLedger;
}
