/**
 * The playable slice's game model (track I4), without Phaser, so the loop runs headless in
 * tests (`tests/sim/slice`) exactly as the browser plays it.
 *
 * It holds one `SaveGame` (the save envelope's live data) and wires the real systems to it:
 * - the starter and every caught Kindrel come from progression's `createKindrel` /
 *   `capturedKindrel` (track T8), on the stand-in form catalog (./catalog);
 * - battles are set up by the battle launcher (T13, `buildBattleSetup`); wild foes play the
 *   AI's Wild tier, trainers the tier T10's scaling table gives (`buildNpcTeam`) for the
 *   slice's difficulty (T15, `createAiAgent`);
 * - after a battle, progression's `applyBattle` grants XP and keeps HP, a capture joins the
 *   party (or storage when the party is full), and a trainer battle is reported through T19's
 *   settle hub (`trainerOutcome`) to T28's economy: the prize on a win, the same amount lost
 *   on a loss, never below 0;
 * - healing (a healer, or items from the bag at any time outside battle; owner rule M1d).
 */
import { STORY_LEGENDARY_TRAINER_DEFS } from '../../../content/endgame/storyLegendaries';
import type {
  BattleAgent,
  BattleData,
  BattleKindrel,
  BattleRequest,
  BattleResult,
  BattleSetup,
  SideSetup,
} from '../../contracts/battle';
import type { TrainerBattleOutcome } from '../../contracts/competition';
import type { ContentDb } from '../../contracts/content';
import type {
  AreaId,
  CallId,
  ClassId,
  ClueId,
  FormId,
  ItemId,
  KindrelUid,
  MoveId,
  RegionId,
  RivalId,
  TrainerId,
  TypeId,
} from '../../contracts/ids';
import type { Inventory, ItemDef } from '../../contracts/item';
import type { Kindrel } from '../../contracts/kindrel';
import type { SliceHandle } from '../../contracts/save';
import type { GlobalChapter, StoryState } from '../../contracts/story';
import { TALENT_ALLOWANCE } from '../../contracts/talent';
import {
  type AccomplishmentKind,
  type AccomplishmentLedger,
  atLeastDifficulty,
  DIFFICULTIES,
  type Difficulty,
  type TrainerDef,
} from '../../contracts/trainer';
import type { FlagState, WildEncounter, WorldState } from '../../contracts/world';
import { createAiAgent } from '../../engine/ai';
import type { BattleFeatureOptions } from '../../engine/battle/features';
import { createBattleSettledHub, trainerOutcome } from '../../engine/competition/settle';
import type { Settlement } from '../../engine/economy/settle';
import type { WalletState } from '../../engine/economy/wallet';
import { type CaptureKnowledge, capturedKindrel } from '../../engine/progression/capture/odds';
import { addEp, newFormsEp, newWalkTracker, type WalkTracker } from '../../engine/progression/ep/ep';
import { type EvoContext, eligibleEdges } from '../../engine/progression/evolution';
import { hasMetForm } from '../../engine/progression/history/history';
import { captureResolver } from '../../engine/progression/items/capture';
import { addItem, countOf, removeItem } from '../../engine/progression/items/inventory';
import { useHealingItem } from '../../engine/progression/items/use';
import {
  createKindrel,
  maxHpOf,
  readStoredKindrel,
  toBattleKindrel,
  writeStoredKindrel,
} from '../../engine/progression/kindrel';
import { storageSlice } from '../../engine/progression/kindrel/storageSlice';
import { applyBattle } from '../../engine/progression/pipeline/applyBattle';
import { combine32, createRng, fnv1a32 } from '../../engine/rng';
import {
  createSaveSystem,
  mintKindrelUid,
  type SaveGame,
  type SaveStorage,
  type SaveSystem,
} from '../../engine/save';
import { buildNpcTeam } from '../../engine/trainers';
import {
  type ClassSwitchMoment,
  captureCapability,
  captureClassBonus,
  extraTier4Of,
  type SecondaryGrant,
} from '../../engine/trainers/classes';
import { recordAccomplishment, trainerRank } from '../../engine/trainers/ledger';
import type { EvoPlace } from '../../engine/world/encounters';
import { initialWorldState, isTrainerDefeated, playerLookOf, regionBand } from '../../engine/world/travel';
import { titledName } from '../battle/describe';
import { battleDataFrom, buildBattleSetup } from '../battle/launcher';
import { difficultyFlag, difficultyFlags, difficultyFlagsMatch } from '../campaign/difficultyFlags';
import { crestsOf, hallDef, hallParty } from '../campaign/halls';
import {
  allRegionStarterForms,
  allRegionTrainers,
  hallOfTrainer,
  REGION_STARTER_LEVEL,
  regionStarters,
  teamSizeDeps,
} from '../campaign/regions';
import { CHAMPIONSHIP_SLICE } from '../competition/championshipSlice';
import { PRESETS_SLICE } from '../competition/presetsSlice';
import { careerTrainerDef, recordRivalBattle, withRivalCareer } from '../competition/rivalCareer';
import { RIVALS_SLICE } from '../competition/rivalsSlice';
import { createEconomyService, type EconomyService } from '../economy';
import { WALLET_SLICE } from '../economy/walletSlice';
import { ENDGAME_SLICE } from '../endgame/endgameSlice';
import {
  classLockReason,
  enhancedCallsOf,
  isPlayerClasses,
  NO_CLASSES,
  PlayerClassError,
  type PlayerClasses,
  secondaryGrantOf,
  switchMoment,
  tier4Owned,
  withPrimary,
  withSecondary,
} from '../trainer/playerClass';
import { FLAGS_SLICE } from '../world/flagsSlice';
import { WORLD_SLICE } from '../world/worldSlice';
import { recordBattleAccomplishments } from './accomplish';
import { formName, sliceDb } from './catalog';
import { equipLearned, type GrowthEntry, growthReport } from './growth';
import { PLAYER_SLICE, type PlayerProfile, profileOf } from './profile';
import { decodeParty, encodeParty, INVENTORY_SLICE, PARTY_MAX, PARTY_SLICE, STORY_SLICE } from './slices';
import { SLICE_TRAINERS, STARTER_FLAG } from './world';

/**
 * The difficulty a game without a chosen one plays on (track NEWGAME: the player picks it at new
 * game and in Options; `SliceGame.difficulty()` reads the save).
 */
