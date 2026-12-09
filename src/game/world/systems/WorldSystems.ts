/**
 * The overworld's systems (track T16): encounters, interaction, pickups, digging, fixed
 * transport, region travel and event scripts, wired to the movement system's events. No
 * Phaser here: the scene passes a `WorldHost` (placing the player, fades, its timer) and a
 * `WorldUi` (dialogue), so the same code runs in unit tests.
 *
 * While a battle, a dialogue, a ride or a script is under way the systems are `busy`, and the
 * scene gives the player no movement.
 */

import type { BattleFormat, BattleKind, BattleRequest } from '../../../contracts/battle';
import {
  type AreaId,
  type FlagId,
  type HabitatId,
  type ItemId,
  isRegionId,
  type RegionId,
  rulesPresetId,
  type TrainerId,
} from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import type { SliceHandle } from '../../../contracts/save';
import type {
  Capability,
  FlagState,
  HabitatDef,
  WildEncounter,
  WorldEvents,
  WorldState,
} from '../../../contracts/world';
import { presetIdFor } from '../../../engine/battle/features/presets';
import {
  type EventRuntime,
  evalScriptExpr,
  type QuestDef,
  ScriptEngine,
  type TriggerDef,
} from '../../../engine/script';
import {
  type EncounterContext,
  EncounterTracker,
  type EvoPlace,
  encounterItemMod,
  evoPlaceAt,
  makeEncounter,
  periodAt,
  type WeatherTable,
  weatherAt,
} from '../../../engine/world/encounters';
import {
  type AreaLookup,
  type CompiledArea,
  type CompiledGate,
  DIR_DELTA,
  type Direction,
} from '../../../engine/world/format';
import {
  addSteps,
  adoptLegacyWorldFlags,
  championshipFlag,
  gateClosedReason,
  gateOpen,
  LEGACY_STEPS_WALKED_FLAG,
  lastDugAt,
  recordAreaVisit,
  recordDig,
  recordDiscovery,
  regionBand,
  startExpedition,
  startRevisit,
  stepsWalkedOf,
  trainerDefeatedFlag,
  tryCompleteRegion,
} from '../../../engine/world/travel';
import {
  capabilitiesFrom,
  DEFAULT_DIG_WEIGHTS,
  type DigLedger,
  type DigTable,
  destinations,
  digSpot,
  digSpotKey,
  planRide,
  stopAt,
  type TransportLine,
  type TravelItemRef,
} from '../../../engine/world/traversal';
import { afterDialogue } from '../../ui/kit/burst';
import { resetScenes, sceneBegin, sceneEnd } from '../../ui/seenLines';

import { type BattleLauncherPort, WILD_RULES_PRESET } from './launcher';
import { pickupFlag } from './pickupFlag';
import type { WorldUi } from './ui';

/** `lastTalk` when the re-open guard covers every object (`holdTalk`). */
const ANY_TALK = '*';

/** What the systems need from the scene. */
export interface WorldHost {
  lookup: AreaLookup;
  area(): CompiledArea;
  player(): { x: number; y: number; facing: Direction };
  place(areaId: AreaId, x: number, y: number, facing?: Direction): void;
  fade(to: 'out' | 'in', ms: number): Promise<void>;
  /** Waits on the scene's clock. */
  wait(ms: number): Promise<void>;
  /** Stops drawing a ground object once it is taken. */
  hideObject(areaId: AreaId, objectId: string): void;
  /**
   * Walks the NPC `id` of the current area along `path`, one tile per step at walk speed;
   * resolves when it is done (blocked steps are retried briefly, then skipped).
   */
  moveNpc(id: string, path: readonly Direction[]): Promise<void>;
  /** Turns the NPC `id` of the current area. */
  faceNpc(id: string, dir: Direction): void;
  /** The NPC standing at (x, y) of the current area now (a moved NPC is found at its new tile). */
  npcAt(x: number, y: number): string | undefined;
  /** Where the NPC `id` of the current area stands now, and its own facing. */
  npcPlace(id: string): { x: number; y: number; facing: Direction } | undefined;
  /** Walks the player along `path` at walk speed, in place of input; resolves when done. */
  walkPlayer(path: readonly Direction[]): Promise<void>;
  /** Turns the player. */
  facePlayer(dir: Direction): void;
  /** The player said No to boarding facing `dir`: the movement system does not ask again there. */
  declineBoard?(dir: Direction): void;
  /**
   * Shows `emote` (such as "!") over the NPC `id` of the current area for `ms`; resolves when it
   * is gone. Hosts without it only wait.
   */
  emote?(id: string, emote: string, ms: number): Promise<void>;
  /**
   * Pans the camera (track STORY2): to the NPC or player `actor`, or to the tile (x, y), over
   * `ms`, and holds it there; `reset` pans back and follows the player again. Hosts without it
   * only wait.
   */
  camera?(c: { actor?: string; x?: number; y?: number; reset?: boolean; ms: number }): Promise<void>;
  /**
   * Brings a story actor in (track STORY2): it appears up to `steps` tiles away on the `from`
   * side of the player and walks up beside them; both turn to face each other.
   */
  enterActor?(id: string, from: Direction, steps: number): Promise<void>;
  /** Walks a story actor `steps` tiles away (towards `dir`, else back the way it came) and removes it. */
  leaveActor?(id: string, steps: number, dir?: Direction): Promise<void>;
  /**
   * An escorted person walks behind the player, one tile back, until `unfollow` (track
   * TOWNLIFE-CORE). Not saved: after a reload the escort's arrival scene walks them in instead.
   */
  follow?(id: string): void;
  unfollow?(): void;
}

