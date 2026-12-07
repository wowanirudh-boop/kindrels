/**
 * Battles (REVIEW.md C9–C14; combat draft §3, §4). The engine is synchronous and pure:
 * the game builds a `BattleSetup` from a `BattleRequest` (src/game/battle/launcher.ts),
 * agents choose from a `SideView`, and the engine returns a `BattleResult`.
 */
import type { StatKey } from './form';
import type {
  CallId,
  ClassId,
  ComboId,
  FormId,
  ItemId,
  KindrelUid,
  MoveId,
  RulesPresetId,
  TalentId,
  TrainerId,
  TypeId,
} from './ids';
import type { ComboDef, EffectSpec, EquippedMove, MoveDef, PlayerCombo, Target, TriggerSpec } from './move';
import type { Rng } from './rng';
import type { MajorStatusId, VolatileStatusId } from './statuses';
import type { TypeChart } from './typechart';
import type { FieldWeather, WildEncounter } from './world';

/** C10. */
export const BATTLE_KINDS = [
  'wild',
  'trainer',
  'hall',
  'championship',
  'rival',
  'story',
  'boss',
  'facility',
] as const;
export type BattleKind = (typeof BATTLE_KINDS)[number];

/** Singles or doubles; triples are rejected (§17). */
export const BATTLE_FORMATS = ['singles', 'doubles'] as const;
export type BattleFormat = (typeof BATTLE_FORMATS)[number];

export type SideId = 0 | 1;
export type SlotIndex = 0 | 1;
export interface SlotRef {
  side: SideId;
  slot: SlotIndex;
}

export const TERRAIN_IDS = ['overgrowth', 'charged', 'mist', 'mindfield', 'shallows'] as const;
export type TerrainId = (typeof TERRAIN_IDS)[number];

/** In-battle stat stages (HP has none; accuracy and evasion do). */
export type StageStat = Exclude<StatKey, 'hp'> | 'accuracy' | 'evasion';

/** The battle's surroundings, inherited from the spot in the world. */
export interface BattleEnvironment {
  weather: FieldWeather;
  terrain?: TerrainId;
  hazards?: EffectSpec[];
}

/** How a battle is won (§17 formats: standard, guard an ally, survive, boss). */
export type BattleObjective =
  | { kind: 'defeatAll' }
  | { kind: 'guardAlly'; side: SideId; slot: SlotIndex }
  | { kind: 'survive'; turns: number };

/** Call Point economy (C14; values are trainers-competition's data). */
export interface CpRules {
  start: number;
  max: number;
  /** +1 CP at the end of every n-th turn. */
  regenEveryTurns: number;
  /** CP gained when one of the side's Kindrels is knocked out. */
  onFaint: number;
  maxCallsPerTurn: number;
}

export type ItemPolicy = { kind: 'unlimited' } | { kind: 'none' } | { kind: 'capped'; perBattle: number };

export interface BattleRules {
  /** Safety net for the simulator (default 150). */
  turnLimit: number;
  canRun: boolean;
  canCapture: boolean;
  itemPolicy: ItemPolicy;
  cp: CpRules;
  teamPreview: boolean;
  /** Actions per turn for a single active Kindrel (boss sides may exceed 1). */
  actionsPerTurn: number;
  objective: BattleObjective;
  /** Stamina carried over from the previous battle of an endurance stage (N2). */
  carryStamina: boolean;
}

/** Game-level request (C9); `buildBattleSetup` in the game layer turns it into a `BattleSetup`. */
export interface BattleRequest {
  kind: BattleKind;
  format: BattleFormat;
  wild?: WildEncounter;
  trainerIds?: TrainerId[];
  /** A cooperative battle's partner. */
  allyTrainerId?: TrainerId;
  rulesPreset: RulesPresetId;
  environment: BattleEnvironment;
}

/** A talent as the battle sees it: already resolved and active. */
export interface ActiveTalent {
  id: TalentId;
  effects: EffectSpec[];
}