export const SLICE_DIFFICULTY: Difficulty = 'normal';
/** The save slot the slice uses (one slot until T20's save screens). */
export const SLICE_SAVE_SLOT = 1;
/** The build's version string in the save envelope. */
export const SLICE_GAME_VERSION = '0.0.1-slice';
/** Where a new game starts: the campus green, facing the travel desk. */
export const NEW_GAME_POSITION = { areaId: 'campus' as AreaId, x: 17, y: 16, facing: 'up' as const };
/**
 * The old campus trio (stage-1 stand-ins of three types). Since owner direction v0.63 each
 * region offers its own three (`regionStarters`); this trio stays only for old saves (their
 * campus partner), test starts (`&partner=`) and the title art.
 */
export const STARTER_FORMS: readonly FormId[] = ['brimbub', 'dripseed', 'puffwick'] as FormId[];
export const STARTER_LEVEL = REGION_STARTER_LEVEL;
/** Set once a region's first partner is chosen (owner direction v0.63). */
export function regionStarterFlag(regionId: RegionId | string): string {
  return `${regionId}-starter-chosen`;
}
/** What a new game's bag holds (placeholder amounts; the shop screens are T20's). */
export const STARTING_ITEMS: Readonly<Record<string, number>> = {
  'field-orb': 5,
  'mending-salve': 3,
  'rekindle-spark': 1,
};
/**
 * The player's Calls (GDD §18: all eight). Track CLASS added Brace, Disrupt and Recover; track
 * gap-combos added Coordinate (2 CP, doubles only: the cooperative combo, GDD v0.59).
 */
export const PLAYER_CALLS: readonly CallId[] = [
  'analyse',
  'focus',
  'rally',
  'withdraw',
  // Track CLASS.
  'brace',
  'disrupt',
  'recover',
  // Track gap-combos.
  'coordinate',
] as CallId[];
/**
 * The capture level ceiling where no level band applies (no penalty); otherwise trainer
 * progression supplies it (`SliceGame.captureTrainer`, track CLASS).
 */
export const SLICE_TRAINER_CAPABILITY = 1000;
/** The longest nickname (characters). */
export const NICKNAME_MAX = 12;
/** The flag holding the battle counter (seeds every battle). */
const BATTLE_COUNTER = 'slice-battles';

/** Set once `settleFirstRegion` has recorded the first region booked (track STORY1). */
export const FIRST_REGION_FLAG = 'story-first-region-settled';

/** Set once the first partner is chosen (defined with the slice's trainer scripts, which read it). */
export { STARTER_FLAG } from './world';
/** What the player hears when a battle would start before a partner has chosen them. */
export const NO_PARTNER_LINE =
  'The wild Kindrels watch you from the grass, but none will battle someone with no partner yet.';
/** The player's trainer id in capture records and battles. */
export const PLAYER_ID = 'player' as TrainerId;

export const SLICE_SLICES = [
  WORLD_SLICE,
  FLAGS_SLICE,
  WALLET_SLICE,
  PARTY_SLICE,
  INVENTORY_SLICE,
  storageSlice,
  ENDGAME_SLICE,
  STORY_SLICE,
  // Track I6: the regional championships' machine state (T19; additive, old saves load empty).
  CHAMPIONSHIP_SLICE,
  // Track I7's rivals (T19's slice; additive, old saves load with no rivals).
  RIVALS_SLICE,
  // Track CHAMP: the expedition and championship team presets (§3 v0.49; additive).
  PRESETS_SLICE,
  // Track NEWGAME: the trainer slice with the player's name, difficulty and play time (additive:
  // an old save loads with the default profile and is offered a name once).
  PLAYER_SLICE,
] as const;

export function createSliceSaveSystem(storage: SaveStorage): SaveSystem {
  return createSaveSystem({
    storage,
    slices: [...SLICE_SLICES],
    gameVersion: SLICE_GAME_VERSION,
  });
}

/** A battle ready for the view (or a headless driver). */
export interface PreparedBattle {
  request: BattleRequest;
  setup: BattleSetup;
  data: BattleData;
  features: BattleFeatureOptions;
  /** A fresh foe agent (the driver replays, so it needs a new one each time). */
  foe: () => BattleAgent;
  /**
   * A cooperative battle's partner (§17 v0.35; track ENDGAME): a fresh agent for the side-0
   * slots its controller owns. Absent in every other battle.
   */
  ally?: () => BattleAgent;
  items: ReadonlyMap<ItemId, ItemDef>;
  trainerName: string;
  nameOfForm(id: FormId): string;
}

export type BattleEnd = 'won' | 'lost' | 'caught' | 'fled';

export interface AfterBattle {
  end: BattleEnd;
  /** The caught Kindrel, where it went, and whether it is the first of its form (a new catalog entry). */
  caught?: { kindrel: Kindrel; to: 'party' | 'storage'; first: boolean };
  /** XP, levels, moves and evolution readiness per party Kindrel (track UX-W2), for the battle view. */
  growth: GrowthEntry[];
  /** Set for trainer battles: what the economy did. */
  settlement?: Settlement;
  /** Lines for the player, in order. */
  lines: string[];
  /**
   * A wild form seen for the first time (track EVO, design document §12 v0.51): exploration EP
   * (`EXPLORATION_EP.newForm`) went to every party Kindrel.
   */
  firstSighting?: { formId: FormId; ep: number; readyNow: KindrelUid[] };
}

export interface SliceGameOptions {
  /** Wall-clock milliseconds for capture records (the game layer's clock). */
  now?: () => number;
  db?: ContentDb;
}

/**
 * The content database the running game plays on: the catalog, every trainer the content holds,
 * the slice's, every region's and the story legendaries'. `SliceGame.trainer` looks ids up here
 * (plus a championship's generated entrants, registered at run time).
 */
export function gameDb(): ContentDb {
  return sliceDb([...SLICE_TRAINERS, ...allRegionTrainers(), ...STORY_LEGENDARY_TRAINER_DEFS]);
}

/** A hall trainer's team keeps the hall's type when the first leg cuts it (track curve1). */
function keepTypeOf(id: TrainerId): { keepType?: TypeId } {
  const identity = hallOfTrainer(id)?.identity;
  return identity !== undefined ? { keepType: identity } : {};
}