/** The story's staging commands (track STORY2): a story actor walks in, or walks off. */
export const STAGE_ENTER_COMMAND = 'stage.enter';
export const STAGE_LEAVE_COMMAND = 'stage.leave';
/** An escort walks behind the player (track TOWNLIFE-CORE; `content/_lib/quests.ts`). */
export const FOLLOW_COMMAND = 'townlife.follow';
export const UNFOLLOW_COMMAND = 'townlife.unfollow';

/** How long an emote stays up: a trainer's "!" is also the pause before its challenge (FIX1). */
export const EMOTE_MS = 800;

/** The actor id scripts use for the player (`moveActor { actor: 'player' }`). */
export const PLAYER_ACTOR = 'player';

/** The player's items (the `inventory` slice is creatures-progression's). */
export interface WorldInventory {
  count(id: ItemId): number;
  add(id: ItemId, n: number): void;
  /** False, and nothing removed, when there are too few. */
  remove(id: ItemId, n: number): boolean;
  /** Items switched on, such as the Hush Charm. */
  active(): ReadonlySet<ItemId>;
}

/** Time comes in from the game; the engine never reads the clock. */
export interface WorldClock {
  minuteOfDay(): number;
  /** The in-game day for the weather (see `WorldState.gameDay`). */
  day(): number;
  alwaysDay(): boolean;
}

export type WorldEventSink = { [K in keyof WorldEvents]?: (e: WorldEvents[K]) => void };

export interface WorldSystemsOptions {
  host: WorldHost;
  ui: WorldUi;
  launcher: BattleLauncherPort;
  world: SliceHandle<WorldState>;
  flags: SliceHandle<FlagState>;
  inventory: WorldInventory;
  /** The world's random stream; the systems fork their own labelled streams from it. */
  rng: Rng;
  /** The save's seed, for the weather. */
  seed: number;
  clock: WorldClock;
  habitats: readonly HabitatDef[];
  triggers?: readonly TriggerDef[];
  quests?: readonly QuestDef[];
  transport?: readonly TransportLine[];
  digTable?: (areaId: AreaId) => DigTable;
  weatherOverrides?: ReadonlyMap<string, WeatherTable>;
  travelItems?: readonly TravelItemRef[];
  /** The Hush Charm's item id, once the items track defines it. */
  hushCharmId?: ItemId | null;
  /** The display name of an item, for the "Found …" line; the id when absent. */
  itemName?: (id: ItemId) => string;
  /** Each region's core story flags (with the championship, they complete the region). */
  coreFlags?: Partial<Record<RegionId, readonly FlagId[]>>;
  save?: () => void | Promise<void>;
  events?: WorldEventSink;
  /**
   * The town services behind the script commands `heal {}` and `shop { shop }` (track STORY1):
   * the game heals the party and runs its shop. Without them `heal` only waits and `shop` says
   * a line, as before.
   */
  services?: {
    heal?(): Promise<void>;
    shop?(shopId: string): Promise<void>;
  };
  /**
   * A step's own encounter, asked before the wild roll (track ENDGAME: a rare expedition's
   * site). `battle`: it started one, so the step ends there; `quiet`: no wild roll on this
   * step; `none` (or absent): the usual roll.
   */
  stepEncounter?(e: { areaId: AreaId; x: number; y: number }): 'none' | 'quiet' | 'battle';
}

/**
 * The flag that counted every step walked before world slice v2; the count now lives in
 * `WorldState.stepsWalked`. Kept for older callers; an old save's value is adopted on start.
 */
export const STEPS_WALKED_FLAG = LEGACY_STEPS_WALKED_FLAG;

export { pickupFlag };

/** How far from the person who hands it over a `via: 'npc'` item may lie (tiles, Manhattan). */
export const HANDOVER_REACH = 2;

