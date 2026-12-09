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
  ComboId,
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

/**
 * The difficulties that may carry difficulty-only content (owner decision v0.76, GDD §20: Hard
 * and Master field different and more powerful Kindrels, bigger early masters and more trainers).
 */
export const RAISED_DIFFICULTIES = ['hard', 'master'] as const;
export type RaisedDifficulty = (typeof RAISED_DIFFICULTIES)[number];

/** True when `d` is `min` or harder (casual < normal < hard < master). */
export function atLeastDifficulty(d: Difficulty, min: Difficulty): boolean {
  return DIFFICULTIES.indexOf(d) >= DIFFICULTIES.indexOf(min);
}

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
  /**
   * Owner decision v0.76 (track DIFFICULTY): the member is fielded only on this difficulty and
   * harder. Absent: on every difficulty. Used for the bigger early hall masters of Hard and Master
   * (a master authored with three for Casual and Normal lists three more `from: 'hard'` members,
   * and two `from: 'master'` for Master's eight). List them after the members every difficulty
   * fields, so the Casual and Normal members keep their places in the level spread.
   */
  from?: RaisedDifficulty;
  /**
   * Owner decision v0.76 (track DIFFICULTY): a different, more powerful Kindrel in this slot on
   * Hard and Master (from `hardAlt.from`, default 'hard'). It replaces the member's family, form,
   * moves, talents and held item; the slot's level (its place and `offset`) stays. It must fit the
   * trainer's plan and the hall's type, and is ignored on a plan member (the lead, a win condition
   * or a member whose authored moves carry a plan key move), which is always fielded as authored.
   */
  hardAlt?: TeamMemberAlt;
}

/** A member's Hard and Master alternate (`TeamMemberTemplate.hardAlt`). */
export interface TeamMemberAlt {
  familyId: FamilyId;
  formOverride?: FormId;
  moves?: MoveId[];
  talents?: TalentId[];
  heldItem?: ItemId;
  /** The easiest difficulty the alternate applies on (default 'hard'). */
  from?: RaisedDifficulty;
}

export interface TeamTemplate {
  members: TeamMemberTemplate[];
  archetype?: string;
}

/**
 * The game plans a named trainer can run (owner decision 2026-12-09, "1+2": every hall master,
 * rival, faction leader, councillor and champion plays a distinct, readable plan, and the hall's
 * trial teaches the counter).
 * - weather: the lead sets weather, the team abuses it, the setter comes back to renew it;
 * - terrain: the same with a terrain;
 * - hazards: the lead lays entry hazards and the team forces switches;
 * - setupSweeper: the win condition raises its stats when it is safe, then sweeps;
 * - stall: status, recovery and guarding wear the player down;
 * - doublesSynergy: two partners cover each other (guard an ally, cooperative combos, Coordinate);
 * - speedControl: tailwind-like side conditions, paralysis and Speed drops let the team move first;
 * - pivot: Withdraw switches keep the right Kindrel in front and preserve the win condition;
 * - callDriven: Calls are part of the plan, not a habit;
 * - combo: the team builds toward its combos.
 */
export const PLAN_ARCHETYPES = [
  'weather',
  'terrain',
  'hazards',
  'setupSweeper',
  'stall',
  'doublesSynergy',
  'speedControl',
  'pivot',
  'callDriven',
  'combo',
] as const;
export type PlanArchetype = (typeof PLAN_ARCHETYPES)[number];

/**
 * When a planned trainer switches by choice. None of them loosens the AI switch gate (owner
 * direction v0.64): a switch by choice still has to answer a real threat.
 * - stay: never by choice (a stall wall, a sweeper that commits);
 * - threatened: the gate alone (today's behaviour);
 * - preserveWinCondition: the gate, and the win condition is pulled out of a likely knockout and
 *   held back as a replacement until its checks are worn down;
 * - pivot: the gate, with switching preferred over staying in (Withdraw where the side has it).
 */