export class SliceGame {
  readonly db: ContentDb;
  readonly data: BattleData;
  readonly world: SliceHandle<WorldState>;
  readonly flags: SliceHandle<FlagState>;
  readonly wallet: SliceHandle<WalletState>;
  readonly economy: EconomyService;
  /** T19's settle hub; the economy subscribes to it. */
  readonly settled = createBattleSettledHub();
  /** The walking-EP tracker (track EVO), kept in the trainer slice's `explore` field. */
  readonly walk: { get(): WalkTracker; set(t: WalkTracker): void };
  private readonly now: () => number;
  private readonly partyH;
  private readonly invH;
  private readonly storageH;
  private readonly storyH;
  private readonly playerH;
  /** When this session's play time started counting (the game layer's clock, ms). */
  private sessionStart: number;
  /** The last settlement the economy reported (read by `afterBattle`). */
  private lastSettlement: Settlement | null = null;

  constructor(
    readonly save: SaveGame,
    readonly system: SaveSystem,
    o: SliceGameOptions = {},
  ) {
    this.db = o.db ?? gameDb();
    this.data = battleDataFrom(this.db);
    this.now = o.now ?? (() => 0);
    this.world = system.handle(save, WORLD_SLICE);
    this.flags = system.handle(save, FLAGS_SLICE);
    this.wallet = system.handle(save, WALLET_SLICE);
    this.partyH = system.handle(save, PARTY_SLICE);
    this.invH = system.handle(save, INVENTORY_SLICE);
    this.storageH = system.handle(save, storageSlice);
    this.storyH = system.handle(save, STORY_SLICE);
    this.playerH = system.handle(save, PLAYER_SLICE);
    this.walk = {
      get: () => this.playerH.get().explore ?? newWalkTracker(),
      set: (t) => this.playerH.set({ ...this.playerH.get(), explore: t }),
    };
    this.sessionStart = this.now();
    this.economy = createEconomyService(this.wallet, () => ({
      k: this.k(),
      difficulty: this.difficulty(),
    }));
    this.settled.onBattleSettled((o: TrainerBattleOutcome) => {
      this.lastSettlement = this.economy.onBattleSettled(o);
    });
  }

  /** A new game in memory: the campus start, the starting bag, no Kindrels yet. */
  static create(system: SaveSystem, seed: number, o: SliceGameOptions = {}): SliceGame {
    const save = system.newGame(seed);
    const g = new SliceGame(save, system, o);
    g.world.set({
      ...initialWorldState(NEW_GAME_POSITION),
      respawn: NEW_GAME_POSITION.areaId,
    });
    let items: Inventory = {};
    for (const [id, n] of Object.entries(STARTING_ITEMS)) items = addItem(items, id as ItemId, n);
    g.invH.set({ items, active: [] });
    return g;
  }

  // ---- State -------------------------------------------------------------------------------

  party(): Kindrel[] {
    return decodeParty(this.partyH.get());
  }

  setParty(party: readonly Kindrel[]): void {
    this.noteEvolutions(this.party(), party);
    this.partyH.set(encodeParty(party.slice(0, PARTY_MAX)));
  }

  stored(): Kindrel[] {
    return this.storageH.get().kindrels.map(readStoredKindrel);
  }

  /** Replaces the stored collection (the menu's Storage screen, UX-W1). */
  setStored(list: readonly Kindrel[]): void {
    this.noteEvolutions(this.stored(), list);
    this.storageH.set({ kindrels: list.map(writeStoredKindrel) });
  }

  items(): Inventory {
    return { ...this.invH.get().items };
  }

  setItems(items: Inventory): void {
    this.invH.set({ ...this.invH.get(), items: { ...items } });
  }

  activeItems(): ItemId[] {
    return [...this.invH.get().active];
  }

  setActive(ids: Iterable<ItemId>): void {
    this.invH.set({ ...this.invH.get(), active: [...new Set(ids)].sort() });
  }

  /** The player's look preset id (world slice v3; chosen at new game). */
  playerLook(): string {
    return playerLookOf(this.world.get());
  }

  setPlayerLook(id: string): void {
    this.world.set({ ...this.world.get(), playerLook: id });
  }

  // ---- Profile (track NEWGAME) -------------------------------------------------------------

  /** The player's profile (a copy; play time as last saved). */
  profile(): PlayerProfile {
    return profileOf(this.playerH.get());
  }

  private setProfile(patch: Partial<PlayerProfile>): void {
    const t = this.playerH.get();
    this.playerH.set({ ...t, profile: { ...profileOf(t), ...patch } });
  }

  /** The player's name ("Traveller" until one is chosen). */
  playerName(): string {
    return this.profile().name;
  }

  /** Sets the chosen name (trimmed; the caller has checked it with `nameProblem`). */
  setPlayerName(name: string): void {
    this.setProfile({ name: name.trim(), named: true });
  }

  /** True for an old save whose name is the default nobody chose. */
  needsName(): boolean {
    return !this.profile().named;
  }

  /** The difficulty now: the save's (GDD R01: chosen at new game, changeable outside battle). */
  difficulty(): Difficulty {
    return this.profile().difficulty;
  }

  /**
   * Changes the difficulty (outside battle; scaling reads it when a battle is built). The
   * `difficulty-<d>` flags follow, so difficulty-only trainers (v0.76) appear or step away at once.
   */
  setDifficulty(d: Difficulty): void {
    this.setProfile({ difficulty: d });
    this.syncDifficultyFlags();
  }

  /**
   * Mirrors the difficulty into the `difficulty-<d>` flags when they differ (v0.76). On Casual and
   * Normal with no difficulty flag set, nothing is written: a missing flag reads false, which
   * already hides every difficulty-only trainer, so such a save stays as it was.
   */
  syncDifficultyFlags(): void {
    const d = this.difficulty();
    const flags = this.flags.get();
    if (difficultyFlagsMatch(flags, d)) return;
    if (!atLeastDifficulty(d, 'hard') && !DIFFICULTIES.some((x) => flags[difficultyFlag(x)])) return;
    this.flags.set({ ...flags, ...difficultyFlags(d) });
  }

  /** Play time in seconds: the saved total plus this session's. */
  playSeconds(): number {
    return this.profile().playSeconds + Math.max(0, Math.floor((this.now() - this.sessionStart) / 1000));
  }

  marks(): number {
    return this.wallet.get().marks;
  }

  hasStarter(): boolean {
    return this.flags.get()[STARTER_FLAG as never] === true;
  }