/** Default lines (strings for the UI pass; the strings table is ui-ux's). */
export const WORLD_TEXT = {
  gateLocked: 'The way back stays shut until this expedition is complete.',
  gateNotOpen: 'The travel desk at the university arranges journeys from here.',
  gateFlag: 'The way is closed for now.',
  /** Stepping from dry land onto water with the skiff (PERFBAL; speedrun-g bug 6). */
  boardAsk: 'Board the skiff?',
  boardYes: 'Yes',
  boardNo: 'No',
  found: (itemName: string) => `Found ${itemName}.`,
  foundMany: (itemName: string, n: number) => `Found ${itemName} ×${n}.`,
  received: (itemName: string, n: number) =>
    n > 1 ? `You received ${itemName} ×${n}.` : `You received ${itemName}.`,
  /** A hidden item, found by inspecting its tile. */
  sparkle: 'Something sparkles here…',
  digNeedsPick: 'The ground looks soft. A digging tool would help.',
  digNotReady: 'This spot has been dug recently.',
  dug: (what: string) => `Dug up ${what}.`,
  riding: (line: string) => `Riding the ${line}…`,
  /** A step a travel item would allow (FIX-PROGRESS). */
  needs: (cap: string, item: string | null) => {
    const what = item ? `a ${item}` : 'the right gear';
    const act: Record<string, string> = {
      climb: 'to climb this',
      water: 'to cross the water',
      dive: 'to dive here',
      light: 'to go into the dark',
    };
    return `You need ${what} ${act[cap] ?? 'to go this way'}.`;
  },
} as const;

export interface WorldSystemsSnapshot {
  busy: boolean;
  stepsWalked: number;
  encounters: number;
  scripts: number;
}

export class WorldSystems {
  readonly encounters: WildEncounter[] = [];
  readonly scripts: ScriptEngine;
  private readonly o: WorldSystemsOptions;
  private readonly habitats: ReadonlyMap<HabitatId, HabitatDef>;
  private readonly tracker = new EncounterTracker();
  private readonly encounterRng: Rng;
  private readonly digRng: Rng;
  private readonly flags: FlagState;
  private busyCount = 0;
  /** Scripted player walks under way: their steps count, but roll nothing and run no triggers. */
  private scriptedWalks = 0;
  private closedGateShown: string | null = null;

  constructor(opts: WorldSystemsOptions) {
    this.o = opts;
    this.habitats = new Map(opts.habitats.map((h) => [h.id, h]));
    this.encounterRng = opts.rng.fork('encounters');
    this.digRng = opts.rng.fork('dig');
    // Before world slice v2 the step count and dig ledger were flags; move them over once.
    const legacy = adoptLegacyWorldFlags(opts.world.get(), opts.flags.get());
    if (legacy.adopted) {
      opts.world.set(legacy.world);
      opts.flags.set(legacy.flags);
    }
    this.flags = opts.flags.get();
    resetScenes();
    this.scripts = new ScriptEngine({
      runtime: this.runtime(),
      flags: this.flags,
      quests: { ...opts.world.get().quests },
      questDefs: opts.quests ?? [],
      triggers: opts.triggers ?? [],
      save: () => this.save(),
      listeners: {
        questStage: (e) => {
          this.updateWorld((w) => ({ ...w, quests: { ...w.quests, [e.questId]: e.stage } }));
          opts.events?.questStage?.(e);
        },
        // "Skip scene" covers one script's read boxes (FIX-DIALOGUE, ../../ui/seenLines).
        scriptStart: () => sceneBegin(),
        scriptEnd: () => {
          sceneEnd();
          this.checkCompletion();
        },
      },
    });
    this.registerTravelCommands();
  }

  // ---- State -----------------------------------------------------------------------------

  /** The object whose dialogue Confirm opened last (`area/object`). */
  private lastTalk: string | null = null;

  /**
   * The Confirm burst that read the last box of a scene the world did not start from an object
   * (a whiteout's wake at the healer) opens nothing until the player pauses (FIX-DIALOGUE;
   * speedruns fjord and first-wilds: a stray Enter replayed the healer facing the player).
   */
  holdTalk(): void {
    this.lastTalk = ANY_TALK;
    afterDialogue.hold();
  }

  busy(): boolean {
    return this.busyCount > 0 || this.scripts.running;
  }

  snapshot(): WorldSystemsSnapshot {
    return {
      busy: this.busy(),
      stepsWalked: this.stepsWalked(),
      encounters: this.encounters.length,
      scripts: this.scripts.log.length,
    };
  }

  stepsWalked(): number {
    return stepsWalkedOf(this.world());
  }

  /** Records a first discovery in the world state and tells the listeners; repeats are ignored. */
  private discover(e: WorldEvents['discover']): void {
    const r = recordDiscovery(this.world(), e.kind, e.id);
    if (!r.first) return;
    this.o.world.set(r.world);
    this.o.events?.discover?.(e);
  }

  caps() {
    return capabilitiesFrom((id) => this.o.inventory.count(id) > 0, this.o.travelItems);
  }

