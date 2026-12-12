/**
 * The playable slice (track I4): the T21 world with T16's systems, played on a `SliceGame`.
 * Battles go to the real battle view; the world sleeps underneath and wakes when it ends.
 * Saves go to the slot after every battle, on every area change and from the menu.
 */

import type Phaser from 'phaser';
import { CONTENT } from '../../../content';
import { COMBO_WORKSHOP_COMMAND } from '../../../content/_lib/townsfolk';
import { FACILITIES } from '../../../content/endgame/facilities';
import { LOAN_LADDER } from '../../../content/endgame/rentals';
import { HORIZON_TRIGGERS } from '../../../content/hub/world/horizonScripts';
import { HUB_TRIGGERS } from '../../../content/hub/world/scripts';
import { HUSH_CHARM_ID } from '../../../content/items/traversal';
import type { BattleRequest, BattleResult, TurnCommand } from '../../contracts/battle';
import type { AreaId, FlagId, FormId, ItemId, RegionId } from '../../contracts/ids';
import { type Kindrel, LEVEL_CAP } from '../../contracts/kindrel';
import type { StoryState } from '../../contracts/story';
import type { AccomplishmentKind } from '../../contracts/trainer';
import { createKindrel } from '../../engine/progression/kindrel';
import { xpToNext } from '../../engine/progression/xp/xp';
import { createRng } from '../../engine/rng';
import { classDigTable } from '../../engine/trainers/classes';
import type { CompiledArea, CompiledGate } from '../../engine/world/format';
import { capabilitiesFrom } from '../../engine/world/traversal';
import { getInput } from '../../platform/input';
import { gameAudio } from '../audio';
import { showBattleNote } from '../battle/notes';
import { BattleView } from '../battle/view';
import { forfeitOpenRuns } from '../campaign/championshipRun';
import { runTestChampionship, type TestChampionshipLog } from '../campaign/championshipTest';
import { FAST_TRAVEL_REFUSAL_TEXT, fastTravelCheck, mendingHouseStep } from '../campaign/fastTravel';
import { goalReadiness } from '../campaign/hallGuidance';
import { hallReadinessById } from '../campaign/hallLobby';
import {
  campaignAreaEntered,
  campaignWake,
  campaignWorldInputs,
  regionName,
  registerCampaign,
  wakeGreeting,
} from '../campaign/play';
import { allRegionQuests } from '../campaign/regions';
import { runShop } from '../campaign/shop';
import { allRegionTriggers } from '../campaign/world';
import { activeExpeditionSite, currentExpeditionEncounter } from '../endgame/expeditions';
import {
  EXPEDITION_ENCOUNTER_COMMAND,
  ExpeditionJourney,
  playExpeditionEncounter,
  RETURN_SPOT,
} from '../endgame/journey';
import { createEndgamePort, type EndgamePlayOptions, viewBattle } from '../endgame/play';
import { spireRecord } from '../endgame/spire';
import { tournamentMatch, tournamentRecord } from '../endgame/tournament';
import { trialsRecord } from '../endgame/trials';
import type { Spot } from '../story/goal';
import { gameGoal, gameGoalData } from '../story/goalData';
import { applyStoryTestHooks, readStoryTestHooks, StoryPlay } from '../story/play';
import { PLAYER_TOKEN, setTextToken } from '../ui/kit/textTokens';
import { battleMotion, battleSpeedFactor, comboCapOption, learnedMatchups, playPrefs } from '../ui/prefs';
import { contentAreaSources } from '../world/areas';
import { playerLookIndex } from '../world/render/actors/resolve';
import { AreaCache } from '../world/sim/areaCache';
import type { WorldSystemsHook } from '../world/systems/host';
import { createKitUi, setChoiceEnhancer, setSpeakerPortrait } from '../world/systems/kitUi';
import { type WorldHost, type WorldInventory, WorldSystems } from '../world/systems/WorldSystems';
import { EXIT_PAUSE_MS, WORLD_SCENE_KEY, WorldScene, type WorldSceneData } from '../world/WorldScene';
import { formName } from './catalog';
import { CLASS_OFFER_COMMAND, classOfferPending, runClassOffer } from './classOffer';
import { runComboWorkshop } from './comboWorkshop';
import { explorationEp, explorationEpText } from './exploreEp';
import { type AfterBattle, PLAYER_ID, type PreparedBattle, type SliceGame } from './game';
import { firstUse, isTermId } from './glossary';
import { goalWay } from './goalWay';
import { evolutionOffers, type GrowthEntry } from './growth';
import { healHintLine, healPointsOf, type NearHeal, nearestHeal, teamHurt, wakeLines } from './healPoints';
import { createSliceHud, type SliceHud } from './menu';
import { catchSummary, offerEvolution } from './moments';
import { openShopScreen } from './shopScreen';
import { castPortrait } from './speakerPortrait';
import { STARTER_PICKER_CSS, starterPicker } from './starterPicker';
import {
  CHAPTER_0_DONE,
  CHAPTER_0_SOURCE,
  CONTROLS_TAUGHT_FLAG,
  chapter0Pending,
  chapter0Script,
  setKindrelPresenter,
} from './story';
import { registerWelcome, WELCOME_COMMAND, welcomePending } from './welcome';
import { HEAL_COMMAND, SLICE_TRIGGERS, withSlicePlacements } from './world';

const HUSH_CHARM = HUSH_CHARM_ID as ItemId;

export interface PlayOptions {
  /** Battle animation speed: 1 normal, 0 skips waits (browser tests). */
  speed?: number;
  /** Back to the title. */
  quit?: () => void;
}

/**
 * Set once the healer has greeted a player waking from a lost battle (FIX-DIALOGUE): later
 * whiteouts say what the loss cost in one box and leave the greeting out.
 */
