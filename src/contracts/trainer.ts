/**
 * Trainers, classes, halls and the championship stages (trainers-competition draft §3–4;
 * REVIEW.md C14, C25, C26, D1, D7). Working terms: hall, hall master, High Council.
 */
import type { RelLevel } from './bands';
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
/** Team kit tier: moves, talents, combos and class use scale with k (§10 v0.51). */
export type KitTier = 0 | 1 | 2 | 3 | 4;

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