  /**
   * Why no battle can start now, or null: before a partner has chosen the player the party is
   * empty, and wild grass and trainers leave them be (story bible §3, chapter 0).
   */
  battleBlocked(): string | null {
    return this.party().length === 0 ? NO_PARTNER_LINE : null;
  }

  // ---- Story -------------------------------------------------------------------------------

  /** The story slice (a copy). */
  story(): StoryState {
    return structuredClone(this.storyH.get());
  }

  /** `story.clue`: records a clue once. */
  addClue(id: ClueId): void {
    const s = this.storyH.get();
    if (!s.clues.includes(id)) this.storyH.set({ ...s, clues: [...s.clues, id] });
  }

  /** `story.regard`: moves a rival's regard by `delta`. */
  addRegard(rival: RivalId, delta: number): void {
    const s = this.storyH.get();
    const regard = {
      ...s.rivalRegard,
      [rival]: (s.rivalRegard[rival] ?? 0) + delta,
    };
    this.storyH.set({ ...s, rivalRegard: regard });
  }

  /** Records a global chapter as seen (once). */
  markChapterSeen(chapter: GlobalChapter): void {
    const s = this.storyH.get();
    if (!s.chaptersSeen.includes(chapter))
      this.storyH.set({ ...s, chaptersSeen: [...s.chaptersSeen, chapter] });
  }

  /** Completed regions when the current region was entered (0 on the first expedition). */
  k(): number {
    const r = this.world.get().activeRegion;
    return (r && this.world.get().regions[r]?.completedAtEntry) || 0;
  }

  /**
   * Sets a flag in place: the world's script engine holds the same flags object and writes it
   * back on save, so a copy here would be overwritten.
   */
  private setFlag(id: string, v: boolean | number): void {
    const f = this.flags.get() as Record<string, boolean | number>;
    f[id] = v;
    this.flags.set(f as FlagState);
  }

  /** The next battle's seed (the battle counter advances; public for I7's endgame battles). */
  nextBattleSeed(): number {
    const n = Number(this.flags.get()[BATTLE_COUNTER as never] ?? 0) + 1;
    this.setFlag(BATTLE_COUNTER, n);
    return combine32(this.save.seed, n) >>> 0;
  }

  /** A fresh Kindrel uid, fixed by the save seed and `label` (public for I7's endgame). */
  mintUid(label: string): KindrelUid {
    const taken = new Set<string>([...this.party(), ...this.stored()].map((k) => k.uid));
    return mintKindrelUid(createRng(combine32(this.save.seed, fnv1a32(label))).fork('uid'), taken);
  }

  // ---- Starter -----------------------------------------------------------------------------

  /**
   * The region's first partner (owner direction v0.63: every region offers its own three, track
   * STARTERS-CORE). It is recorded as caught in `regionId` (GDD §3), so it may battle in that
   * region's halls. A full party sends it to storage. One per region.
   */
  chooseStarter(formId: FormId, regionId?: RegionId): Kindrel & { to: 'party' | 'storage' } {
    const region = regionId ?? this.world.get().activeRegion ?? ('tidewater' as RegionId);
    if (this.hasRegionStarter(region)) throw new Error(`the ${region} starter is already chosen`);
    const offer = regionStarters(region);
    // The region's own three; any region's (or the old trio) for test starts and old saves.
    if (
      !offer.choices.includes(formId) &&
      !STARTER_FORMS.includes(formId) &&
      !allRegionStarterForms().includes(formId)
    )
      throw new Error(`not a ${region} starter: ${formId}`);
    const level = offer.level;
    const k = createKindrel(
      {
        uid: this.mintUid(`starter:${region}:${formId}`),
        formId,
        level,
        capture: {
          method: 'starter',
          regionId: region,
          gameDay: this.world.get().gameDay,
          realTime: this.now(),
          level,
          formId,
          originalTrainer: PLAYER_ID,
        },
      },
      this.db,
    );
    const party = this.party();
    const to = party.length < PARTY_MAX ? 'party' : 'storage';
    if (to === 'party') this.setParty([...party, k]);
    else this.storageH.set({ kindrels: [...this.storageH.get().kindrels, writeStoredKindrel(k)] });
    this.setFlag(STARTER_FLAG, true);
    this.setFlag(regionStarterFlag(region), true);
    return { ...k, to };
  }

  /** True once the player has taken this region's first partner. */
  hasRegionStarter(regionId: RegionId | string): boolean {
    return this.flags.get()[regionStarterFlag(regionId) as never] === true;
  }

  /**
   * Records the first region booked as the region every Kindrel met on campus was caught in
   * (owner question m1: the starter counts as caught in the first region entered; track STORY1
   * gives the partner on campus, before any region). Runs once, on the first booking.
   */
  settleFirstRegion(regionId: RegionId): void {
    if (this.flags.get()[FIRST_REGION_FLAG as never] === true) return;
    const settle = (k: Kindrel): Kindrel =>
      k.capture.regionId === regionId ? k : { ...k, capture: { ...k.capture, regionId } };
    this.setParty(this.party().map(settle));
    // Only the party: nothing met on campus can be in storage (the party holds eight).
    this.setFlag(FIRST_REGION_FLAG, true);
  }

  // ---- Battles -----------------------------------------------------------------------------

  private bag(): Partial<Record<ItemId, number>> {
    const out: Partial<Record<ItemId, number>> = {};
    for (const [id, n] of Object.entries(this.items()) as [ItemId, number][]) {
      const kind = this.db.items.get(id)?.kind;
      if (n > 0 && (kind === 'healing' || kind === 'orb')) out[id] = n;
    }
    return out;
  }

  private roster(request?: BattleRequest): BattleKindrel[] {
    return this.battleParty(request).map((k) => toBattleKindrel(k, this.db));
  }

  /**
   * The Kindrels that battle: the party, or for a hall battle the hall party (track I6: only
   * Kindrels caught in the hall's region, `../campaign/halls`).
   */
  battleParty(request?: BattleRequest): Kindrel[] {
    const id = request?.trainerIds?.[0];
    const hall = request?.kind === 'hall' && id ? hallOfTrainer(id) : undefined;
    const def = hall ? hallDef(hall.id) : undefined;
    return def ? hallParty(def, this.party()) : this.party();
  }