export const WAKE_GREETED_FLAG = 'hub-wake-greeted';
/** What the browser checks read (`?test=1` builds only). */
export interface PlayTestApi {
  state(): {
    /** `region`: where each was caught (GDD §3; a regional starter counts as caught there). */
    party: { formId: string; level: number; hp: number; maxHp: number; region: string }[];
    stored: number;
    items: Record<string, number>;
    marks: number;
    areaId: string;
    /** Where a beaten player wakes (the last mending house reached). */
    respawn: string;
    busy: boolean;
    inBattle: boolean;
    battles: number;
    /** Chapter 0 has played to its end. */
    chapter0Done: boolean;
    /** The story slice: clues, chapters seen, rival regard. */
    story: StoryState;
    /** The player's look preset id, as the save keeps it. */
    playerLook: string;
    /** The player's name and difficulty (track NEWGAME). */
    playerName: string;
    difficulty: string;
  };
  lastBattle(): AfterBattle | null;
  menuOpen(): boolean;
  /** Test drivers (UX-W1): a Kindrel straight into the party or storage, and a wild battle. */
  give(formId: string, level: number, where: 'party' | 'storage'): void;
  wild(formId: string, level: number): Promise<string>;
  /** Sets a party Kindrel's HP (UX-W1's bag check heals it). */
  hurt(index: number, hp: number): void;
  /** The speed multiplier the last battle ran at (1 normal; UX-W1's pacing check). */
  lastBattleSpeed(): number;
  /**
   * Adjusts party Kindrel `i` for a check: its level, its XP into the level as a share (0–1),
   * or its EP; `epToEvolve` sets EP that far below its first evolution's need.
   */
  tune(i: number, patch: { level?: number; xpFill?: number; ep?: number; epToEvolve?: number }): void;
  /** Sets a story flag (track ECON's e2e: crests already won). */
  setFlag(name: string, value: boolean | number): void;
  /** Every region quest's id (track TOWNLIFE-CORE's e2e). */
  questIds(): string[];
  /** Puts a quest at a stage through the script engine's `quest` command, as a giver would. */
  quest(id: string, stage: number): Promise<void>;
  /** Runs script commands on the world's interpreter (track TOWNLIFE-CORE's e2e: escorts). */
  script(cmds: readonly Record<string, unknown>[], region?: string): Promise<void>;
  /** The mastery points of party member `i`'s learned moves, by move id. */
  mastery(i: number): Record<string, number>;
  /** Party Kindrel `i` as the save holds it. */
  kindrel(
    i: number,
  ): { formId: string; nickname?: string; level: number; ep: number; moves: (string | null)[] } | null;
  /**
   * Puts the player on a tile as a door or a script warp would (recording the visit); for the
   * browser checks that need a second town without a long walk (track UX-W3).
   */
  place(areaId: string, x: number, y: number): void;
  /**
   * Runs a region's championship through the registrar's real dialogue with scripted battle
   * results (track CHAMP, `../campaign/championshipTest`); `championshipLog` reads the outcome.
   */
  championship(region: string, o?: { loseLastFinalOnce?: boolean }): void;
  championshipLog(): TestChampionshipLog | null;
  /**
   * The endgame (track ENDGAME): the last battle the Atlas board ran (its format and how it
   * went) and the endgame save's facility records and trials.
   */
  endgame(): {
    last: {
      kind: string;
      format: string;
      actionsPerTurn: number;
      objective: string;
      /** The foe side gave two actions in some turn (a boss). */
      foeActedTwice: boolean;
      /** The battle's switch-offer rule (off in facilities: set style). */
      switchOffer: boolean;
      /** The player side's Kindrel uids (a Loan Ladder battle fields loaned ones). */
      playerUids: string[];
      winner: number | 'draw';
      turns: number;
    } | null;
    facilities: Record<string, { runs: number; totalWins: number; streak: number | null }>;
    trials: { cleared: string[]; attempts: Record<string, number> };
    /** The Crown Circuit: cups, titles, and the match waiting (its round label), if any. */
    tournament: { cups: number; titles: number; round: string | null; finish: number | null };
    /** The rare expedition under way: its slot, site area and next phase; null when none. */
    expedition: { slot: string; siteArea: string | null; phase: string; index: number } | null;
  };
  /** Track CLASS: the player's classes, trainer rank and ledger kinds. */
  trainer(): { primary: string | null; secondary: string | null; rank: number; ledger: string[] };
  /** Track CLASS: adds `n` accomplishments of `kind` (a check's shortcut to a rank). */
  accomplish(kind: string, n: number): void;
  /** Sets every library move of party Kindrel `i` to this many mastery points (track gap-combos). */
  master(i: number, points: number): void;
  /** Party Kindrel `i`'s combos and its equipped combo slots (track gap-combos). */
  combos(
    i: number,
  ): { combos: { comboId: string; name: string; tier: number }[]; equipped: (string | null)[] } | null;
  /** Starts a trainer battle by id in a format (track gap-combos: a doubles battle for Coordinate). */
  trainerBattle(id: string, format: 'singles' | 'doubles'): Promise<string>;
  /** The Calls and combos the player chose in the last battle, turn by turn (track gap-combos). */
  lastCommands(): { calls: string[]; combos: string[] };
  /** The battle log of the battle on screen, else of the last one (track BATTLE-INTRO). */
  battleLog(): string[];
}

declare global {
  interface Window {
    __kindrelsPlay?: PlayTestApi;
  }
}

/** Steps walked without running before the run reminder (FIX2). */
export const RUN_REMINDER_STEPS = 60;

/** What the world hears from a battle that did not start: the player stepped away. */
function blockedResult(req: BattleRequest): BattleResult {
  const report = { callsUsed: [], cpSpent: 0, switches: 0 };
  return {
    kind: req.kind,
    format: req.format,
    winner: req.kind === 'wild' ? 0 : 1,
    endReason: req.kind === 'wild' ? 'run' : 'allFainted',
    turns: 0,
    seed: 0,
    commandLog: [],
    replacementLog: [],
    perKindrel: [],
    perSide: [report, { ...report }],
  };
}

/** The world's inventory port over the game's bag. */
function inventoryOf(g: SliceGame): WorldInventory {
  const active = new Set<ItemId>(g.activeItems());
  return {
    count: (id) => g.items()[id] ?? 0,
    add: (id, n) => g.setItems({ ...g.items(), [id]: (g.items()[id] ?? 0) + n }),
    remove: (id, n) => {
      const have = g.items()[id] ?? 0;
      if (have < n) return false;
      g.setItems({ ...g.items(), [id]: have - n });
      return true;
    },
    active: () => active,
  };
}