  private world(): WorldState {
    return this.o.world.get();
  }

  private updateWorld(f: (w: WorldState) => WorldState): void {
    this.o.world.set(f(this.world()));
  }

  /** Asks for a save; deferred while a script runs. */
  requestSave(): 'now' | 'deferred' {
    return this.scripts.requestSave();
  }

  private async save(): Promise<void> {
    const p = this.o.host.player();
    this.updateWorld((w) => ({
      ...w,
      position: { areaId: this.o.host.area().meta.id as AreaId, x: p.x, y: p.y, facing: p.facing },
    }));
    this.o.flags.set(this.flags);
    await this.o.save?.();
  }

  private async during<T>(f: () => Promise<T>): Promise<T> {
    this.busyCount++;
    try {
      return await f();
    } finally {
      this.busyCount--;
      // The conversation's re-open guard counts from when the world is free again, not from its
      // last box (FIX-DIALOGUE: a healer's heal and glow ran on after the last line).
      afterDialogue.extend();
    }
  }

  private regionOf(area: CompiledArea): RegionId | 'hub' {
    return area.meta.regionId;
  }

  // ---- Movement events -------------------------------------------------------------------

  private encounterContext(area: CompiledArea, x: number, y: number): EncounterContext | null {
    const region = area.meta.regionId;
    if (!isRegionId(region)) return null;
    const c = this.o.clock;
    return {
      area,
      x,
      y,
      habitats: this.habitats,
      band: regionBand(this.world(), region),
      period: periodAt(c.minuteOfDay(), { alwaysDay: c.alwaysDay() }),
      day: c.day(),
      seed: this.o.seed,
      itemMod: encounterItemMod(this.o.inventory.active(), this.o.hushCharmId ?? null),
      ...(this.o.weatherOverrides ? { weatherOverrides: this.o.weatherOverrides } : {}),
    };
  }

  /**
   * Where the player stands, for conditional evolution (track EVO): the habitat, climate,
   * underground flag and weather of the player's tile. Null when the host has no area yet.
   */
  evoPlace(): EvoPlace | null {
    try {
      const area = this.o.host.area();
      const p = this.o.host.player();
      const c = this.o.clock;
      return evoPlaceAt({
        area,
        x: p.x,
        y: p.y,
        habitats: this.habitats,
        day: c.day(),
        period: periodAt(c.minuteOfDay(), { alwaysDay: c.alwaysDay() }),
        seed: this.o.seed,
        ...(this.o.weatherOverrides ? { weatherOverrides: this.o.weatherOverrides } : {}),
      });
    } catch {
      return null;
    }
  }

  /** A finished step: counts it, picks up items, rolls an encounter, runs tile triggers. */
  onStepEnd(e: { areaId: AreaId; x: number; y: number; distance: number }): void {
    this.closedGateShown = null;
    this.updateWorld((w) => addSteps(w, e.distance));
    this.o.events?.step?.({ areaId: e.areaId, distance: e.distance });
    if (this.scriptedWalks > 0) return;
    const area = this.o.host.area();
    if (area.meta.id !== e.areaId) return; // a warp moved the player on; the next area's turn
    // Visible items are picked up by walking onto them; hidden ones only by inspecting.
    const item = area.objects.find(
      (o) => o.kind === 'item' && o.x === e.x && o.y === e.y && !o.hidden && this.present(area, o),
    );
    if (item?.kind === 'item' && (item.via ?? 'pickup') === 'pickup')
      void this.pickUp(area, item.id, item.itemId, item.qty ?? 1);

    const own = this.o.stepEncounter?.({ areaId: e.areaId, x: e.x, y: e.y }) ?? 'none';
    if (own === 'battle') return;
    const ctx = own === 'quiet' ? null : this.encounterContext(area, e.x, e.y);
    const enc = ctx ? this.tracker.step(ctx, this.encounterRng) : null;
    if (enc) {
      void this.wildBattle(enc);
      return;
    }
    this.scripts.enterTile(area.meta.id, e.x, e.y);
    // Where each NPC stands now: one a script walked is seen from its new tile.
    this.scripts.sight(area, { x: e.x, y: e.y }, (id) => this.o.host.npcPlace(id));
  }

  /** Entering an area: records the visit, tells the region, runs area triggers. */
  onAreaChange(e: { from: AreaId; to: AreaId }): void {
    const area = this.o.host.lookup(e.to);
    if (!area) return;
    const region = this.regionOf(area);
    const fromRegion = this.o.host.lookup(e.from)?.meta.regionId;
    if (isRegionId(region) && this.world().regions[region]) {
      const first = (this.world().regions[region]?.visitedAreas.length ?? 0) === 0;
      if (fromRegion !== region) this.o.events?.enterRegion?.({ regionId: region, first });
      const r = recordAreaVisit(this.world(), region, e.to);
      if (r.first) {
        this.o.world.set(r.world);
        this.discover({ kind: 'area', id: e.to });
      }
    }
    this.scripts.enterArea(e.to);
  }