  /**
   * Adds a trainer the content does not hold (a championship's generated entrants, built from
   * the saved entrant specs; track I6). Replaces one with the same id.
   */
  registerTrainer(def: TrainerDef): void {
    (this.db.trainers as Map<TrainerId, TrainerDef>).set(def.id, def);
  }

  trainer(id: TrainerId | string): TrainerDef {
    const t = this.db.trainers.get(id as TrainerId);
    if (!t) throw new Error(`unknown trainer "${id}"`);
    return t;
  }

  private trainerSide(
    id: TrainerId,
    controller = `npc:${id}`,
  ): {
    side: SideSetup;
    agent: () => BattleAgent;
  } {
    // A persistent rival fields its career roster and expertise (track CHAMP).
    const def = careerTrainerDef(this, this.trainer(id));
    const regionId = def.regionId === 'global' ? undefined : def.regionId;
    const band = regionId ? this.world.get().regions[regionId]?.band : undefined;
    const built = buildNpcTeam(
      def,
      {
        k: this.k(),
        difficulty: this.difficulty(),
        saveSeed: this.save.seed,
        ...(band ? { band } : {}),
      },
      // Owner decision v0.76: a hall master fields its hall's size on this difficulty.
      { db: this.db, ...keepTypeOf(id), ...teamSizeDeps(id, this.difficulty()) },
    );
    const team = withRivalCareer(this, def, built);
    const side: SideSetup = {
      trainerId: id,
      roster: team.kindrels.map((k) => toBattleKindrel(k, this.db)),
      controllers: [controller],
      callIds: team.callIds,
      items: team.items,
      ...(team.cpBonus ? { cpBonus: team.cpBonus } : {}),
      ...(team.classId !== undefined ? { classId: team.classId } : {}),
    };
    const agent = () =>
      createAiAgent(controller, {
        tier: team.aiTier,
        data: this.data,
        profile: def.aiProfile,
        ...(def.plan ? { plan: def.plan } : {}),
        forms: this.db.forms,
      });
    return { side, agent };
  }

  /**
   * True in the first region's first leg: k = 0 and no crest of the active region won yet (v0.70:
   * active participants keep the full XP share there, `activeXpShare`).
   */
  inFirstLeg(): boolean {
    const region = this.world.get().activeRegion;
    return this.k() === 0 && (!region || crestsOf(this.flags.get(), region).length === 0);
  }

  /**
   * The highest level in a trainer's team as this save would field it now (track NO-GRIND: the
   * hall grade compares the hall team with the master's ace).
   */
  trainerTeamTop(id: TrainerId | string): number {
    const { side } = this.trainerSide(id as TrainerId);
    return Math.max(0, ...side.roster.map((k) => k.level));
  }

  /**
   * A trainer's team as this save would field it now: how many Kindrels and their types (track
   * FIX-GUIDANCE: the hall lobby names the master's team size and main type).
   */
  trainerTeam(id: TrainerId | string): { size: number; types: TypeId[][] } {
    const { side } = this.trainerSide(id as TrainerId);
    return { size: side.roster.length, types: side.roster.map((k) => [...k.types]) };
  }

  /** Sets up the battle a world request asks for. */
  prepare(request: BattleRequest): PreparedBattle {
    if (this.battleParty(request).every((k) => k.hp <= 0)) throw new Error('no Kindrel can battle');
    let foe: () => BattleAgent = () =>
      createAiAgent('wild', { tier: 0, data: this.data, forms: this.db.forms });
    let trainerName = '';
    let ally: (() => BattleAgent) | undefined;
    const setup = buildBattleSetup(request, {
      seed: this.nextBattleSeed(),
      player: {
        trainerId: PLAYER_ID,
        roster: this.roster(request),
        callIds: [...PLAYER_CALLS],
        items: this.bag(),
        // Track CLASS: the player's classes act in battle (passives and enhanced Calls).
        ...this.battleClasses(),
      },
      trainerSide: (id) => {
        // A cooperative battle's partner (§17 v0.35): its own controller on the player's side.
        if (id === request.allyTrainerId) {
          const a = this.trainerSide(id, `ally:${id}`);
          ally = a.agent;
          return a.side;
        }
        const t = this.trainerSide(id);
        foe = t.agent;
        const def = this.trainer(id);
        trainerName = titledName(def);
        return t.side;
      },
      wildSide: (enc) => ({
        roster: [toBattleKindrel(this.wildKindrel(enc), this.db)],
        controllers: ['wild'],
        callIds: [],
      }),
      classes: this.db.classes,
    });
    const enc = request.wild;
    const features: BattleFeatureOptions = {
      items: this.db.items,
      ...(enc
        ? {
            capture: captureResolver(this.db.items, enc, {
              resistanceOf: (t) => this.db.forms.get(t.formId)?.captureResistance ?? 50,
              ...this.captureTrainer(),
            }),
          }
        : {}),
    };
    return {
      request,
      setup,
      data: this.data,
      features,
      foe,
      ...(ally ? { ally } : {}),
      items: this.db.items,
      trainerName,
      nameOfForm: (id) => formName(this.db, id),
    };
  }

  /** The wild Kindrel an encounter meets (its uid is fixed by the battle seed). */
  private wildKindrel(enc: WildEncounter): Kindrel {
    return createKindrel(
      {
        uid: this.mintUid(`wild:${this.flags.get()[BATTLE_COUNTER as never] ?? 0}`),
        formId: enc.formId,
        level: enc.level,
        capture: {
          method: 'beam',
          regionId: enc.regionId,
          gameDay: 0,
          realTime: 0,
          level: enc.level,
          formId: enc.formId,
          originalTrainer: 'wild' as TrainerId,
        },
      },
      this.db,
    );
  }

  /** Items the player's side used up (healing items and orbs, thrown or not). */
  private usedItems(result: BattleResult): Inventory {
    let used: Inventory = {};
    for (const [cmd] of result.commandLog)
      for (const a of cmd.actions) {
        if (a.kind === 'item') used = addItem(used, a.itemId);
        else if (a.kind === 'capture') used = addItem(used, a.orbId);
      }
    return used;
  }