export function startPlay(game: Phaser.Game, g: SliceGame, o: PlayOptions = {}): () => void {
  // `{player}` in any dialogue line says this game's name (track NEWGAME).
  setTextToken(PLAYER_TOKEN, () => g.playerName());
  const campaign = campaignWorldInputs(g.db);
  // The story runtime (track I7, src/game/story): every region's scenes, rival slots, chapters.
  const storyStart = storyTestStart(g);
  // The World Arena, the endgame hub and the expeditions' journeys (I7, ENDGAME; src/game/endgame).
  const endgameOpts: EndgamePlayOptions = {
    game,
    g,
    worldKey: WORLD_SCENE_KEY,
    ...(o.speed !== undefined ? { speed: o.speed } : {}),
    save: () => saveNow(),
    onBattle: (on) => {
      inBattle = on;
      hud?.setVisible(!on);
    },
    onResult: (p, r) => {
      lastEndgame = { prepared: p, result: r };
    },
    // An expedition's journey: to the site area's arrival tile, with a fade.
    travel: (areaId) => travelTo(areaId as AreaId),
    here: () => g.world.get().position.areaId,
  };
  /** Counts the steps on an expedition's site (track ENDGAME, ../endgame/journey). */
  const journey = new ExpeditionJourney(g);
  const travelTo = async (areaId: AreaId, at?: { x: number; y: number }): Promise<void> => {
    const host = hostRef;
    const spawn = at ?? cache.get(areaId)?.spawn;
    if (!host || !spawn) return;
    await host.fade('out', 150);
    host.place(areaId, spawn.x, spawn.y, 'down');
    await host.fade('in', 150);
  };
  const storyPlay = new StoryPlay(g, {
    // The World Arena and the endgame hub (I7, src/game/endgame) open from the story.
    endgame: createEndgamePort(endgameOpts),
    openEndgame: storyStart?.endgame === true,
  });
  const cache = new AreaCache(withSlicePlacements(campaign.areaSources(contentAreaSources())));
  if (storyStart?.areaId) {
    const spawn = cache.get(storyStart.areaId)?.spawn;
    if (spawn)
      g.world.set({
        ...g.world.get(),
        position: {
          areaId: storyStart.areaId as AreaId,
          ...spawn,
          facing: spawn.facing ?? 'down',
        },
      });
  }
  const pos = g.world.get().position;
  const start = {
    areaId: pos.areaId as AreaId,
    x: pos.x,
    y: pos.y,
    facing: pos.facing,
  };
  if (!cache.get(start.areaId)) Object.assign(start, { areaId: 'campus', x: 17, y: 16, facing: 'up' });
  const inventory = inventoryOf(g);
  const travelItems = campaign.travelItems;
  const caps = () => capabilitiesFrom((id) => inventory.count(id) > 0, travelItems);
  let systems: WorldSystems | null = null;
  let hud: SliceHud | null = null;
  let inBattle = false;
  /** A beaten player is on the way to the healer: the world takes no input until they arrive. */
  let waking = false;
  let last: AfterBattle | null = null;
  /** The last battle the Atlas board ran (the endgame test hook reads it). */
  let lastEndgame: { prepared: PreparedBattle; result: BattleResult } | null = null;
  let battles = 0;
  /** The speed the last battle ran at (UX-W1's pacing check reads it). */
  let lastBattleSpeed = 0;
  /** The player's commands in the last battle (a test hook reads the Calls and combos used). */
  let lastCommands: TurnCommand[] = [];
  /** The battle on screen, and the last battle's log (the `battleLog` test hook). */
  let shownBattle: BattleView | null = null;
  let lastBattleLog: string[] = [];

  let pending: Promise<void> = Promise.resolve();
  const save = (): Promise<void> => {
    pending = g.saveTo();
    return pending;
  };

  const runBattle = async (
    req: BattleRequest,
    host: Parameters<NonNullable<WorldSceneData['systems']>>[0],
  ) => {
    // Before a partner has chosen the player, no battle starts (a gentle line instead).
    const blocked = g.battleBlocked();
    if (blocked) {
      await uiRef?.say(undefined, [blocked]);
      return blockedResult(req);
    }
    const prepared = g.prepare(req);
    inBattle = true;
    // The menu's battle speed and animations (UX-W1); the test speed 0 still skips every wait.
    const prefs = playPrefs();
    const speed = (o.speed ?? 1) * battleSpeedFactor(prefs.battleSpeed);
    lastBattleSpeed = speed;
    // Encounters fire inside the world scene's update; Phaser queues scene changes made there,
    // so leave the update before the battle scene is added and started.
    await new Promise((r) => setTimeout(r, 0));
    await hud?.encounter(speed);
    hud?.setVisible(false);
    game.scene.sleep(WORLD_SCENE_KEY);
    const view = new BattleView(game, {
      setup: prepared.setup,
      data: prepared.data,
      // The Options' combo cap (GDD v0.57; off by default) on top of the battle's own features.
      // A practice catch spares the wild Kindrel: it keeps 1 HP, so even an over-levelled partner
      // leaves it catchable (track FIX-PROGRESS; speedrun-first-wilds bug 1).
      features: {
        ...prepared.features,
        ...comboCapOption(prefs.comboCap),
        ...(battleTip !== null && req.kind === 'wild' ? { spareSide: 1 as const } : {}),
      },
      foe: prepared.foe,
      ...(prepared.ally ? { ally: prepared.ally } : {}),
      items: prepared.items,
      nameOfForm: prepared.nameOfForm,
      trainerName: prepared.trainerName,
      motion: battleMotion(prefs),
      speed,
      hints: prefs.hints,
      switchOffer: prefs.switchOffer,
      learned: learnedMatchups,
      // A region's practice catch (track FIX-GUIDANCE): the highlight keeps the foe catchable.
      ...(battleTip !== null ? { practice: true } : {}),
      // First-use explanations of battle terms, once per save (track FIX-GUIDANCE).
      firstUse: (id: string) => (isTermId(id) ? firstUse(tipFlags, id) : null),
      xp: new Map(
        g.party().map((k) => [k.uid as string, k.level >= LEVEL_CAP ? 1 : k.xpInLevel / xpToNext(k.level)]),
      ),
      confirmCommit: false,
      endChoices: 'continue',
      // A catch ends in one summary over the world (FIX-DIALOGUE, `growthMoments`).
      catchSummary: true,
      // The battle settles as it ends, so its growth shows before the result card (UX-W2).
      growth: (r) => {
        settled = g.afterBattle(prepared, r);
        return settled.growth;
      },
    });
    let settled: AfterBattle | null = null;
    let result: BattleResult;
    /** The growth a catch left to its summary (`catchSummary`). */
    let grown: readonly GrowthEntry[] | null = null;
    // A region's practice catch (./welcome) shows a tip; losing it is no whiteout: the guide
    // rests the partner and offers another try where the player stands.
    const practice = battleTip !== null;
    const tip = battleTip ? showBattleTip(battleTip) : null;
    shownBattle = view;
    try {
      const out = await view.run();
      result = out.result;
      grown = out.grown ?? null;
      lastCommands = result.commandLog.map(([own]) => own);
    } finally {
      lastBattleLog = view.hud.logLines();
      shownBattle = null;
      tip?.remove();
      view.dispose();
      game.scene.wake(WORLD_SCENE_KEY);
      hud?.setVisible(true);
      inBattle = false;
    }
    const after = (settled as AfterBattle | null) ?? g.afterBattle(prepared, result);
    last = after;
    battles++;
    const ui = uiRef;
    if (after.end === 'lost' && !practice) {
      // The whiteout (track FIX1): the script that started the battle finishes first, so a
      // trainer's own line plays beside the trainer; then one box says what the loss cost, and
      // the player wakes at the healer. Nothing moves in between (`waking`).
      waking = true;
      const s = systems;
      void (async () => {
        try {
          while (s && systems === s && s.busy()) await host.wait(50);
          if (systems !== s) return;
          await ui?.say(undefined, after.lines);
          // Where the loss happened, for a nearer roadside heal (track FIX-GUIDANCE, v0.71).
          const lostAt = standing();
          const nearer = nearestHeal(lostAt, heals, healDeps);
          const w = g.world.get();
          const wake = campaignWake(w, (id) => cache.get(id));
          await host.fade('out', 200);
          host.place(wake.areaId, wake.x, wake.y, wake.facing);
          await host.fade('in', 200);
          // The mending house healer says where the player is (track WD-CORE, v0.62), after the
          // first whiteout only (FIX-DIALOGUE: blind speedruns pressed about ten times after every
          // loss); later losses say what they cost in one box.
          const greet = wakeGreeting(wake.areaId);
          if (greet && s && s.scripts.state.flags[WAKE_GREETED_FLAG as FlagId] !== true) {
            await ui?.say(greet.speaker, [...greet.lines]);
            s.scripts.setFlag(WAKE_GREETED_FLAG as FlagId, true);
          }
          // Where the player woke, and a roadside healer that was nearer (track FIX-GUIDANCE, v0.71).
          await ui?.say(undefined, wakeLines(cache.get(wake.areaId)?.meta.name ?? wake.areaId, nearer));
          // The player wakes facing the healer: the presses that read these boxes do not start the
          // healer's own lines (FIX-DIALOGUE).
          s?.holdTalk();
          systems?.requestSave();
        } finally {
          waking = false;
        }
      })();
      return result;
    }
    // A catch says everything in its one summary (FIX-DIALOGUE); other battles say their lines.
    if (!after.caught) for (const line of after.lines) await ui?.say(undefined, [line]);
    await growthMoments(after, grown ?? []);
    systems?.requestSave();
    return result;
  };
  /** The first-use tips' flags (track FIX-GUIDANCE): set in place through the script engine. */
  const tipFlags = {
    get: () => g.flags.get(),
    mark: (flag: FlagId) => {
      if (systems) systems.scripts.setFlag(flag, true);
      else (g.flags.get() as Record<string, unknown>)[flag] = true;
    },
  };
  /** EP's first-use explanation, once per save (track FIX-GUIDANCE). */
  const explainEp = () => {
    const line = firstUse(tipFlags, 'ep');
    if (line) uiRef?.toast(line);
  };
  /** After a won battle or a catch (UX-W2): a new catalog entry, a nickname, evolution offers. */
  const growthMoments = async (after: AfterBattle, grown: readonly GrowthEntry[] = []) => {
    const speed = o.speed ?? 1;
    // A first sighting is a discovery (track EVO): its EP shows like the other exploration EP.
    // EP explained the first time it shows (track FIX-GUIDANCE).
    if (after.firstSighting || after.growth.some((e) => e.ep > 0)) explainEp();
    if (after.firstSighting) {
      uiRef?.toast(explorationEpText({ ep: after.firstSighting.ep, source: 'discovery' }));
      if (after.firstSighting.readyNow.length > 0) announceEvolvable();
    }
    if (after.caught) {
      const { kindrel, first, to } = after.caught;
      // The battle's own "Caught …!" line is the summary's title.
      const lines = after.lines.filter((l) => !l.startsWith('Caught '));
      await catchSummary(
        g,
        kindrel,
        { first, to, grown, lines },
        { speed, alwaysAskNickname: playPrefs().nicknameAsk },
      );
    }
    for (const uid of evolutionOffers(after.growth)) await offerEvolution(g, uid, { speed });
  };

  const areaOf = (id: string) => cache.get(id);

  /**
   * Fast travel (track UX-W3): checked again (the Map may have stayed open), then a fade, and the
   * player stands outside the town's mending house. Nothing else moves meanwhile (`waking`).
   */
  /** The world slice with the area the player stands in now (FIX3a's `standing`). */
  const liveWorld = () => {
    const w = g.world.get();
    return { ...w, position: { ...w.position, areaId: standing().areaId as AreaId } };
  };
  /** The scene's host, for the test hook's `place`. */
  let hostRef: WorldHost | null = null;
  const fastTravel = async (s: WorldSystems, host: WorldHost, town: string) => {
    if (fastTravelCheck(liveWorld(), town, s.busy() || inBattle || waking, areaOf)) return;
    const spot = mendingHouseStep(town, areaOf);
    if (!spot) return;
    waking = true;
    try {
      await host.fade('out', 200);
      host.place(spot.areaId, spot.x, spot.y, spot.facing);
      await host.fade('in', 200);
      s.requestSave();
    } finally {
      waking = false;
    }
  };

  let uiRef: ReturnType<typeof createKitUi> | null = null;
  /** A tip shown over the next battle (a region's practice catch), or null. */
  let battleTip: string | null = null;

  /** Where the player stands, for the goal's pointer (updated on every step). */
  let here: Spot = { areaId: start.areaId, x: start.x, y: start.y };
  /** The region of an area ('hub' on campus). */
  const regionOf = (areaId: string) => cache.get(areaId)?.meta.regionId;
  /** The goal line's data (track STORY1): area names and hall masters from the compiled areas. */
  const goalData = gameGoalData(
    (id) => cache.get(id)?.meta.name,
    (id) => cache.get(id),
    // The hall's readiness line (track FIX-GUIDANCE): main type, recommended level, eligible count.
    (hallId) => {
      const r = hallReadinessById(g, hallId);
      return r ? goalReadiness(r) : undefined;
    },
  );
  /**
   * Where the player stands now, read from the scene (track FIX3a: the goal line went stale
   * after a warp, an arrival scene or a wake-up until the next step, because it read the last
   * step's tile).
   */
  let liveHost: {
    area(): { meta: { id: string } };
    player(): { x: number; y: number };
  } | null = null;
  const standing = (): Spot => {
    if (!liveHost) return here;
    try {
      const p = liveHost.player();
      return { areaId: liveHost.area().meta.id, x: p.x, y: p.y };
    } catch {
      return here;
    }
  };
  /**
   * Heal points (track FIX-GUIDANCE, owner decision v0.71): mending houses and roadside healers,
   * read from the regions' triggers. While the team is hurt, "Next:" names the nearest one
   * (searched once per area the player stands in).
   */
  const heals = healPointsOf(allRegionTriggers() as never);
  const healDeps = {
    area: (id: string) => cache.get(id),
    caps,
    gateOpen: (gate: CompiledGate, area: CompiledArea) => systems?.gateOpen(gate, area) ?? true,
  };
  let healKey = '';
  let healNear: NearHeal | null = null;
  const healHint = (at: Spot): string | null => {
    if (!g.hasStarter() || !teamHurt(g.party(), (k) => g.maxHp(k as Kindrel))) return null;
    // Inside a mending house the healer is right there.
    if (heals.some((h) => !h.roadside && h.areaId === at.areaId)) return null;
    if (healKey !== at.areaId) {
      healKey = at.areaId;
      healNear = nearestHeal(at, heals, healDeps);
    }
    return healNear ? healHintLine(healNear) : null;
  };
  /** Steps and a direction to the goal's target, around walls and through doors (FIX3a). */
  const wayTo = goalWay({
    area: (id) => cache.get(id),
    caps,
    travelItems,
    flags: () => g.flags.get(),
    itemName: (id) => CONTENT.items.get(id)?.name ?? id,
    gateOpen: (gate, area) => systems?.gateOpen(gate, area) ?? true,
  });

  /** The controls, taught once when the player first walks free (track STORY1). */
  const teachControls = (s: WorldSystems) => {
    if (g.flags.get()[CONTROLS_TAUGHT_FLAG as never] === true) return;
    s.scripts.setFlag(CONTROLS_TAUGHT_FLAG as never, true);
    hud?.guide.showHints(
      [
        {
          actions: ['up', 'left', 'down', 'right'],
          touch: 'Stick',
          label: 'Move',
        },
        {
          actions: ['run'],
          touch: 'Run',
          label: 'Hold to run',
          touchLabel: 'Tap to run, tap again to walk',
        },
        { actions: ['confirm'], touch: 'A', label: 'Talk, read signs' },
        {
          actions: ['menu'],
          touch: '☰',
          label: 'Menu: party, bag, map and what’s next',
        },
      ],
      12_000,
    );
  };

  /**
   * Running (FIX2; no playtest runner found Shift): the controls panel names it once, so a
   * player who has walked a long stretch without ever running is reminded, at most twice a
   * session, and never again once they have run.
   */
  let walked = 0;
  let reminders = 0;
  let hasRun = false;
  const runReminder = () => {
    if (hasRun || reminders >= 2) return;
    if (getInput().held('run')) {
      hasRun = true;
      return;
    }
    if (++walked < RUN_REMINDER_STEPS || !g.hasStarter()) return;
    walked = 0;
    reminders++;
    hud?.guide.showHints(
      [
        {
          actions: ['run'],
          touch: 'Run',
          label: 'Hold to run and cover ground faster',
          touchLabel: 'Tap Run to cover ground faster',
        },
      ],
      6000,
    );
  };

  /** Chapter 0 on the first hub entry of a new game (bible §3); once per session at most. */
  let chapter0Started = false;
  const playChapter0 = (s: WorldSystems, areaId: string) => {
    if (chapter0Started || !chapter0Pending(g) || regionOf(areaId) !== 'hub') return;
    chapter0Started = true;
    // No "Next line" hint panel (FIX-DIALOGUE; speedrun-starwell: it sat on the dock's first
    // line): the dialogue box shows its own Confirm cue ("Enter ▼", "Tap ▼") in its corner.
    void s.scripts.run(chapter0Script(), { region: 'hub', source: CHAPTER_0_SOURCE }).then((r) => {
      if (r === 'done' && systems === s) teachControls(s);
      // Chapter 0's end is saved at once (a reload must not replay it).
      if (r === 'done') void saveHere();
    });
  };

  /**
   * The regional welcome (owner direction v0.63, ./welcome): the first arrival in a region's
   * first town, after the area's own scripts (the region intro), offers the region's three
   * partners, a practice catch, orbs and the first goal. Once per session per region at most;
   * the welcome's own flags carry it across sessions.
   */
  const welcomed = new Set<string>();
  const welcome = (s: WorldSystems, areaId: string) => {
    const region = regionOf(areaId);
    if (!region || welcomed.has(region) || !welcomePending(g, region, areaId)) return;
    welcomed.add(region);
    void s.scripts
      .run([{ cmd: WELCOME_COMMAND, region }], { region, source: 'story:region-welcome' })
      .finally(() => welcomed.delete(region));
  };

  /** The area banner: the area's name, and the region's below it. */
  const announceArea = (areaId: string) => {
    const meta = cache.get(areaId)?.meta;
    if (!meta) return;
    const sub = meta.regionId === 'hub' ? 'Meridian University' : regionName(meta.regionId);
    hud?.guide.showArea(meta.name, sub !== meta.name ? sub : undefined);
  };

  /** The party Kindrels that could evolve where the player last stood (track EVO). */
  let evolvable = new Set<string>();
  /** Says which Kindrels can now evolve here (a habitat, climate or weather met, or new EP). */
  const announceEvolvable = () => {
    if (!g.hasStarter()) return;
    const now = new Set<string>(g.evolvableNow());
    const fresh = [...now].filter((uid) => !evolvable.has(uid));
    evolvable = now;
    for (const uid of fresh) {
      const k = g.party().find((p) => p.uid === uid);
      if (k)
        uiRef?.toast(
          `${k.nickname ?? formName(g.db, k.formId)} can evolve here! Open its details to evolve.`,
        );
    }
  };
  /** Exploration EP (track EVO): each gain is shown, and a Kindrel it readies is named. */
  const exploring = explorationEp(g, (gain) => {
    uiRef?.toast(explorationEpText(gain));
    explainEp();
    if (gain.readyNow.length > 0) announceEvolvable();
  });

  const data: WorldSceneData = {
    cache,
    start,
    playerLook: playerLookIndex(g.playerLook()),
    wanderSeed: g.save.seed,
    // Track FIX-MOVEMENT: the "Always run" option, read live, and the exit brake.
    alwaysRun: () => playPrefs().alwaysRun,
    exitPauseMs: EXIT_PAUSE_MS,
    caps,
    flags: () => g.flags.get(),
    systems: (host) => {
      liveHost = host;
      const ui = createKitUi();
      uiRef = ui;
      hostRef = host;
      const s = new WorldSystems({
        host,
        ui,
        launcher: (req) => runBattle(req, host),
        world: g.world,
        flags: g.flags,
        inventory,
        rng: createRng(g.save.seed),
        seed: g.save.seed,
        clock: {
          minuteOfDay: () => 12 * 60,
          day: () => g.world.get().gameDay,
          alwaysDay: () => false,
        },
        habitats: campaign.habitats,
        triggers: [
          ...campaign.hubTriggers(HUB_TRIGGERS),
          // The endgame hub's people (track ENDGAME).
          ...HORIZON_TRIGGERS,
          ...campaign.triggers,
          // The region trainers' sight-line challenges (I6), from the areas as laid out.
          ...campaign.sightTriggers((id) => cache.get(id)),
          ...SLICE_TRIGGERS,
          // Every region's story scenes at their hooks (I7); an arrival offers the partner (I5).
          ...storyPlay.triggers(),
        ],
        // Every region's side quests (track NPC-CORE).
        quests: campaign.quests,
        travelItems,
        hushCharmId: HUSH_CHARM,
        itemName: (id) => CONTENT.items.get(id)?.name ?? id,
        // Owner decision v0.68: an Artificer's dig spots turn up catalysts more often.
        digTable: (areaId) =>
          classDigTable(g.classes().primary, campaign.digTable(cache.get(areaId)?.meta.regionId)),
        save,
        // Exploration EP (track EVO, design document §12 v0.51): walking and first discoveries.
        events: {
          step: (e) => exploring.step(e),
          discover: (e) => exploring.discover(e),
          enterRegion: (e) => exploring.enterRegion(e),
        },
        // Town healers and shops (track STORY1): the generic `heal` and `shop` commands.
        services: {
          heal: async () => {
            forfeitOpenRuns(g);
            g.healAll();
            gameAudio().heal();
            await host.wait(300);
          },
          // The shop's own screen over the world (FIX-MENUS), on the HUD's kit.
          shop: () => {
            const h0 = hud;
            return runShop(
              g,
              ui,
              h0 ? (m) => openShopScreen(h0.kit, m, (hidden) => h0.setVisible(!hidden)) : undefined,
            );
          },
        },
        // A rare expedition's site (track ENDGAME): its own encounters replace the wild rolls.
        stepEncounter: (e) => {
          const step = journey.step(e.areaId);
          if (step !== 'encounter') return step;
          void systems?.scripts.run([{ cmd: EXPEDITION_ENCOUNTER_COMMAND }], {
            region: 'hub',
            source: 'endgame:expedition',
          });
          return 'battle';
        },
      });
      // Clues and regard go to the story slice; rival slots stay inert (./story).
      storyPlay.register(s.scripts);
      // Halls, the championship and the travel desk (track I6, ../campaign).
      registerCampaign({ game: g, systems: s, host, ui });
      // The regional welcome (owner direction v0.63): the region's partners as cards in the
      // dialogue box (UX1, ./starterPicker), the practice catch with its tip over the battle.
      let offered: readonly FormId[] = [];
      registerWelcome({
        systems: s,
        game: g,
        ui,
        tip: (text) => {
          battleTip = text;
        },
        offer: (forms) => {
          offered = forms ?? [];
          // The controls panel would cover the cards.
          if (forms) hud?.guide.hideHints();
        },
        areaName: (id) => cache.get(id as AreaId)?.meta.name,
        here: () => here.areaId,
        save: () => saveHere(),
      });
      setChoiceEnhancer(starterPicker(g, () => offered));
      setSpeakerPortrait(castPortrait);
      ensureStarterPickerCss();
      // Kindrels on screen during the intro (the professor's partner).
      setKindrelPresenter((shown) =>
        hud?.guide.showKindrels(
          shown ? shown.map((k) => ({ ...k, types: g.db.forms.get(k.form)?.types ?? [] })) : null,
        ),
      );
      // The expedition's next encounter, met on its site; at its end, the ferry back.
      s.scripts.registerCommand(EXPEDITION_ENCOUNTER_COMMAND, async () => {
        const out = await playExpeditionEncounter(
          g,
          (p) => viewBattle(endgameOpts, p),
          (lines) => ui.say(undefined, lines),
        );
        await saveNow();
        if (!out.ended) return;
        const pick = await ui.choose(
          'Expedition guide',
          ['The expedition is over. Ferry back to the Horizon Quarter?'],
          ['Ferry back', 'Stay here'],
          1,
        );
        if (pick === 0) await travelTo(RETURN_SPOT.areaId, RETURN_SPOT);
      });
      // Habitat, climate and weather evolutions read where the player stands (track EVO).
      g.setPlace(() => s.evoPlace());
      // Track CLASS: the first trainer-class choice once a partner has joined (./classOffer). It
      // is queued behind the running script (the one that gave the partner), so nothing runs
      // in between; the check repeats while the world is up.
      s.scripts.registerCommand(CLASS_OFFER_COMMAND, async () => {
        await runClassOffer(g, ui);
        classOfferQueued = false;
      });
      let classOfferQueued = false;
      const classOfferTick = window.setInterval(() => {
        if (classOfferQueued || inBattle || waking || hud?.isOpen() || !classOfferPending(g)) return;
        classOfferQueued = true;
        const region = regionOf(g.world.get().position.areaId) ?? 'hub';
        void s.scripts.run([{ cmd: CLASS_OFFER_COMMAND }], { region, source: 'class:offer' }).finally(() => {
          classOfferQueued = false;
        });
      }, 200);
      // The mending house coach's "Build combos" opens the combo workshop (track gap-combos).
      s.scripts.registerCommand(COMBO_WORKSHOP_COMMAND, async (_c, api) => {
        if (hud) await runComboWorkshop(g, api.runtime, hud.kit);
      });
      s.scripts.registerCommand(HEAL_COMMAND, async () => {
        forfeitOpenRuns(g);
        // A rest at the mending house: the day moves on, and the weather with it (track EVO).
        g.restOvernight();
        g.healAll();
        gameAudio().heal();
        if ((o.speed ?? 1) > 0) hud?.healGlow();
        await host.wait(300);
      });
      systems = s;
      hud = createSliceHud({
        game: g,
        // Read the finished frame before WebGL clears its drawing buffer.
        nextWorldFrame: (draw) => game.events.once('postrender', () => draw(game.canvas)),
        busy: () => s.busy() || inBattle || waking,
        save: () => saveNow(),
        extras: () => storyPlay.menuExtras(),
        goal: () => {
          const at = standing();
          const goal = gameGoal(g, goalData, regionOf(at.areaId), at.areaId);
          const way = goal.target ? wayTo(at, goal.target) : null;
          const heal = healHint(at);
          const withHeal = heal ? { ...goal, detail: goal.detail ? `${heal} ${goal.detail}` : heal } : goal;
          const areaId = goal.target?.areaId;
          return { ...withHeal, ...(way ? { way } : {}), ...(areaId ? { areaId } : {}) };
        },
        areaName: (id) => cache.get(id as AreaId)?.meta.name,
        here: () => standing().areaId,
        // Fast travel from the Map (track UX-W3): to a visited mending house of this region.
        fastTravel: {
          check: (town) => {
            const why = fastTravelCheck(liveWorld(), town, s.busy() || inBattle || waking, areaOf);
            return why ? { ok: false, reason: FAST_TRAVEL_REFUSAL_TEXT[why] } : { ok: true };
          },
          go: (town) => void fastTravel(s, host, town),
        },
        ...(o.quit ? { quit: o.quit } : {}),
      });
      playChapter0(s, start.areaId);
      storyPlay.onArea(cache.get(start.areaId)?.meta.regionId);
      if (storyStart?.areaId) s.scripts.enterArea(start.areaId);
      announceArea(start.areaId);
      welcome(s, start.areaId);
      // Autosave on every area change (after the systems record the visit).
      const hook: WorldSystemsHook = {
        busy: () => s.busy() || inBattle || waking || (hud?.isOpen() ?? false),
        onStepEnd: (e) => {
          here = { areaId: e.areaId, x: e.x, y: e.y };
          s.onStepEnd(e);
          runReminder();
          announceEvolvable();
        },
        onAreaChange: (e) => {
          s.onAreaChange(e);
          const pos = g.world.get().position;
          if (pos.areaId === e.to) here = { areaId: pos.areaId, x: pos.x, y: pos.y };
          // The area banner is STORY1's (announceArea → guide.showArea), not hud.areaBanner.
          campaignAreaEntered(g, e.to);
          playChapter0(s, e.to);
          storyPlay.onArea(cache.get(e.to)?.meta.regionId);
          announceArea(e.to);
          welcome(s, e.to);
          s.requestSave();
        },
        onBlocked: (e) => s.onBlocked(e),
        interact: () => {
          // Not while a battle runs or a beaten player is on the way to the healer (FIX3a): in the
          // moment between a trainer's last line and the whiteout box, Enter re-talked to the
          // unbeaten trainer and started the battle again.
          if (!hud?.isOpen() && !waking && !inBattle) s.interact();
        },
        gateOpen: (gate, area) => s.gateOpen(gate, area),
        dispose: () => {
          window.clearInterval(classOfferTick);
          liveHost = null;
          hud?.dispose();
          hud = null;
          s.dispose();
          systems = null;
        },
      };
      return hook;
    },
  };

  /**
   * A save from inside a script (chapter 0's end, each step of a region's welcome): the world's
   * own save waits for the script to end, so this records where the player stands and writes
   * at once (the integrator's UX check: a reload right after the pick lost it).
   */
  const saveHere = async () => {
    const at = standing();
    const w = g.world.get();
    g.world.set({ ...w, position: { ...w.position, x: at.x, y: at.y, areaId: at.areaId as AreaId } });
    await save();
  };

  /** A save from the menu: the systems record the position, then write through `save`. */
  const saveNow = async () => {
    if (systems?.requestSave() === 'now') await pending;
    else await save();
  };

  let champLog: TestChampionshipLog | null = null;
  if (__TEST_HOOKS__ && typeof window !== 'undefined')
    window.__kindrelsPlay = {
      state: () => ({
        party: g.party().map((k) => ({
          formId: k.formId,
          level: k.level,
          hp: k.hp,
          maxHp: g.maxHp(k),
          region: k.capture.regionId,
        })),
        stored: g.stored().length,
        items: { ...g.items() } as Record<string, number>,
        marks: g.marks(),
        areaId: g.world.get().position.areaId,
        respawn: g.world.get().respawn,
        busy: (systems?.busy() ?? false) || waking,
        inBattle,
        battles,
        chapter0Done: g.flags.get()[CHAPTER_0_DONE as never] === true,
        story: g.story(),
        playerLook: g.playerLook(),
        playerName: g.playerName(),
        difficulty: g.difficulty(),
      }),
      lastBattle: () => last,
      menuOpen: () => hud?.isOpen() ?? false,
      trainer: () => ({
        primary: g.classes().primary,
        secondary: g.classes().secondary,
        rank: g.trainerRank(),
        ledger: g.ledger().entries.map((e) => e.kind),
      }),
      accomplish: (kind, n) => {
        for (let i = 0; i < n; i++) g.recordAccomplishment(kind as AccomplishmentKind);
      },
      give: (formId, level, where) => {
        const w = g.world.get();
        const k = createKindrel(
          {
            uid: g.mintUid(`test:${formId}:${g.party().length + g.stored().length}`),
            formId: formId as FormId,
            level,
            capture: {
              method: 'beam',
              regionId: (w.activeRegion ?? 'tidewater') as RegionId,
              gameDay: w.gameDay,
              realTime: 0,
              level,
              formId: formId as FormId,
              originalTrainer: PLAYER_ID,
            },
          },
          g.db,
        );
        if (where === 'party') g.setParty([...g.party(), k]);
        else g.setStored([...g.stored(), k]);
      },
      wild: (formId, level) => {
        const s = systems;
        if (!s) return Promise.resolve('no world');
        const w = g.world.get();
        return s.wildBattle({
          formId: formId as FormId,
          level,
          regionId: (w.activeRegion ?? 'tidewater') as RegionId,
          areaId: w.position.areaId as AreaId,
          habitatId: 'test' as never,
          climate: 'temperate' as never,
          weather: 'clear',
          period: 'day' as never,
        });
      },
      hurt: (index, hp) => g.setParty(g.party().map((k, i) => (i === index ? { ...k, hp } : k))),
      lastBattleSpeed: () => lastBattleSpeed,
      setFlag: (name, value) => {
        // The flags object is shared with the script engine, so it is set in place.
        const flags = g.flags.get() as Record<string, boolean | number>;
        flags[name] = value;
        g.flags.set(flags as never);
      },
      questIds: () => allRegionQuests().map((q) => q.id),
      quest: async (id, stage) => {
        await systems?.scripts.run([{ cmd: 'quest', quest: id, stage }], {
          region: 'hub',
          source: 'test:quest',
        });
      },
      script: async (cmds, region) => {
        await systems?.scripts.run(cmds as never, {
          region: (region ?? 'hub') as never,
          source: 'test:script',
        });
      },
      mastery: (i) => Object.fromEntries((g.party()[i]?.library ?? []).map((e) => [e.moveId, e.masteryPts])),
      tune: (i, patch) => {
        const party = g.party();
        const k = party[i];
        if (!k) return;
        let next = { ...k };
        if (patch.level !== undefined) next = { ...next, level: patch.level };
        if (patch.xpFill !== undefined)
          next = { ...next, xpInLevel: Math.floor(xpToNext(next.level) * Math.min(0.999, patch.xpFill)) };
        if (patch.ep !== undefined) next = { ...next, ep: patch.ep };
        if (patch.epToEvolve !== undefined) {
          const edge = g.db.forms.get(next.formId)?.evolutions[0];
          if (edge) next = { ...next, ep: Math.max(0, edge.ep - patch.epToEvolve) };
        }
        party[i] = next;
        g.setParty(party);
      },
      kindrel: (i) => {
        const k = g.party()[i];
        return k
          ? {
              formId: k.formId,
              ...(k.nickname !== undefined ? { nickname: k.nickname } : {}),
              level: k.level,
              ep: k.ep,
              moves: [...k.loadout.moves],
            }
          : null;
      },
      place: (areaId, x, y) => hostRef?.place(areaId as AreaId, x, y, 'down'),
      championship: (region, opts) => {
        champLog = null;
        if (uiRef)
          void runTestChampionship(g, uiRef, region as RegionId, opts).then((r) => {
            champLog = r;
          });
      },
      championshipLog: () => champLog,
      endgame: () => {
        const e = lastEndgame;
        const facilities: Record<string, { runs: number; totalWins: number; streak: number | null }> = {};
        for (const def of [...FACILITIES, LOAN_LADDER]) {
          const r = spireRecord(g, def);
          facilities[def.id] = { runs: r.runs, totalWins: r.totalWins, streak: r.run?.streak ?? null };
        }
        return {
          last: e
            ? {
                kind: e.prepared.setup.kind,
                format: e.prepared.setup.format,
                actionsPerTurn: e.prepared.setup.rules.actionsPerTurn,
                objective: e.prepared.setup.rules.objective.kind,
                foeActedTwice: e.result.commandLog.some(([, foe]) => foe.actions.length >= 2),
                switchOffer: e.prepared.setup.rules.switchOffer !== false,
                playerUids: e.prepared.setup.sides[0].roster.map((k) => k.uid as string),
                winner: e.result.winner,
                turns: e.result.turns,
              }
            : null,
          facilities,
          trials: trialsRecord(g),
          tournament: (() => {
            const r = tournamentRecord(g);
            return {
              cups: r.cups,
              titles: r.titles,
              round: tournamentMatch(g)?.label ?? null,
              finish: r.bestFinish,
            };
          })(),
          expedition: (() => {
            const site = activeExpeditionSite(g);
            const enc = currentExpeditionEncounter(g);
            return site && enc
              ? { slot: site.slot, siteArea: site.siteArea, phase: enc.phase, index: enc.index }
              : null;
          })(),
        };
      },
      master: (i, points) =>
        g.setParty(
          g
            .party()
            .map((k, j) =>
              j === i ? { ...k, library: k.library.map((e) => ({ ...e, masteryPts: points })) } : k,
            ),
        ),
      combos: (i) => {
        const k = g.party()[i];
        return k
          ? {
              combos: k.combos.map((c) => ({ comboId: c.comboId, name: c.name, tier: c.tier })),
              equipped: [...k.loadout.combos],
            }
          : null;
      },
      lastCommands: () => ({
        calls: lastCommands.flatMap((c) => (c.call ? [String(c.call.callId)] : [])),
        combos: lastCommands.flatMap((c) =>
          c.actions.flatMap((a) => (a.kind === 'combo' ? [String(a.comboId)] : [])),
        ),
      }),
      trainerBattle: (id, format) =>
        systems ? systems.trainerBattle(id, 'trainer', format) : Promise.resolve('no world'),
      battleLog: () => shownBattle?.hud.logLines() ?? [...lastBattleLog],
    };

  for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
  if (!game.scene.getScene(WORLD_SCENE_KEY)) game.scene.add(WORLD_SCENE_KEY, WorldScene, false);
  game.scene.start(WORLD_SCENE_KEY, data);
  return () => game.scene.stop(WORLD_SCENE_KEY);
}

/** The story test hooks (`&chapter=`, `&storyRegion=`, `&endgame=`; test builds only), once. */
let storyHooksApplied = false;
function storyTestStart(g: SliceGame): { areaId?: string; endgame?: boolean } | null {
  if (!__TEST_HOOKS__ || typeof location === 'undefined' || storyHooksApplied) return null;
  storyHooksApplied = true;
  return applyStoryTestHooks(g, readStoryTestHooks(location.search));
}

/** A tip over the battle screen (the practice catch): never takes input (`../battle/notes`). */
function showBattleTip(text: string): HTMLElement {
  return showBattleNote(text, { kind: 'tip' });
}

/** The starter cards' styles, once per page. */
function ensureStarterPickerCss(): void {
  if (document.getElementById('kr-starter-css')) return;
  const style = document.createElement('style');
  style.id = 'kr-starter-css';
  style.textContent = STARTER_PICKER_CSS;
  document.head.append(style);
}