  /** Whether a gate is open (the travel system's expedition lock plus the gate's flag). */
  gateOpen(gate: CompiledGate, area: CompiledArea): boolean {
    return gateOpen(this.world(), this.regionOf(area), gate, this.flags);
  }

  /** The movement system was blocked; a closed gate says why, once per approach. */
  onBlocked(e: { reason: string; gate?: CompiledGate; dir?: Direction; capability?: Capability }): void {
    if (e.reason === 'board') {
      this.askBoard(e.dir);
      return;
    }
    if (e.reason === 'capability' && e.capability) {
      this.needCapability(e.capability);
      return;
    }
    if (e.reason !== 'gate-closed' || !e.gate || this.busy()) return;
    if (this.closedGateShown === e.gate.id) return;
    this.closedGateShown = e.gate.id;
    const why = gateClosedReason(this.world(), this.regionOf(this.o.host.area()), e.gate, this.flags);
    const text =
      e.gate.closedText ??
      (why === 'expedition-lock'
        ? WORLD_TEXT.gateLocked
        : why === 'flag'
          ? WORLD_TEXT.gateFlag
          : WORLD_TEXT.gateNotOpen);
    void this.during(() => this.o.ui.say(undefined, [text]));
  }

  /**
   * A step a travel item would allow says which item, once per approach (FIX-PROGRESS;
   * speedrun-canopy: the Highbough vine ladder blocked the player with no word). Water only
   * toasts, so walking along a shore is not interrupted.
   */
  private needCapability(cap: Capability): void {
    if (this.busy()) return;
    const key = `cap:${cap}`;
    if (this.closedGateShown === key) return;
    this.closedGateShown = key;
    const ref = (this.o.travelItems ?? []).find((t) => t.capability === cap);
    const name = ref ? (this.o.itemName?.(ref.itemId) ?? String(ref.itemId)) : null;
    const text = WORLD_TEXT.needs(cap, name);
    if (cap === 'water') this.o.ui.toast(text);
    else void this.during(() => this.o.ui.say(undefined, [text]));
  }

  /**
   * A step from dry land onto water asks first (PERFBAL, integrator ruling; speedrun-g bug 6: a
   * Down step off a pier silently put the player in open water). Yes walks the one step onto the
   * water; No keeps the player ashore, and holding the key there does not ask again.
   */
  private askBoard(dir: Direction | undefined): void {
    if (!dir || this.busy()) return;
    void this.during(async () => {
      // Cancel (Esc, B) means No; the focus starts on Yes; Confirm presses from just before the
      // prompt do not answer it (track FIX-MOVEMENT; speedrun-tidewater).
      const i = await this.o.ui.choose(
        undefined,
        [WORLD_TEXT.boardAsk],
        [WORLD_TEXT.boardYes, WORLD_TEXT.boardNo],
        1,
        { initial: 0, guard: true },
      );
      if (i === 0) await this.walkPlayer([dir]);
      else this.o.host.declineBoard?.(dir);
    });
  }

  // ---- Interaction -----------------------------------------------------------------------

  /** Confirm on the overworld: the object, stop or dig spot in front (or underfoot). */
  interact(): void {
    if (this.busy()) {
      // A press while a conversation finishes is part of the burst that closed it (FIX-DIALOGUE).
      afterDialogue.extend();
      return;
    }
    const area = this.o.host.area();
    const p = this.o.host.player();
    const { dx, dy } = DIR_DELTA[p.facing];
    const fx = p.x + dx;
    const fy = p.y + dy;
    // NPCs by where they stand now (a script may have walked one); other objects where authored.
    const npcId = this.o.host.npcAt(fx, fy);
    const ahead =
      npcId !== undefined
        ? area.objects.find((o) => o.kind === 'npc' && o.id === npcId)
        : area.objects.find((o) => o.x === fx && o.y === fy && o.kind !== 'npc' && this.present(area, o));
    // Underfoot: a dig spot, or an item the player stands on (FIX-PROGRESS: a rack's Grapple
    // Line on open ground, where the goal line ends, answered nothing to Confirm).
    const under = area.objects.find(
      (o) =>
        o.x === p.x &&
        o.y === p.y &&
        (o.kind === 'dig' || (o.kind === 'item' && this.present(area, o) && !this.taken(area, o.id))),
    );
    const obj = ahead ?? under;
    // The Confirm burst that closed this object's dialogue does not open it again (FIX3b: Enter on
    // the healer's last line started the speech over); a pause, or another object, does.
    const key = obj ? `${area.meta.id}/${obj.id}` : null;
    if (key !== null && (key === this.lastTalk || this.lastTalk === ANY_TALK) && !afterDialogue.pass())
      return;
    if (obj && this.scripts.interact(area.meta.id, obj.id) > 0) {
      this.lastTalk = key;
      if (obj.kind === 'npc') void this.handOver(area, obj.id);
      // The re-open guard counts from the script's end (FIX-DIALOGUE; see `during`).
      void this.scripts.idle().then(() => afterDialogue.extend());
      return;
    }
    if (obj?.kind === 'npc') void this.handOver(area, obj.id);
    if (obj?.kind === 'sign') {
      this.lastTalk = key;
      void this.during(() => this.o.ui.say(undefined, [obj.text]));
      return;
    }
    if (obj?.kind === 'item') {
      void this.pickUp(area, obj.id, obj.itemId, obj.qty ?? 1, obj.hidden === true);
      return;
    }
    if (obj?.kind === 'dig') {
      void this.dig(area, obj.id);
      return;
    }
    const stop = stopAt(this.o.transport ?? [], area.meta.id, fx, fy);
    if (stop) void this.ride(stop.line, stop.stop.id);
  }