  /** Applies a finished battle: bag, XP and HP, a capture, and the trainer settlement. */
  afterBattle(prepared: PreparedBattle, result: BattleResult): AfterBattle {
    const { request } = prepared;
    const lines: string[] = [];
    let items = this.items();
    for (const [id, n] of Object.entries(this.usedItems(result)) as [ItemId, number][])
      items = removeItem(items, id, Math.min(n, countOf(items, id)));
    this.setItems(items);

    const regionId = (request.wild?.regionId ??
      this.world.get().activeRegion ??
      ('tidewater' as RegionId)) as RegionId;
    const before = this.party();
    // A wild form no Kindrel of the player's has met, caught or been before (the Catalog's "seen").
    const sighted =
      request.kind === 'wild' && request.wild && !this.hasSeenForm(request.wild.formId)
        ? request.wild.formId
        : null;
    const progress = applyBattle(before, result, this.db, {
      side: 0,
      regionId,
      gameDay: this.world.get().gameDay,
      evo: this.evoContext(),
      firstLeg: this.inFirstLeg(),
    });
    // Level-up moves join the library; one the Kindrel can use fills a free slot (UX-W2 D2).
    const equipped = new Map<KindrelUid, Set<MoveId>>();
    const party = progress.party.map((k) => {
      const learned = progress.report.find((r) => r.uid === k.uid)?.movesLearned ?? [];
      const e = equipLearned(k, learned, this.db);
      equipped.set(k.uid, e.equipped);
      return e.kindrel;
    });
    this.setParty(party);
    // Levels, stats and moves show in the battle view (UX-W2), not as lines after it.
    const growth = growthReport(before, party, progress.report, this.db, equipped);

    const out: AfterBattle = { end: 'won', lines, growth };
    if (result.captured && request.wild) {
      const enc = request.wild;
      const k = capturedKindrel(
        { ...enc, level: result.captured.level },
        {
          uid: this.mintUid(`caught:${result.seed}`),
          orbId: result.captured.orbId,
          originalTrainer: PLAYER_ID,
          gameDay: this.world.get().gameDay,
          realTime: this.now(),
        },
        this.db,
      );
      const party = this.party();
      const first = ![...party, ...this.stored()].some((o) => o.formId === k.formId);
      const to = party.length < PARTY_MAX ? 'party' : 'storage';
      if (to === 'party') this.setParty([...party, k]);
      else
        this.storageH.set({
          kindrels: [...this.storageH.get().kindrels, writeStoredKindrel(k)],
        });
      out.end = 'caught';
      out.caught = { kindrel: k, to, first };
      lines.unshift(
        `Caught ${formName(this.db, k.formId)}!${to === 'storage' ? ' Your party is full, so it went to storage.' : ''}`,
      );
    } else if (result.endReason === 'run') out.end = 'fled';
    else out.end = result.winner === 0 ? 'won' : 'lost';

    if (sighted && this.hasStarter()) {
      const ep = newFormsEp(1);
      out.firstSighting = { formId: sighted, ep, readyNow: this.gainExplorationEp(ep) };
    }

    const trainerId = request.trainerIds?.[0];
    // Track CLASS: halls, wins, upsets, captures and hidden habitats join the ledger.
    recordBattleAccomplishments(
      this,
      prepared,
      result,
      out,
      trainerId !== undefined && this.isTrainerDefeated(trainerId),
    );
    if (request.kind !== 'wild' && trainerId !== undefined) {
      // A rival keeps what the battle taught it (track CHAMP; §6 v0.20).
      recordRivalBattle(this, this.trainer(trainerId), result);
      this.lastSettlement = null;
      this.settled.settle(trainerOutcome(this.trainer(trainerId), out.end === 'won', request.kind));
      const s = this.lastSettlement as Settlement | null;
      if (s) {
        out.settlement = s;
        if (s.delta > 0) lines.push(`You received ${s.delta} marks.`);
      }
    } else if (request.kind === 'wild' && out.end === 'won') {
      // A won wild battle pays a little (integrator ruling curve1, provisional), so a player
      // out of orbs and marks can earn the next orb.
      this.lastSettlement = null;
      const region = this.world.get().activeRegion;
      this.settled.settle({
        trainerId: 'wild' as TrainerId,
        role: 'route',
        won: true,
        prizeKey: '',
        regionId: region ?? 'world',
        kind: 'wild',
      });
      const s = this.lastSettlement as Settlement | null;
      if (s && s.delta > 0) {
        out.settlement = s;
        lines.push(`You found ${s.delta} marks.`);
      }
    }
    if (out.end === 'lost') {
      this.healAll();
      // One line says what the loss cost and where the player goes (track FIX1). It names the
      // loss plainly: "getting away" after a defeat read wrong (speedrun-g bug 8, PERFBAL).
      const lostMarks = Math.max(0, -(out.settlement?.delta ?? 0));
      lines.push(
        lostMarks > 0
          ? `Your team is worn out. You lose ${lostMarks} mark${lostMarks === 1 ? '' : 's'} and hurry back to the mending house.`
          : 'Your team is worn out. You hurry back to the mending house.',
      );
    } else if (out.end === 'won' && trainerId !== undefined) {
      // A hall's steward patches the team up after each junior trainer (track curve1: the hall's
      // trainers were fought back to back with no way to heal, which walled first-time players).
      const hall = hallOfTrainer(trainerId);
      if (hall && hall.hallMasterId !== trainerId) {
        this.healAll();
        lines.push('The hall steward patches up your team.');
      }
    }
    return out;
  }

  // ---- Growth and evolution (track UX-W2) -----------------------------------------------------

  /**
   * Where evolution is checked: the bag (catalysts). The evolution screen's model checks the
   * same context, so an offer after a battle is always one the screen can take.
   */
  evoContext(): EvoContext {
    const place = this.placeOf?.() ?? null;
    return { ...(place ?? {}), inventory: this.items() };
  }

  /** Where the player stands (track EVO): the world sets it once its systems exist. */
  private placeOf: (() => EvoPlace | null) | null = null;

  /** Tells the game where the player stands, so habitat and weather evolutions can trigger. */
  setPlace(f: (() => EvoPlace | null) | null): void {
    this.placeOf = f;
  }

  /** The party's uids that may evolve here and now (EP and every condition). */
  evolvableNow(): KindrelUid[] {
    const ctx = this.evoContext();
    return this.party()
      .filter((k) => eligibleEdges(k, this.db, ctx).length > 0)
      .map((k) => k.uid);
  }