export const PLAN_SWITCH_RULES = ['stay', 'threatened', 'preserveWinCondition', 'pivot'] as const;
export type PlanSwitchRule = (typeof PLAN_SWITCH_RULES)[number];

/**
 * A named trainer's game plan (track LEADERS-CORE). Optional and additive: a trainer without one
 * battles exactly as before. The AI tiers read it (Basic opens with its key move; Smart, Expert
 * and Master value it in every payoff and replacement); it never changes stats, levels or kit.
 */
export interface TrainerPlan {
  archetype: PlanArchetype;
  /**
   * The lead's family: the setter or opener. The team builder sends it out first, wherever the
   * team lists it (levels follow the listed order).
   */
  lead?: FamilyId;
  /** The family or families the plan wins with: protected, set up and kept for the sweep. */
  winCondition?: FamilyId[];
  /**
   * The moves the plan runs on, most important first: weather or terrain setters, hazards,
   * setup moves, speed control, status, recovery. A member uses one only if it knows it, so pin
   * them in the team's `moves`.
   */
  keyMoves?: MoveId[];
  /** Stat stages the win condition gathers before it attacks (default 2). */
  setupStages?: number;
  /** When it switches by choice (default 'threatened'). */
  switchRule?: PlanSwitchRule;
  /** Calls the plan spends CP on. */
  keyCalls?: CallId[];
  /** Combos the plan builds toward. */
  keyCombos?: ComboId[];
  /** The counter the hall's trial teaches (one sentence; documentation for designers and tests). */
  counter?: string;
}

/**
 * Roles that carry a full plan (win condition, switch rule, key Calls and combos). Every other
 * role (route and hall trainers, story trainers, faction grunts, bracket entrants) may carry a
 * light **plan tag**: a `TrainerPlan` with only `PLAN_TAG_FIELDS`, so each route trainer can show one
 * trick (SKILL-AUDIT fix 1b). The validator in `tests/sim/ai/plan-content.test.ts` enforces it.
 */
export const PLAN_BOSS_ROLES: readonly TrainerRole[] = [
  'hallMaster',
  'factionAdmin',
  'factionLeader',
  'councillor',
  'champion',
  'rival',
];
/** The fields a plan tag (a non-boss trainer's plan) may use. */
export const PLAN_TAG_FIELDS = ['archetype', 'lead', 'keyMoves', 'counter'] as const;
/**
 * The fields a hall trial trainer's plan may use (integrator ruling, 2026-12-09): a hall's own
 * trainers preview their master's mechanic (the owner-approved "hall trials teach the counter"),
 * so they may add `winCondition`, `setupStages` and `switchRule` to the tag fields. Key Calls and
 * combos stay boss-only.
 */
export const PLAN_HALL_TRIAL_FIELDS = [
  ...PLAN_TAG_FIELDS,
  'winCondition',
  'setupStages',
  'switchRule',
] as const;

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
  /** The trainer's game plan (track LEADERS-CORE); absent: the profile alone. */
  plan?: TrainerPlan;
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
  /**
   * Owner decision v0.76 (track DIFFICULTY): the trainer exists only on these difficulties (the
   * extra content that brings a non-grinding player to Hard and Master's raised halls). Absent:
   * every difficulty. The world hides it on the others; story, XP models and the no-grind checks
   * count it only on its own. Only Hard and Master may be listed.
   */
  difficulties?: RaisedDifficulty[];
}

/** True when the trainer exists on difficulty `d` (`TrainerDef.difficulties`). */
export function trainerOnDifficulty(t: Pick<TrainerDef, 'difficulties'>, d: Difficulty): boolean {
  return t.difficulties === undefined || (t.difficulties as readonly Difficulty[]).includes(d);
}

/** True when the team member is fielded on difficulty `d` (`TeamMemberTemplate.from`). */
export function memberOnDifficulty(m: Pick<TeamMemberTemplate, 'from'>, d: Difficulty): boolean {
  return m.from === undefined || atLeastDifficulty(d, m.from);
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