  /**
   * Whether an object is in the world now: an item with a `when` (a side quest's find) only
   * while its expression holds (track NPC-CORE). Taken items stay listed; `pickUp` checks them.
   */
  private present(area: CompiledArea, o: CompiledArea['objects'][number]): boolean {
    if (o.kind !== 'item' || o.when === undefined) return true;
    return evalScriptExpr(o.when, this.flags, area.meta.regionId);
  }

  private taken(area: CompiledArea, objectId: string): boolean {
    return this.flags[pickupFlag(area.meta.id, objectId)] === true;
  }

  /**
   * After talking to someone, the items they hand over (`via: 'npc'`, the contract's "handed
   * over by a fixed NPC"): each not-yet-taken one lying within `HANDOVER_REACH` tiles whose
   * nearest person is this one (FIX-PROGRESS; speedrun-canopy bug A: the Rootfall ranger said
   * "take a grapple line from the rack" and gave nothing).
   */
  private async handOver(area: CompiledArea, npcId: string): Promise<void> {
    const npcs = area.objects.filter((o) => o.kind === 'npc');
    const me = npcs.find((o) => o.id === npcId);
    if (!me) return;
    const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    const mine = area.objects.filter(
      (o) =>
        o.kind === 'item' &&
        o.via === 'npc' &&
        this.present(area, o) &&
        !this.taken(area, o.id) &&
        dist(o, me) <= HANDOVER_REACH &&
        npcs.every((n) => dist(o, n) >= dist(o, me)),
    );
    if (mine.length === 0) return;
    await this.scripts.idle();
    for (const o of mine)
      if (o.kind === 'item' && this.o.host.area() === area)
        await this.pickUp(area, o.id, o.itemId, o.qty ?? 1, false, true);
  }

  private async pickUp(
    area: CompiledArea,
    objectId: string,
    itemId: string,
    qty = 1,
    hidden = false,
    handed = false,
  ): Promise<void> {
    const flag = pickupFlag(area.meta.id, objectId);
    if (this.flags[flag]) return;
    this.o.inventory.add(itemId as ItemId, qty);
    this.o.host.hideObject(area.meta.id as AreaId, objectId);
    // The flag after the item is in the bag: a quest stage it completes sees the item there.
    this.scripts.setFlag(flag, true);
    const name = this.o.itemName?.(itemId as ItemId) ?? itemId;
    const found = handed
      ? WORLD_TEXT.received(name, qty)
      : qty > 1
        ? WORLD_TEXT.foundMany(name, qty)
        : WORLD_TEXT.found(name);
    await this.during(() => this.o.ui.say(undefined, hidden ? [WORLD_TEXT.sparkle, found] : [found]));
  }

  private async dig(area: CompiledArea, objectId: string): Promise<void> {
    const spot = digSpotKey(area.meta.id, objectId);
    const ledger: DigLedger = {
      lastDug: (s) => lastDugAt(this.world(), s),
      record: (s, n) => this.updateWorld((w) => recordDig(w, s, n)),
    };
    const table = this.o.digTable?.(area.meta.id as AreaId) ?? DEFAULT_DIG_WEIGHTS;
    const r = digSpot(spot, ledger, this.stepsWalked(), table, this.caps(), this.digRng);
    if (!r.ok) {
      const text = r.reason === 'no-capability' ? WORLD_TEXT.digNeedsPick : WORLD_TEXT.digNotReady;
      await this.during(() => this.o.ui.say(undefined, [text]));
      return;
    }
    if (r.firstDig) this.discover({ kind: 'dig', id: spot });
    if (r.kind === 'encounter') {
      const p = this.o.host.player();
      const ctx = this.encounterContext(area, p.x, p.y);
      const habitat = [...this.habitats.values()].find(
        (h) => h.method === 'dig' && area.habitats.some((z) => z.habitatId === h.id),
      );
      const slot = habitat?.slots[0];
      if (ctx && habitat && slot) {
        const enc = makeEncounter(ctx, habitat, slot, weatherAt(ctx), this.digRng);
        if (enc) await this.wildBattle(enc);
        return;
      }
    }
    if (r.itemId) this.o.inventory.add(r.itemId, 1);
    await this.during(() => this.o.ui.say(undefined, [WORLD_TEXT.dug(r.itemId ?? r.kind)]));
  }