  /**
   * Exploration EP (design document §12 v0.51; track EVO): every party Kindrel gains `ep`.
   * Returns the Kindrels that could not evolve here before the gain and can now.
   */
  gainExplorationEp(ep: number): KindrelUid[] {
    if (!(ep > 0)) return [];
    const party = this.party();
    if (party.length === 0) return [];
    const before = new Set(this.evolvableNow());
    this.setParty(party.map((k) => ({ ...k, ep: addEp(k.ep, ep) })));
    return this.evolvableNow().filter((uid) => !before.has(uid));
  }

  /**
   * Whether the player has seen a form: a Kindrel of theirs is it, was caught as it, evolved
   * through it, or met it in battle (the Catalog's "seen", `formsMet`).
   */
  hasSeenForm(id: FormId): boolean {
    const index = this.db.forms.get(id)?.index;
    return [...this.party(), ...this.stored()].some(
      (k) =>
        k.formId === id ||
        k.capture.formId === id ||
        k.history.evolutions.some((e) => e.from === id || e.to === id) ||
        (index !== undefined && hasMetForm(k.history, index)),
    );
  }

  /** A night's rest (a mending house): the in-game day moves on, and with it the weather. */
  restOvernight(): void {
    const w = this.world.get();
    this.world.set({ ...w, gameDay: w.gameDay + 1 });
  }

  /** Gives a Kindrel a nickname (empty or blank clears it); false when it is not owned. */
  setNickname(uid: KindrelUid, name: string): boolean {
    const nickname = name.trim().slice(0, NICKNAME_MAX);
    const named = (k: Kindrel): Kindrel => {
      const { nickname: _old, ...rest } = k;
      return nickname ? { ...rest, nickname } : rest;
    };
    const party = this.party();
    if (party.some((k) => k.uid === uid)) {
      this.setParty(party.map((k) => (k.uid === uid ? named(k) : k)));
      return true;
    }
    const stored = this.storageH.get().kindrels.map(readStoredKindrel);
    if (!stored.some((k) => k.uid === uid)) return false;
    this.storageH.set({
      kindrels: stored.map((k) => writeStoredKindrel(k.uid === uid ? named(k) : k)),
    });
    return true;
  }

  /** Replaces owned Kindrels by uid (party or storage), e.g. after the evolution screen. */
  replaceKindrels(changed: readonly Kindrel[]): void {
    const by = new Map(changed.map((k) => [k.uid, k] as const));
    this.setParty(this.party().map((k) => by.get(k.uid) ?? k));
    const stored = this.storageH.get().kindrels.map(readStoredKindrel);
    if (stored.some((k) => by.has(k.uid))) this.setStored(stored.map((k) => by.get(k.uid) ?? k));
  }

  isTrainerDefeated(id: TrainerId | string): boolean {
    return isTrainerDefeated(this.flags.get(), id);
  }

  /** The current region's level band (for display). */
  band() {
    const r = this.world.get().activeRegion;
    return r ? regionBand(this.world.get(), r) : null;
  }

  // ---- Healing and items -------------------------------------------------------------------

  /** A healer: full HP, no status, for the whole party. */
  healAll(): void {
    this.setParty(
      this.party().map((k) => {
        const form = this.db.forms.get(k.formId);
        return form ? { ...k, hp: maxHpOf(form, k.level), status: null } : k;
      }),
    );
  }

  /** Uses a healing item from the bag on one Kindrel; the reason text when refused. */
  useItem(uid: KindrelUid, id: ItemId): { ok: true } | { ok: false; reason: string } {
    const party = this.party();
    const i = party.findIndex((k) => k.uid === uid);
    const k = party[i];
    if (!k) return { ok: false, reason: 'No such Kindrel.' };
    const r = useHealingItem(k, id, this.items(), this.db, {
      inBattle: false,
      stageLocked: false,
    });
    if (!r.ok) return { ok: false, reason: r.error.text };
    party[i] = r.value.kindrel;
    this.setParty(party);
    this.setItems(r.value.inventory);
    return { ok: true };
  }

  maxHp(k: Kindrel): number {
    const form = this.db.forms.get(k.formId);
    return form ? maxHpOf(form, k.level) : k.hp;
  }

  // ---- Trainer class and rank (track CLASS) --------------------------------------------------

  /** The accomplishment ledger (rank and class mastery are derived from it). */
  ledger(): AccomplishmentLedger {
    return this.playerH.get().ledger;
  }

  /** The trainer rank (GDD §19), derived from the ledger. */
  trainerRank(): number {
    return trainerRank(this.ledger());
  }

  /** Appends one accomplishment, earned with the current primary class. */
  recordAccomplishment(
    kind: AccomplishmentKind,
    o: { regionId?: RegionId | 'world'; stats?: Record<string, number> } = {},
  ): void {
    const t = this.playerH.get();
    const primary = this.classes().primary;
    const stats = o.stats && Object.keys(o.stats).length > 0 ? { stats: { ...o.stats } } : {};
    this.playerH.set({
      ...t,
      ledger: recordAccomplishment(t.ledger, {
        kind,
        gameDay: this.world.get().gameDay,
        ...(o.regionId !== undefined ? { regionId: o.regionId } : {}),
        ...(primary ? { classId: primary } : {}),
        ...stats,
      }),
    });
  }

  /** Sets a flag (public for the accomplishment recorder, ./accomplish). */
  setFlagValue(id: string, v: boolean | number): void {
    this.setFlag(id, v);
  }

  /** The player's class choices (none chosen on a new game or an old save). */
  classes(): PlayerClasses {
    const c = this.playerH.get().classes;
    return c && isPlayerClasses(c) ? { ...c } : { ...NO_CLASSES };
  }

  private setClasses(c: PlayerClasses): void {
    this.playerH.set({ ...this.playerH.get(), classes: { ...c } });
  }

  /** Where the player stands for a class change (the active region's championship locks it). */
  classMoment(inBattle = false): ClassSwitchMoment {
    const r = this.world.get().activeRegion;
    const champ = r ? this.system.handle(this.save, CHAMPIONSHIP_SLICE).get().byRegion[r] : undefined;
    return switchMoment(inBattle, champ);
  }

  /** Why the class cannot change now, or null. */
  classLock(inBattle = false): string | null {
    return classLockReason(this.classMoment(inBattle));
  }

  private classDef(id: ClassId | string) {
    const def = this.db.classes.get(id as ClassId);
    if (!def) throw new PlayerClassError(`unknown class "${id}"`);
    return def;
  }