/** The battle copy of a Kindrel, derived by `toBattleKindrel` (kindrel.ts). */
export interface BattleKindrel {
  uid: KindrelUid;
  formId: FormId;
  level: number;
  types: readonly TypeId[];
  /** Raw stats before stages. */
  stats: Readonly<Record<StatKey, number>>;
  hp: number;
  status: MajorStatusId | null;
  stamina: number;
  staminaMax: number;
  moves: EquippedMove[];
  combos: PlayerCombo[];
  talents: ActiveTalent[];
  /** Expertise as fractions in [0, 0.3] (C8). */
  expertise: Partial<Record<TypeId, number>>;
  tags?: string[];
}

/** Who chooses for a slot: the player, an AI tier, or a scripted agent. */
export type ControllerId = string;

export interface SideSetup {
  trainerId?: TrainerId;
  classId?: ClassId;
  roster: BattleKindrel[];
  /** One controller per active slot (cooperative battles put two trainers on one side). */
  controllers: ControllerId[];
  callIds: CallId[];
  items?: Partial<Record<ItemId, number>>;
}

export interface BattleSetup {
  kind: BattleKind;
  format: BattleFormat;
  seed: number;
  sides: [SideSetup, SideSetup];
  environment: BattleEnvironment;
  rules: BattleRules;
}

/** One slot's action (C12). */
export type BattleAction =
  | { kind: 'move'; slot: SlotIndex; moveId: MoveId; target?: SlotRef }
  | { kind: 'combo'; slot: SlotIndex; comboId: ComboId; target?: SlotRef }
  | { kind: 'switch'; slot: SlotIndex; rosterIndex: number }
  | { kind: 'rest'; slot: SlotIndex }
  | { kind: 'strain'; slot: SlotIndex; target?: SlotRef }
  | { kind: 'item'; itemId: ItemId; target: SlotRef | number }
  | { kind: 'capture'; orbId: ItemId; target: SlotRef }
  | { kind: 'run' };

/** A side's sealed command for one turn: one action per active slot plus at most one Call. */
export interface TurnCommand {
  actions: BattleAction[];
  call?: { callId: CallId; target?: SlotRef; withdraw?: BattleAction };
}

export interface TurnRequest {
  side: SideId;
  turn: number;
  slots: SlotIndex[];
}

export interface ReplacementRequest {
  side: SideId;
  /** Slots to refill after a faint. */
  slots: SlotIndex[];
}

/** What anyone can see of a Kindrel on the field. */
export interface PublicKindrelView {
  uid: KindrelUid;
  formId: FormId;
  level: number;
  types: readonly TypeId[];
  /** HP per cent, an integer 0..100. */
  hpPct: number;
  /** Stamina per cent, an integer 0..100 (the visible bar). */
  staminaPct: number;
  status: MajorStatusId | null;
  volatiles: VolatileStatusId[];
  stages: Partial<Record<StageStat, number>>;
  /** The expertise bonus this Kindrel has against the viewer's active foe, as a fraction. */
  expertiseBonus: number;
  windup: boolean;
  revealedMoves: MoveId[];
  revealedTalents: TalentId[];
}

/** The viewer's own Kindrel: full information. */
export interface OwnKindrelView extends PublicKindrelView {
  kindrel: BattleKindrel;
  /** The roster index a switch or replacement names. */
  rosterIndex: number;
  /** Each equipped move's current stamina cost, escalation included. */
  moveCosts: { moveId: MoveId; cost: number }[];
}

export interface FieldView {
  weather: FieldWeather;
  terrain: TerrainId | null;
  turn: number;
  /** Side conditions per side, by effect kind, with turns left. */
  sideConditions: [Record<string, number>, Record<string, number>];
}

/** Scouting knowledge from earlier encounters; only what the trainer could have observed. */
export interface ScoutKnowledge {
  seenMoves: Partial<Record<FormId, MoveId[]>>;
}

/** C13: what an agent may legally know. Never contains the other side's command. */
export interface SideView {
  side: SideId;
  kind: BattleKind;
  format: BattleFormat;
  own: { active: (OwnKindrelView | null)[]; bench: OwnKindrelView[]; cp: number; callIds: CallId[] };
  foe: {
    active: (PublicKindrelView | null)[];
    revealedBench: PublicKindrelView[];
    rosterSize: number;
    cp: number;
  };
  field: FieldView;
  knowledge?: ScoutKnowledge;
}