  private async ride(line: TransportLine, fromId: string): Promise<void> {
    await this.during(async () => {
      const options = destinations(line, fromId);
      let to = options[0];
      if (options.length > 1) {
        const i = await this.o.ui.choose(
          undefined,
          [line.name],
          options.map((s) => s.name),
        );
        to = options[i];
      }
      if (!to) return;
      const r = planRide(line, fromId, to.id);
      await this.o.host.fade('out', 150);
      this.o.ui.toast(WORLD_TEXT.riding(line.name));
      await this.o.host.wait(r.durationMs);
      this.o.host.place(r.arrival.areaId, r.arrival.x, r.arrival.y, r.arrival.facing);
      await this.o.host.fade('in', 150);
    });
  }

  // ---- Battles ---------------------------------------------------------------------------

  private environmentHere() {
    const area = this.o.host.area();
    const p = this.o.host.player();
    const ctx = this.encounterContext(area, p.x, p.y);
    return { weather: ctx ? weatherAt(ctx) : ('clear' as const) };
  }

  /** Starts a wild battle through the launcher; grace steps follow it. */
  wildBattle(enc: WildEncounter): Promise<'won' | 'lost' | 'caught' | 'fled'> {
    this.encounters.push(enc);
    const req: BattleRequest = {
      kind: 'wild',
      format: 'singles',
      wild: enc,
      rulesPreset: WILD_RULES_PRESET,
      environment: { weather: enc.weather },
    };
    return this.during(async () => {
      const result = await this.o.launcher(req);
      this.tracker.afterBattle();
      if (result.captured) return 'caught';
      if (result.endReason === 'run') return 'fled';
      return result.winner === 0 ? 'won' : 'lost';
    });
  }

  /** A trainer battle from a script; a win marks the trainer defeated for good. */
  trainerBattle(
    trainerId: string,
    kind: BattleKind,
    format: BattleFormat,
    extra: { preset?: string; allyTrainerId?: string } = {},
  ): Promise<'won' | 'lost'> {
    const req: BattleRequest = {
      kind,
      format,
      trainerIds: [trainerId as TrainerId],
      // A set piece may name a rules variant (survive, guard an ally; §17 v0.35).
      rulesPreset: extra.preset ? rulesPresetId(extra.preset) : presetIdFor(kind),
      ...(extra.allyTrainerId ? { allyTrainerId: extra.allyTrainerId as TrainerId } : {}),
      environment: this.environmentHere(),
    };
    return this.during(async () => {
      const result = await this.o.launcher(req);
      this.tracker.afterBattle();
      const won = result.winner === 0;
      if (won) this.scripts.setFlag(trainerDefeatedFlag(trainerId), true);
      return won ? 'won' : 'lost';
    });
  }

  // ---- Travel ----------------------------------------------------------------------------

  /** The championship track reports a won championship; the region may now complete. */
  onChampionshipComplete(regionId: RegionId): void {
    this.scripts.setFlag(championshipFlag(regionId), true);
    this.checkCompletion();
  }

  private checkCompletion(): void {
    const active = this.world().activeRegion;
    if (!active) return;
    const next = tryCompleteRegion(this.world(), active, this.flags, this.o.coreFlags?.[active] ?? []);
    if (next !== this.world()) this.o.world.set(next);
  }