  /** Chooses (or changes) the primary class; throws when locked or unknown. */
  setPrimaryClass(id: ClassId | string): void {
    const def = this.classDef(id);
    const lock = this.classLock();
    if (lock) throw new PlayerClassError(lock);
    this.setClasses(withPrimary(this.classes(), def.id));
  }

  /** Chooses (or changes) the secondary class and its Call; throws when the rules refuse it. */
  setSecondaryClass(id: ClassId | string, call: CallId | string): void {
    const def = this.classDef(id);
    const lock = this.classLock();
    if (lock) throw new PlayerClassError(lock);
    this.setClasses(withSecondary(this.classes(), def, call as CallId, this.ledger()));
  }

  /** Drops the secondary class (outside the championship lock). */
  clearSecondaryClass(): void {
    const lock = this.classLock();
    if (lock) throw new PlayerClassError(lock);
    this.setClasses({ ...this.classes(), secondary: null, secondaryCall: null });
  }

  /** The Calls the player's classes enhance. */
  enhancedCalls(): CallId[] {
    return enhancedCallsOf(this.classes(), this.db.classes);
  }

  /** The player side's class fields for the launcher (public for the endgame's battles). */
  battleClasses(): { classId?: ClassId; secondary?: SecondaryGrant } {
    const c = this.classes();
    if (!c.primary || !this.db.classes.has(c.primary)) return {};
    const secondary = secondaryGrantOf(c, this.db.classes, this.ledger());
    return { classId: c.primary, ...(secondary ? { secondary } : {}) };
  }

  /**
   * The trainer's part of the capture odds (GDD §22 v0.40): the class bonus, the capture
   * capability (the current band's top plus rank), and how well the player knows the form
   * (2: caught it before; 1: seen, met in battle by an owned Kindrel; 0: new).
   */
  captureTrainer(): {
    classBonus: number;
    trainerCapability: number;
    knowledgeOf(t: { formId: FormId }): CaptureKnowledge;
  } {
    const c = this.classes();
    const band = this.band();
    const owned = [...this.party(), ...this.stored()];
    const forms = new Set<string>();
    for (const k of owned)
      for (const f of [k.capture.formId, k.formId, ...k.history.evolutions.flatMap((e) => [e.from, e.to])])
        forms.add(f);
    // Seen: met in battle by any owned Kindrel (the lifetime record's forms-met list).
    const seen = (formId: FormId) => {
      const index = this.db.forms.get(formId)?.index;
      return index !== undefined && owned.some((k) => hasMetForm(k.history, index));
    };
    return {
      classBonus: captureClassBonus(c.primary, c.secondary),
      trainerCapability: band ? captureCapability(band.hi, this.trainerRank()) : SLICE_TRAINER_CAPABILITY,
      knowledgeOf: (t) => (forms.has(t.formId) ? 2 : seen(t.formId) ? 1 : 0),
    };
  }

  /**
   * Records an evolution, and a created combo, for every owned Kindrel whose evolution or
   * combo history grew (the evolution screen and the combo workshop write Kindrels back).
   */
  private noteEvolutions(before: readonly Kindrel[], after: readonly Kindrel[]): void {
    const was = new Map(before.map((k) => [k.uid, k.history] as const));
    for (const k of after) {
      const h = was.get(k.uid);
      if (h === undefined) continue;
      const at = k.capture.regionId ? { regionId: k.capture.regionId } : {};
      for (let i = h.evolutions.length; i < k.history.evolutions.length; i++)
        this.recordAccomplishment('evolution', at);
      for (let i = h.combosCreated.length; i < k.history.combosCreated.length; i++) {
        const id = k.history.combosCreated[i]?.comboId;
        const tier = k.combos.find((c) => c.comboId === id)?.tier ?? 0;
        this.recordAccomplishment('comboCreated', { ...at, stats: { tier } });
      }
    }
  }

  /** The form an NPC trainer leads with (its built team's first Kindrel), or null. */
  npcLead(id: TrainerId | string): FormId | null {
    try {
      return this.trainerSide(id as TrainerId).side.roster[0]?.formId ?? null;
    } catch {
      return null;
    }
  }

  /** The Beastmaster's designated Kindrel (its uid), if any. */
  designatedKindrel(): string | null {
    return this.classes().designated ?? null;
  }

  /**
   * Designates the Kindrel the Beastmaster's extra tier-4 talent allowance applies to. Refused
   * without a Beastmaster class, and while the Kindrel designated now owns more tier-4 nodes
   * than the default allowance (it must respec first).
   */
  setDesignated(uid: KindrelUid | string): void {
    const c = this.classes();
    if (extraTier4Of(this.db.classes, c.primary, c.secondary) === 0)
      throw new PlayerClassError('Only a Beastmaster designates a Kindrel.');
    const owned = [...this.party(), ...this.stored()];
    if (!owned.some((k) => k.uid === uid)) throw new PlayerClassError('That Kindrel is not yours.');
    const cur = owned.find((k) => k.uid === c.designated);
    if (cur && cur.uid !== uid && tier4Owned(cur, this.db) > TALENT_ALLOWANCE.tier4)
      throw new PlayerClassError(
        `${cur.nickname ?? formName(this.db, cur.formId)} owns extra tier-4 talents; respec them first.`,
      );
    this.setClasses({ ...c, designated: uid });
  }

  // ---- Saving ------------------------------------------------------------------------------

  async saveTo(slot = SLICE_SAVE_SLOT): Promise<void> {
    // Fold this session's play time into the profile, and count on from here.
    const whole = Math.max(0, Math.floor((this.now() - this.sessionStart) / 1000));
    this.sessionStart += whole * 1000;
    this.setProfile({ playSeconds: this.profile().playSeconds + whole });
    await this.system.save(slot, this.save, new Date(this.now() || 0).toISOString());
  }

  /** Loads a slot; null when it is empty or unreadable. */
  static async load(
    system: SaveSystem,
    slot = SLICE_SAVE_SLOT,
    o: SliceGameOptions = {},
  ): Promise<SliceGame | null> {
    const r = await system.load(slot);
    if (r.status !== 'ok') return null;
    const g = new SliceGame(r.game, system, o);
    // A Hard or Master save from before v0.76 has no difficulty flags yet. On Casual and Normal a
    // missing flag already reads false, which hides every difficulty-only trainer, so the save is
    // left as it is.
    if (atLeastDifficulty(g.difficulty(), 'hard')) g.syncDifficultyFlags();
    return g;
  }
}