/** A battle event; combat owns the kinds, the UI and the art play them. */
export interface BattleEvent {
  readonly kind: string;
  readonly [field: string]: unknown;
}

/** An AI or player agent (C12). `rng` is the agent's own stream, never a battle stream. */
export interface BattleAgent {
  readonly id: ControllerId;
  chooseTurn(view: SideView, req: TurnRequest, rng: Rng): TurnCommand;
  chooseReplacements(view: SideView, req: ReplacementRequest, rng: Rng): number[];
  observe?(events: readonly BattleEvent[]): void;
}

/** The expected outcome of one turn, without randomness (combat's `forecast`, C13). */
export interface ExpectedOutcome {
  /** Expected HP per cent lost, per side and slot. */
  hpLossPct: [number[], number[]];
  /** Probability that each slot faints this turn, per side and slot. */
  faintChance: [number[], number[]];
}
export type Forecast = (view: SideView, commands: readonly [TurnCommand, TurnCommand]) => ExpectedOutcome;

/** A Call (C14): combat's shape plus the formats it is legal in. */
export interface CallDef {
  id: CallId;
  name: string;
  cpCost: number;
  timing: 'command' | 'reaction';
  target: Target;
  formats: BattleFormat[];
  trigger?: TriggerSpec;
  effects: EffectSpec[];
}

export type EndReason = 'allFainted' | 'run' | 'capture' | 'turnLimit' | 'objective';

/** One move use, with the target's level (mastery uses level ratios). */
export interface MoveUse {
  moveId: MoveId;
  targetLevel: number;
}

/** Damage exchanged with one foe; expertise accrues when both directions are non-zero. */
export interface DamagePair {
  foeUid: KindrelUid;
  foeFormId: FormId;
  foeTypes: readonly TypeId[];
  foeLevel: number;
  dealt: number;
  taken: number;
  turnsFaced: number;
}

/** Per-Kindrel report (C11): feeds XP, EP, expertise, mastery and the lifetime record. */
export interface KindrelBattleReport {
  uid: KindrelUid;
  side: SideId;
  /** Turns on the field in which it acted. */
  actedTurns: number;
  turnsActive: number;
  pairs: DamagePair[];
  moveUses: MoveUse[];
  comboUses: { comboId: ComboId; count: number }[];
  kos: number;
  fainted: boolean;
  finalHp: number;
  finalStatus: MajorStatusId | null;
  finalStamina: number;
}

export interface SideReport {
  callsUsed: CallId[];
  cpSpent: number;
  switches: number;
}

export interface ReplacementLogEntry {
  turn: number;
  side: SideId;
  slot: number;
  rosterIndex: number;
}

/** C11: the one battle result (replaces the progression draft's summary). */
export interface BattleResult {
  kind: BattleKind;
  format: BattleFormat;
  winner: SideId | 'draw';
  endReason: EndReason;
  turns: number;
  seed: number;
  commandLog: [TurnCommand, TurnCommand][];
  /** Replacements after fainting, in the order they happened; with `commandLog` and the seed, a battle replays exactly. */
  replacementLog: ReplacementLogEntry[];
  perKindrel: KindrelBattleReport[];
  perSide: [SideReport, SideReport];
  /** Set when the player captured the wild foe. */
  captured?: { formId: FormId; level: number; orbId: ItemId };
}

/** The catalog data a battle reads; the engine receives it as a parameter (a subset of `ContentDb`). */
export interface BattleData {
  moves: ReadonlyMap<MoveId, MoveDef>;
  combos: ReadonlyMap<ComboId, ComboDef>;
  calls: ReadonlyMap<CallId, CallDef>;
  typeChart: TypeChart;
}

/** The synchronous engine entry point. */
export type RunBattle = (
  setup: BattleSetup,
  agents: readonly [BattleAgent, BattleAgent],
  data: BattleData,
) => BattleResult;
/** The game-level launcher: request in, result out (asynchronous because it plays the scene). */
export type StartBattle = (request: BattleRequest) => Promise<BattleResult>;