  private registerTravelCommands(): void {
    const regionArg = (v: unknown): RegionId => {
      if (typeof v !== 'string' || !isRegionId(v)) throw new Error(`not a region: ${String(v)}`);
      return v;
    };
    // The story's staging (track STORY2): `stage.enter { actor, from?, steps? }` and
    // `stage.leave { actor, steps?, dir? }`. Hosts without actors only take the walk's time.
    const dirArg = (v: unknown): Direction | undefined =>
      v === 'up' || v === 'down' || v === 'left' || v === 'right' ? v : undefined;
    this.scripts.registerCommand(STAGE_ENTER_COMMAND, async (c) => {
      const steps = typeof c.steps === 'number' ? Math.max(1, Math.min(8, Math.floor(c.steps))) : 4;
      const actor = String(c.actor);
      const host = this.o.host;
      await (host.enterActor
        ? host.enterActor(actor, dirArg(c.from) ?? 'left', steps)
        : host.wait(steps * 250));
    });
    this.scripts.registerCommand(STAGE_LEAVE_COMMAND, async (c) => {
      const steps = typeof c.steps === 'number' ? Math.max(1, Math.min(8, Math.floor(c.steps))) : 4;
      const host = this.o.host;
      await (host.leaveActor
        ? host.leaveActor(String(c.actor), steps, dirArg(c.dir))
        : host.wait(steps * 250));
    });
    // Escorts (track TOWNLIFE-CORE): `townlife.follow { actor }` and `townlife.unfollow`.
    this.scripts.registerCommand(FOLLOW_COMMAND, (c) => this.o.host.follow?.(String(c.actor)));
    this.scripts.registerCommand(UNFOLLOW_COMMAND, () => this.o.host.unfollow?.());
    // The travel desk: `travel.expedition { region }` and `travel.revisit { region }`.
    this.scripts.registerCommand('travel.expedition', (c) => {
      const id = regionArg(c.region);
      this.updateWorld((w) => startExpedition(w, id));
    });
    this.scripts.registerCommand('travel.revisit', (c) => {
      this.updateWorld((w) => startRevisit(w, regionArg(c.region)));
    });
  }

  // ---- The script runtime ----------------------------------------------------------------

  private runtime(): EventRuntime {
    const host = this.o.host;
    const ui = this.o.ui;
    return {
      say: (speaker, lines) => ui.say(speaker, lines),
      choose: (speaker, lines, options) => ui.choose(speaker, lines, options),
      battle: (r) =>
        this.trainerBattle(r.trainerId, r.kind, r.format, {
          ...(r.preset ? { preset: r.preset } : {}),
          ...(r.allyTrainerId ? { allyTrainerId: r.allyTrainerId } : {}),
        }),
      wildBattle: async (r) => {
        const area = host.area();
        const p = host.player();
        const ctx = this.encounterContext(area, p.x, p.y);
        const region = area.meta.regionId;
        if (!ctx || !isRegionId(region)) return 'fled';
        const habitat: HabitatDef = {
          id: 'scripted' as HabitatId,
          regionId: region,
          climate: area.meta.climate ?? 'plains',
          biome: 'scripted',
          underground: area.meta.kind === 'underground',
          method: 'static',
          slots: [
            {
              formId: r.formId as never,
              weight: 1,
              relLevel: r.relLevel ?? [500, 500],
              rarity: 'rare',
            },
          ],
        };
        const slot = habitat.slots[0];
        const enc = slot ? makeEncounter(ctx, habitat, slot, weatherAt(ctx), this.encounterRng) : null;
        if (!enc) return 'fled';
        return this.wildBattle(r.level !== undefined ? { ...enc, level: r.level } : enc);
      },
      // A gift or a reward says what the player received (track NPC-CORE).
      give: async (id, n) => {
        this.o.inventory.add(id as ItemId, n);
        const name = this.o.itemName?.(id as ItemId) ?? id;
        await ui.say(undefined, [WORLD_TEXT.received(name, n)]);
      },
      take: (id, n) => this.o.inventory.remove(id as ItemId, n),
      // Actors walk and turn (track C1); an emote shows over its NPC (FIX1) and takes its time.
      moveActor: (actor, path) =>
        actor === PLAYER_ACTOR ? this.walkPlayer(path) : host.moveNpc(actor, path),
      face: (actor, dir) => (actor === PLAYER_ACTOR ? host.facePlayer(dir) : host.faceNpc(actor, dir)),
      camera: (c) => (host.camera ? host.camera(c) : host.wait(c.ms)),
      fade: (to, ms) => host.fade(to, ms),
      wait: (ms) => host.wait(ms),
      emote: (actor, emote) => (host.emote ? host.emote(actor, emote, EMOTE_MS) : host.wait(EMOTE_MS)),
      music: () => undefined,
      sfx: () => undefined,
      warp: async (to) => {
        await host.fade('out', 150);
        host.place(to.areaId as AreaId, to.x, to.y, to.facing);
        await host.fade('in', 150);
      },
      setRespawn: (areaId) => this.updateWorld((w) => ({ ...w, respawn: areaId as AreaId })),
      heal: () => this.o.services?.heal?.() ?? host.wait(300),
      shop: (id) =>
        this.o.services?.shop?.(id) ?? ui.say(undefined, ['The shop opens with the shop screens.']),
      cutscene: () => host.wait(0),
    };
  }

  private async walkPlayer(path: readonly Direction[]): Promise<void> {
    this.scriptedWalks++;
    try {
      await this.o.host.walkPlayer(path);
    } finally {
      this.scriptedWalks--;
    }
  }

  dispose(): void {
    this.o.ui.dispose?.();
  }
}
