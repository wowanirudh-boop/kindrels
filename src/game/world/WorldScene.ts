/**
 * The overworld scene (world-regions draft §3.1). It is never restarted for a map change: a
 * transition swaps the area in place (seams without a fade, doors and gates with a 150 ms
 * fade), so movement, facing and the held Run key carry straight through. Input comes from
 * the window-level input service; this scene adds no key listeners of its own.
 */
import Phaser from 'phaser';
import type { CharacterLook } from '../../../content/art/characters/types';
import { TILE_FLAGS } from '../../contracts/area';
import type { AreaId } from '../../contracts/ids';
import type { InputService } from '../../contracts/input';
import type { Capability, FlagState } from '../../contracts/world';
import { evalScriptExpr } from '../../engine/script';
import {
  type CompiledArea,
  DIR_DELTA,
  type Direction,
  flagsAt,
  inBounds,
  seamShift,
} from '../../engine/world/format';
import { trainerDefeatedFlag } from '../../engine/world/travel';
import { createInputScope, getInput } from '../../platform/input';
import { getViewport, safeSize } from '../../platform/viewport';
import { worldAudio } from '../audio/hooks';
import { MoveIntent } from './moveIntent';
import { ActorSprite, PLAYER_MOTIONS } from './render/actors/ActorSprite';
import { playerLook } from './render/actors/resolve';
import { ActorStage } from './render/actors/stage';
import { AreaView, actorDepth, OVERHEAD_DEPTH } from './render/areaView';
import { SkiffSprite } from './render/skiff';
import { TILE_PX } from './render/tileset';
import type { AreaCache } from './sim/areaCache';
import { avoidVoid, type Bounds, DEADZONE_TILES, easeJump, followCamera, worldZoom } from './sim/camera';
import { entryPlan, NpcWalks } from './sim/npcWalk';
import { type AreaChangeEvent, type Intent, type StepStartEvent, WorldSim } from './sim/worldSim';
import { StickGate } from './stickGate';
import type { WorldSystemsFactory, WorldSystemsHook } from './systems/host';
import { pickupFlag } from './systems/pickupFlag';
import type { WorldHost } from './systems/WorldSystems';
import { installWorldTestApi } from './testApi';

export const WORLD_SCENE_KEY = 'world';

/** The door and gate fade (world-regions draft §3.1). */
export const TRANSITION_FADE_MS = 150;

/**
 * Textures per draw batch while the overworld runs. Phaser compiles one shader variant per
 * texture count on first use, which stalls a frame on slow drivers; with a small cap, every
 * variant is compiled in the first frames instead of mid-walk as chunk textures come and go.
 */
export const WORLD_TEXTURE_UNITS = 4;

/** A camera move longer than this in one frame is eased (the void clamp letting go; FIX1). */
const CAMERA_JUMP_PX = 3 * TILE_PX;

export interface WorldSceneData {
  cache: AreaCache;
  start: { areaId: AreaId; x: number; y: number; facing?: Direction };
  caps?: () => ReadonlySet<Capability>;
  flags?: () => FlagState;
  /** Encounters, interaction, travel and scripts (track T16); none when absent. */
  systems?: WorldSystemsFactory;
  /** The player's look: an index into the player presets (`PLAYER_LOOKS`); 0 when absent. */
  playerLook?: number;
  /** The seed of the wandering NPCs' strolls (track NPC-CORE); 0 when absent. */
  wanderSeed?: number;
  /** The "Always run" option (track FIX-MOVEMENT): run unless Run is held. Off when absent. */
  alwaysRun?: () => boolean;
  /**
   * The exit brake (track FIX-MOVEMENT): a carried run stops this long on the last tile before
   * a seam, a gate or an edge warp. The campaign sets it; absent, runs carry across (engine default).
   */
  exitPauseMs?: number;
}

/** The campaign's exit brake (ms): long enough to see the edge, short enough to hold through. */
export const EXIT_PAUSE_MS = 350;

/**
 * The world-systems fixture (`?systems=<seed>` with `?scene=world-fixture`), loaded on demand
 * so it stays out of the main chunk. Only when the caller passes no systems of its own.
 */
function fixtureSystemsFromUrl(): WorldSystemsFactory | undefined {
  if (!__TEST_HOOKS__ || typeof location === 'undefined') return undefined;
  const params = new URLSearchParams(location.search);
  if (params.get('scene') !== 'world-fixture' || !params.has('systems')) return undefined;
  return (host) => import('./systems/fixture').then((m) => m.createFixtureSystems(host, params));
}

const DIRS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** The tile behind a facing (an escort starts there, track TOWNLIFE-CORE). */
const BEHIND: Readonly<Record<Direction, Direction>> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export class WorldScene extends Phaser.Scene {
  private areas!: AreaCache;
  private sim!: WorldSim;
  private input0!: InputService;
  private views = new Map<AreaId, AreaView>();
  private flagsNow: (() => FlagState) | undefined;
  private player!: ActorSprite;
  /** The look the player is drawn with. */
  private look!: CharacterLook;
  /** Every NPC on screen (track C1). */
  private actors!: ActorStage;
  /** NPCs walked or turned by scripts (session state, while their area is on screen). */
  private walks!: NpcWalks;
  /** Distance walked in tiles, for the walk cycle; and when the player last moved. */
  private stride = { dist: 0, x: 0, y: 0, movedAt: -1e9 };
  private camCentre = { x: 0, y: 0 };
  /**
   * A script's camera pan (track STORY2): from, to (pixel centres), start time and length; it
   * holds at `to` until a reset pan (`follow`) hands the camera back to the player.
   */
  private camPan: {
    from: { x: number; y: number };
    to: { x: number; y: number } | null;
    t0: number;
    ms: number;
    done: (() => void) | null;
  } | null = null;
  /** Camera pans run (tests): where to, and when. */
  readonly pans: { to: string; at: number }[] = [];
  /** Taps, held directions and run (track FIX-MOVEMENT, ./moveIntent). */
  private moveIntent = new MoveIntent();
  private alwaysRun: () => boolean = () => false;
  /** The Reed Skiff placeholder (track FIX-MOVEMENT), and the water tile being offered. */
  private skiff!: SkiffSprite;
  /** Floating diegetic [Enter] cue over an interactable target directly ahead of the player. */
  private interactCue: Phaser.GameObjects.Container | null = null;
  private boardAt: { areaId: AreaId; x: number; y: number; asked: boolean } | null = null;
  /** Time since the area objects were last refreshed (ms). */
  private objectsMs = 0;
  private warm: { images: Phaser.GameObjects.Image[]; frame: number } | null = null;
  /** The world systems (T16), once attached. */
  private systems: WorldSystemsHook | null = null;
  readonly steps: StepStartEvent[] = [];
  readonly changes: AreaChangeEvent[] = [];
  /** Emotes shown over NPCs (tests): the NPC, the mark and the scene time it appeared. */
  readonly emotes: { id: string; emote: string; at: number }[] = [];
  readonly frameMs: number[] = [];
  /** Main-thread time of each frame, from the game step to the end of rendering (ms). */
  readonly cpuMs: number[] = [];

  constructor() {
    super(WORLD_SCENE_KEY);
  }

  create(data: WorldSceneData): void {
    // Phaser keeps the scene instance across a stop and a start (Save and quit, then Continue),
    // and shutting down destroys every game object: start each run from fresh per-run state.
    this.views = new Map();
    this.warm = null;
    this.systems = null;
    this.moveIntent = new MoveIntent();
    this.alwaysRun = data.alwaysRun ?? (() => false);
    this.objectsMs = 0;
    this.stride = { dist: 0, x: 0, y: 0, movedAt: -1e9 };
    this.camCentre = { x: 0, y: 0 };
    this.camPan = null;
    this.events.once('shutdown', () => {
      for (const v of this.views.values()) v.destroy();
      this.views.clear();
      this.interactCue?.destroy();
      this.interactCue = null;
      this.warm = null;
    });
    this.areas = data.cache;
    this.flagsNow = data.flags;
    this.input0 = getInput();
    // Presses and contexts go through a scope that is undone when the scene shuts down.
    const scope = createInputScope(this.input0, this.events);
    scope.pushContext('overworld');
    scope.onPress('confirm', () => this.confirm());
    // Every direction press is remembered briefly, so a tap shorter than a frame still steps.
    for (const d of DIRS)
      scope.onPress(d, () => this.moveIntent.press(d, performance.now(), this.systems?.busy() === true));

    this.sim = new WorldSim({
      lookup: this.areas.lookup,
      start: data.start,
      ...(data.caps ? { caps: data.caps } : {}),
      ...(data.flags ? { flags: data.flags } : {}),
      // With systems attached, the travel system decides gates (the expedition lock).
      gateOpen: (g) =>
        this.systems
          ? this.systems.gateOpen(g, this.sim.area)
          : !g.opensWhen || Boolean(data.flags?.()[g.opensWhen]),
      ...(data.exitPauseMs ? { exitPauseMs: () => data.exitPauseMs ?? 0 } : {}),
      // With the systems attached, stepping onto water asks "Board the skiff?" first (PERFBAL).
      askBoard: () => this.systems !== null,
      // A wandering NPC in the way swaps places with the player (track NPC-CORE).
      yieldTile: (area, x, y, from, ms) =>
        !this.systems?.busy() && this.walks.yieldTo(area.meta.id, x, y, from.x, from.y, ms),
      listeners: {
        stepStart: (e) => {
          this.followStep(e);
          this.steps.push(e);
          worldAudio.step(e);
          if (this.steps.length > 4000) this.steps.splice(0, 1000);
        },
        stepEnd: (e) => this.systems?.onStepEnd(e),
        areaChange: (e) => {
          this.onAreaChange(e);
          worldAudio.area(this.sim.area.meta, e.via);
          this.systems?.onAreaChange(e);
        },
        blocked: (e) => {
          if (e.reason === 'board') {
            const d = DIR_DELTA[e.dir];
            this.boardAt = {
              areaId: this.sim.area.meta.id,
              x: this.sim.x + d.dx,
              y: this.sim.y + d.dy,
              asked: false,
            };
          }
          worldAudio.blocked(e);
          this.systems?.onBlocked(e);
        },
      },
    });
    this.walks = new NpcWalks({
      lookup: this.areas.lookup,
      occupied: (area, x, y) => this.sim.blockedAt(area, x, y) || this.sim.occupies(area.meta.id, x, y),
      claim: (area, x, y) => this.sim.claimTile(area, x, y),
      release: (area, x, y) => this.sim.releaseTile(area, x, y),
      pose: (areaId, id, pose) => this.actors?.poseNpc(areaId, id, pose),
      // Wanderers hold still while anything runs (a dialogue, a script, a battle) or mid-warp.
      paused: () => this.systems?.busy() === true || this.warm !== null,
      // A beaten trainer steps aside like a wanderer (PERFBAL; speedrun-g: one stood on a 1-tile path).
      // An escort walking behind swaps places too (track TOWNLIFE-CORE).
      mayYield: (_area, id) =>
        id === this.follower?.id || Boolean(this.flagsNow?.()[trainerDefeatedFlag(id)]),
      // People with a `when` (track TOWNLIFE-CORE) are there only while it holds.
      present: (areaId, id) => {
        const a = this.areas.lookup(areaId);
        const o = a?.objects.find((x) => x.kind === 'npc' && x.id === id);
        return !a || o?.kind !== 'npc' || o.when === undefined || this.whenHolds(a, o.when);
      },
      seed: data.wanderSeed ?? 0,
    });
    this.attachSystems(data.systems ?? fixtureSystemsFromUrl());
    worldAudio.area(this.sim.area.meta);
    this.areas.preloadNeighbours(data.start.areaId);

    this.look = playerLook(data.playerLook ?? 0);
    this.player = new ActorSprite(this, this.look, PLAYER_MOTIONS);
    this.skiff = new SkiffSprite(this);
    this.boardAt = null;
    this.actors = new ActorStage(this);
    this.events.once('shutdown', () => this.actors.destroy());

    this.startWarmUp();
    this.applyZoom();
    const offViewport = getViewport().onChange(() => this.applyZoom());
    this.scale.on('resize', this.applyZoom, this);
    const renderer = this.game.renderer;
    const nodes = renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer ? renderer.renderNodes : null;
    const unitsBefore = nodes?.maxParallelTextureUnits;
    nodes?.setMaxParallelTextureUnits(WORLD_TEXTURE_UNITS);

    let frameStart = 0;
    const pre = () => {
      frameStart = performance.now();
    };
    const post = () => {
      this.cpuMs.push(performance.now() - frameStart);
      if (this.cpuMs.length > 1200) this.cpuMs.splice(0, 600);
    };
    this.game.events.on('prestep', pre);
    this.game.events.on('postrender', post);
    this.events.once('shutdown', () => {
      if (__TEST_HOOKS__) delete window.__kindrelsWorld;
      offViewport();
      this.scale.off('resize', this.applyZoom, this);
      this.game.events.off('prestep', pre);
      this.game.events.off('postrender', post);
      if (unitsBefore !== undefined) nodes?.setMaxParallelTextureUnits(unitsBefore);
    });
    this.snapCamera();
    if (__TEST_HOOKS__) installWorldTestApi(this);
  }

  private attachSystems(factory: WorldSystemsFactory | undefined): void {
    if (!factory) return;
    const cam = () => this.cameras.main;
    const host: WorldHost = {
      lookup: this.areas.lookup,
      area: () => this.sim.area,
      player: () => ({ x: this.sim.x, y: this.sim.y, facing: this.sim.facing }),
      place: (areaId, x, y, facing) => this.sim.place(areaId, x, y, facing),
      hideObject: (areaId, objectId) => this.views.get(areaId)?.hideObject(objectId),
      // An id with no NPC in the area only takes the walk's time, so scripts pace right.
      moveNpc: (id, path) =>
        this.walks.move(this.sim.area.meta.id, id, path) ??
        new Promise((resolve) => void this.time.delayedCall(path.length * 250, resolve)),
      faceNpc: (id, dir) => void this.walks.face(this.sim.area.meta.id, id, dir),
      npcAt: (x, y) => this.walks.at(this.sim.area.meta.id, x, y),
      npcPlace: (id) => this.walks.place(this.sim.area.meta.id, id),
      walkPlayer: (path) => new Promise((resolve) => this.sim.walkPath(path, resolve)),
      declineBoard: (dir) => this.sim.declineBoard(dir),
      emote: (id, emote, ms) => this.emote(id, emote, ms),
      camera: (c) => this.panCamera(c),
      enterActor: (id, from, steps) => this.enterActor(id, from, steps),
      leaveActor: (id, steps, dir) => this.leaveActor(id, steps, dir),
      follow: (id) => this.follow(id),
      unfollow: () => this.unfollow(),
      facePlayer: (dir) => this.sim.turn(dir),
      wait: (ms) => new Promise((resolve) => void this.time.delayedCall(ms, resolve)),
      fade: (to, ms) =>
        new Promise((resolve) => {
          if (ms <= 0) return resolve();
          const done =
            to === 'out'
              ? Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE
              : Phaser.Cameras.Scene2D.Events.FADE_IN_COMPLETE;
          let over = false;
          const finish = () => {
            if (over) return;
            over = true;
            cam().off(done, finish);
            resolve();
          };
          cam().once(done, finish);
          // Forced: a script's fade may start while the scene's own entry fade still runs, which
          // an unforced fade would ignore (and its complete event would never come). A timer
          // backs the event up, so a script never waits on a fade forever (track STORY2).
          if (to === 'out') cam().fade(ms, 0, 0, 0, true);
          else cam().fadeFrom(ms, 0, 0, 0, true);
          this.time.delayedCall(ms + 250, finish);
        }),
    };
    let disposed = false;
    this.events.once('shutdown', () => {
      disposed = true;
      this.systems?.dispose();
      this.systems = null;
    });
    void Promise.resolve(factory(host)).then((hook) => {
      if (disposed) hook.dispose();
      else this.systems = hook;
    });
  }

  /**
   * A mark in a speech bubble over the NPC `id` of the current area (a trainer's "!" when it
   * spots the player; track FIX1), held for `ms`. Resolves when it is gone.
   */
  private emote(id: string, emote: string, ms: number): Promise<void> {
    const at =
      id === 'player' ? { x: this.sim.x, y: this.sim.y } : this.walks.place(this.sim.area.meta.id, id);
    if (!at) return new Promise((resolve) => void this.time.delayedCall(ms, resolve));
    this.emotes.push({ id, emote, at: this.time.now });
    if (this.emotes.length > 50) this.emotes.splice(0, 25);
    const x = at.x * TILE_PX + TILE_PX / 2;
    const y = at.y * TILE_PX - TILE_PX * 0.55;
    const r = TILE_PX * 0.32;
    const bubble = this.add.graphics();
    bubble.fillStyle(0xfffaf0, 1).lineStyle(2, 0x2a2118, 1);
    bubble.fillRoundedRect(-r, -r, r * 2, r * 2, r * 0.5).strokeRoundedRect(-r, -r, r * 2, r * 2, r * 0.5);
    bubble.fillTriangle(-r * 0.3, r - 1, r * 0.3, r - 1, 0, r * 1.45);
    bubble.lineBetween(-r * 0.3, r, 0, r * 1.45).lineBetween(r * 0.3, r, 0, r * 1.45);
    const mark = this.add
      .text(0, 0, emote, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: `${Math.round(r * 1.5)}px`,
        color: '#c2361f',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.55);
    const box = this.add.container(x, y, [bubble, mark]).setDepth(OVERHEAD_DEPTH + 1);
    return new Promise((resolve) => {
      const done = () => {
        box.destroy();
        resolve();
      };
      this.time.delayedCall(ms, done);
    });
  }

  /** A script's camera pan (see `camPan`); resolves when the pan is over. */
  private panCamera(c: {
    actor?: string;
    x?: number;
    y?: number;
    reset?: boolean;
    ms: number;
  }): Promise<void> {
    const ms = Math.max(0, c.ms);
    let to: { x: number; y: number } | null = null;
    if (!c.reset) {
      const tile =
        c.actor === 'player'
          ? { x: this.sim.x, y: this.sim.y }
          : c.actor !== undefined
            ? this.walks.place(this.sim.area.meta.id, c.actor)
            : c.x !== undefined && c.y !== undefined
              ? { x: c.x, y: c.y }
              : undefined;
      if (!tile) return new Promise((resolve) => void this.time.delayedCall(ms, resolve));
      to = this.noVoid({ x: tile.x * TILE_PX + TILE_PX / 2, y: tile.y * TILE_PX + TILE_PX / 2 });
    } else if (!this.camPan) return Promise.resolve();
    this.pans.push({ to: c.reset ? 'reset' : (c.actor ?? `${c.x},${c.y}`), at: this.time.now });
    if (this.pans.length > 50) this.pans.splice(0, 25);
    this.camPan?.done?.();
    return new Promise((resolve) => {
      this.camPan = { from: { ...this.camCentre }, to, t0: this.time.now, ms, done: resolve };
    });
  }

  /** Moves the camera along a pan; true while the pan holds the camera. */
  private stepPan(): boolean {
    let p = this.camPan;
    if (!p) return false;
    // A pan left holding when no script runs any more goes back to the player.
    if (p.to && p.done === null && !this.systems?.busy()) {
      p = { from: { ...this.camCentre }, to: null, t0: this.time.now, ms: 300, done: null };
      this.camPan = p;
    }
    const t = p.ms <= 0 ? 1 : Math.min(1, (this.time.now - p.t0) / p.ms);
    const e = t * t * (3 - 2 * t);
    const target = p.to ?? this.followTarget();
    this.camCentre = { x: p.from.x + (target.x - p.from.x) * e, y: p.from.y + (target.y - p.from.y) * e };
    this.cameras.main.centerOn(Math.round(this.camCentre.x), Math.round(this.camCentre.y));
    this.updateViews();
    if (t >= 1) {
      const done = p.done;
      p.done = null;
      done?.();
      // A reset hands the camera back to the player; a pan holds until reset.
      if (!p.to) this.camPan = null;
    }
    return this.camPan !== null;
  }

  /** Where the camera rests on the player. */
  private followTarget(): { x: number; y: number } {
    const c = this.playerCentre();
    return this.noVoid(followCamera(c, c, this.view(), { w: 0, h: 0 }, this.bounds()));
  }

  /** A story actor walks in beside the player (track STORY2). */
  private async enterActor(id: string, from: Direction, steps: number): Promise<void> {
    const area = this.sim.area;
    const plan = entryPlan(
      area,
      { x: this.sim.x, y: this.sim.y },
      from,
      steps,
      (x, y) => this.sim.blockedAt(area, x, y) || this.sim.occupies(area.meta.id, x, y),
    );
    this.walks.spawn(area, id, plan.x, plan.y, plan.facing);
    this.actors.spawn(area.meta.id, id, plan.x, plan.y, plan.facing);
    this.sim.turn(plan.from);
    if (plan.path.length > 0) await (this.walks.move(area.meta.id, id, plan.path) ?? Promise.resolve());
    this.walks.face(area.meta.id, id, plan.facing);
  }

  /** A story actor walks off and is gone (track STORY2). */
  private async leaveActor(id: string, steps: number, dir?: Direction): Promise<void> {
    const areaId = this.sim.area.meta.id;
    const at = this.walks.place(areaId, id);
    if (!at) return;
    const away: Direction =
      dir ??
      (Math.abs(at.x - this.sim.x) >= Math.abs(at.y - this.sim.y)
        ? at.x >= this.sim.x
          ? 'right'
          : 'left'
        : at.y >= this.sim.y
          ? 'down'
          : 'up');
    await (this.walks.move(
      areaId,
      id,
      Array.from({ length: steps }, () => away),
    ) ?? Promise.resolve());
    this.removeActor(areaId, id);
  }

  /**
   * An escort walking behind the player (track TOWNLIFE-CORE): it takes the tile the player has
   * just left at each step; when it falls behind (a run, a door, a seam) it reappears there.
   */
  private follower: { id: string; areaId: AreaId } | null = null;

  private follow(id: string): void {
    this.unfollow();
    const area = this.sim.area;
    const back = DIR_DELTA[BEHIND[this.sim.facing]];
    const free = (x: number, y: number) =>
      inBounds(area, x, y) &&
      (flagsAt(area, x, y) & (TILE_FLAGS.SOLID | TILE_FLAGS.WATER)) === 0 &&
      !this.sim.blockedAt(area, x, y);
    const spots = [back, ...Object.values(DIR_DELTA)].map((d) => ({
      x: this.sim.x + d.dx,
      y: this.sim.y + d.dy,
    }));
    const at = spots.find((p) => free(p.x, p.y));
    this.follower = { id, areaId: area.meta.id };
    if (at) this.placeFollower(area, at.x, at.y);
  }

  private unfollow(): void {
    if (!this.follower) return;
    this.removeActor(this.follower.areaId, this.follower.id);
    this.follower = null;
    this.escortTarget = null;
  }

  private placeFollower(area: CompiledArea, x: number, y: number): void {
    const f = this.follower;
    if (!f) return;
    this.removeActor(f.areaId, f.id);
    const facing: Direction =
      this.sim.x > x ? 'right' : this.sim.x < x ? 'left' : this.sim.y > y ? 'down' : 'up';
    this.walks.spawn(area, f.id, x, y, facing);
    this.actors.spawn(area.meta.id, f.id, x, y, facing);
    f.areaId = area.meta.id;
  }

  /** The tile the escort is heading for (the one the player last left), and whether it walks. */
  private escortTarget: { areaId: AreaId; x: number; y: number } | null = null;
  private followBusy = false;

  private followStep(e: {
    areaId: AreaId;
    from: { x: number; y: number };
    to: { x: number; y: number };
  }): void {
    if (!this.follower || (e.from.x === e.to.x && e.from.y === e.to.y)) return;
    this.escortTarget = { areaId: e.areaId, x: e.from.x, y: e.from.y };
    this.followPump();
  }

  /**
   * Moves the escort one tile towards its target; once that step ends it looks again, so a
   * player stepping faster than it walks never leaves it more than a step behind. Too far
   * behind (a run, a door, a seam), it reappears on the target tile.
   */
  private followPump(): void {
    const f = this.follower;
    const t = this.escortTarget;
    if (!f || !t || this.followBusy) return;
    const area = this.areas.lookup(t.areaId);
    if (!area) return;
    const at = f.areaId === t.areaId ? this.walks.place(t.areaId, f.id) : undefined;
    if (at && at.x === t.x && at.y === t.y) return;
    const dx = t.x - (at?.x ?? Number.NaN);
    const dy = t.y - (at?.y ?? Number.NaN);
    const dir = (Object.keys(DIR_DELTA) as Direction[]).find(
      (d) => DIR_DELTA[d].dx === dx && DIR_DELTA[d].dy === dy,
    );
    const walk =
      at && dir && !this.walks.isWalking(t.areaId, f.id) ? this.walks.move(t.areaId, f.id, [dir]) : null;
    if (!walk) {
      this.placeFollower(area, t.x, t.y);
      return;
    }
    this.followBusy = true;
    void walk.then(() => {
      this.followBusy = false;
      this.followPump();
    });
  }

  /** Removes a story actor. */
  private removeActor(areaId: AreaId, id: string): void {
    this.walks.remove(areaId, id);
    this.actors.despawn(areaId, id);
  }

  /** Current state for tests and debugging. */
  state() {
    const p = this.sim.position();
    return {
      areaId: this.sim.area.meta.id,
      x: this.sim.x,
      y: this.sim.y,
      z: this.sim.z,
      px: p.x,
      py: p.y,
      facing: this.sim.facing,
      // A buffered tap is a step about to start (at most a frame away): a check that waits for
      // `moving === false` must not read the tile before that step has even begun.
      moving: this.sim.moving || this.moveIntent.pending,
      mode: this.sim.mode,
      simMs: this.sim.timeMs,
      zoom: this.cameras.main.zoom,
      /** The player preset id the player is drawn with. */
      look: this.look.id,
      /** The warm-up is over and the player's area has a live view (it is being drawn). */
      drawn: this.warm === null && this.views.has(this.sim.area.meta.id),
      /** The Reed Skiff placeholder: 'offered' (on the water, while asked), 'afloat', or null. */
      skiff: this.skiff?.shown ?? null,
    };
  }

  /** The facing an NPC is drawn with (tests). */
  npcFacing(id: string): string | undefined {
    return this.actors.facingOf(id);
  }

  /** Where an NPC of the current area stands now (tests). */
  npcPosition(id: string): { x: number; y: number } | undefined {
    const p = this.walks.place(this.sim.area.meta.id, id);
    return p ? { x: p.x, y: p.y } : undefined;
  }

  update(_time: number, delta: number): void {
    if (this.warm) {
      this.stepWarmUp();
      return;
    }
    this.frameMs.push(delta);
    if (this.frameMs.length > 1200) this.frameMs.splice(0, 600);
    // A tap survives a short busy blip but not a dialogue or a script (./moveIntent, BUSY_GRACE_MS).
    this.moveIntent.frame(this.systems?.busy() === true, performance.now());
    // A long stall (tab in background) must not teleport the player across the map.
    this.sim.update(Math.min(delta, 250), () => this.intent());
    this.walks.update(Math.min(delta, 250));
    // Items that appear with a flag (a side quest's find) are looked at a few times a second.
    this.objectsMs += delta;
    if (this.objectsMs >= 250) {
      this.objectsMs = 0;
      for (const v of this.views.values()) v.refreshObjects();
      this.refreshPresence();
    }
    this.drawPlayer();
    this.drawSkiff();
    this.drawInteractCue();
    if (!this.systems?.busy()) this.actors.release(this.time.now);
    this.actors.update(this.time.now);
    if (!this.stepPan()) this.followPlayer();
  }

  /**
   * Shader warm-up: for frames 1..WORLD_TEXTURE_UNITS, draw only that many tiny images with
   * distinct textures, so every texture-count variant of the batch shader is compiled before
   * the area appears (under the door fade) rather than as a stall mid-walk.
   */
  private startWarmUp(): void {
    const images: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < WORLD_TEXTURE_UNITS; i++) {
      const key = `world-warm:${i}`;
      if (!this.textures.exists(key)) {
        const tex = this.textures.createCanvas(key, 2, 2);
        tex?.getContext().fillRect(0, 0, 2, 2);
        tex?.refresh();
      }
      images.push(this.add.image(0, 0, key).setVisible(false).setAlpha(0.01));
    }
    this.player.setVisible(false);
    this.warm = { images, frame: 0 };
    this.stepWarmUp();
  }

  private stepWarmUp(): void {
    const w = this.warm;
    if (!w) return;
    w.frame++;
    if (w.frame <= w.images.length) {
      const c = this.cameras.main.midPoint;
      w.images.forEach((im, i) => {
        im.setPosition(c.x, c.y).setVisible(i < w.frame);
      });
      return;
    }
    for (const im of w.images) im.destroy();
    this.warm = null;
    this.player.setVisible(true);
    this.showArea(this.sim.area);
    this.snapCamera();
    this.cameras.main.fadeIn(TRANSITION_FADE_MS, 0, 0, 0);
  }

  private readonly stickGate = new StickGate();

  private intent(): Intent {
    const input = this.input0;
    const now = performance.now();
    const runHeld = input.held('run');
    // No movement while a battle, a dialogue, a ride or a script runs.
    // The buffered tap is kept through a short busy blip (`frame` clears it after a longer one).
    if (this.systems?.busy()) {
      return { dir: null, run: MoveIntent.run({ runHeld, alwaysRun: this.alwaysRun() }) };
    }
    let stick: Direction | null = null;
    const v = input.stickVector();
    if (Math.max(Math.abs(v.x), Math.abs(v.y)) > 0.5)
      stick = Math.abs(v.x) > Math.abs(v.y) ? (v.x > 0 ? 'right' : 'left') : v.y > 0 ? 'down' : 'up';
    // The touch stick walks one tile per short drag, and on only once held (FIX3b, ./stickGate).
    const gesture = getInput().touchGesture();
    const fromStick = gesture?.endedAt === null && input.lastDevice() === 'touch';
    return this.moveIntent.next(
      { held: (d) => input.held(d), runHeld, alwaysRun: this.alwaysRun(), stick, now },
      (dir) => this.stickGate.filter(gesture, now, dir, fromStick),
    );
  }

  private onAreaChange(e: AreaChangeEvent): void {
    this.changes.push(e);
    const area = this.sim.area;
    this.areas.preloadNeighbours(area.meta.id);
    if (e.via === 'seam' && e.shift) {
      // Same world, new frame: move every view and the camera by the shift.
      for (const v of this.views.values()) v.setOrigin(v.origin.x + e.shift.dx, v.origin.y + e.shift.dy);
      this.camCentre.x += e.shift.dx * TILE_PX;
      this.camCentre.y += e.shift.dy * TILE_PX;
      this.showArea(area);
      this.cameras.main.centerOn(Math.round(this.camCentre.x), Math.round(this.camCentre.y));
    } else {
      this.camPan?.done?.();
      this.camPan = null;
      this.showArea(area);
      this.snapCamera();
      this.cameras.main.fadeIn(TRANSITION_FADE_MS, 0, 0, 0);
    }
  }

  /** Shows `area` at the origin plus its seam neighbours; drops every other view. */
  private showArea(area: CompiledArea): void {
    const wanted = new Map<AreaId, { x: number; y: number }>([[area.meta.id, { x: 0, y: 0 }]]);
    for (const s of area.seams) {
      const next = this.areas.get(s.areaId);
      if (!next || wanted.has(s.areaId)) continue;
      const shift = seamShift(area, s, next);
      wanted.set(s.areaId, { x: -shift.dx, y: -shift.dy });
    }
    for (const [id, view] of this.views)
      if (!wanted.has(id)) {
        view.destroy();
        this.views.delete(id);
      }
    for (const [id, at] of wanted) {
      let view = this.views.get(id);
      if (!view) {
        const a = this.areas.get(id);
        if (!a) continue;
        view = new AreaView(this, a, (objectId) => this.objectHidden(a, objectId));
        this.views.set(id, view);
      }
      view.setOrigin(at.x, at.y);
    }
    this.actors.sync(this.views);
    this.refreshPresence();
    // Walked NPCs go back to their authored tiles with an area that leaves the screen.
    const onScreen = (id: AreaId) => this.views.has(id);
    this.walks.retain(onScreen);
    this.sim.retainBlockers(onScreen);
    this.walks.wanderIn(this.views.keys());
    this.walks.repose();
  }

  /** Whether a `when` expression holds now in `area`'s region. */
  private whenHolds(area: CompiledArea, when: string): boolean {
    return evalScriptExpr(when, this.flagsNow?.() ?? {}, area.meta.regionId);
  }

  /**
   * People with a `when` (track TOWNLIFE-CORE): drawn, and blocking, only while it holds. Run a
   * few times a second and whenever the areas on screen change.
   */
  private refreshPresence(): void {
    this.sim.refreshPresence();
    this.actors?.refreshPresence((a, when) => this.whenHolds(a, when));
  }

  /**
   * Whether an area object is not drawn: an item taken, or one whose `when` does not hold (a
   * side quest's find, track NPC-CORE).
   */
  private objectHidden(area: CompiledArea, objectId: string): boolean {
    const flags = this.flagsNow?.() ?? {};
    if (flags[pickupFlag(area.meta.id, objectId)]) return true;
    const o = area.objects.find((x) => x.id === objectId);
    return o?.kind === 'item' && o.when !== undefined && !evalScriptExpr(o.when, flags, area.meta.regionId);
  }

  /** Draws a floating cue above an interactable NPC, sign, item, or dig spot. */
  private drawInteractCue(): void {
    const busy = this.systems?.busy() === true;
    const target = !busy && !this.sim.moving ? this.interactableTarget() : null;
    if (!target) {
      this.interactCue?.setVisible(false);
      return;
    }
    if (!this.interactCue) {
      const bg = this.add.graphics();
      const label = this.add
        .text(0, -1.5, '', {
          fontFamily: 'Nunito, system-ui, sans-serif',
          fontSize: '9px',
          fontStyle: 'bold',
          color: '#fffdf8',
        })
        .setOrigin(0.5, 0.5);
      this.interactCue = this.add.container(0, 0, [bg, label]).setDepth(1e7);
    }
    const bg = this.interactCue.list[0] as Phaser.GameObjects.Graphics;
    const label = this.interactCue.list[1] as Phaser.GameObjects.Text;
    const text = { npc: 'Talk', sign: 'Read', item: 'Take', dig: 'Dig' }[target.kind];
    if (label.text !== text) {
      label.setText(text);
      const width = Math.ceil(label.width) + 12;
      bg.clear();
      bg.fillStyle(0x1f2d3a, 0.94);
      bg.fillRoundedRect(-width / 2, -9, width, 15, 4);
      bg.lineStyle(1.2, 0xfffdf8, 0.95);
      bg.strokeRoundedRect(-width / 2, -9, width, 15, 4);
      bg.fillStyle(0x1f2d3a, 0.94);
      bg.fillTriangle(-3, 6, 3, 6, 0, 10);
    }
    const view = this.views.get(this.sim.area.meta.id);
    if (!view) {
      this.interactCue.setVisible(false);
      return;
    }
    const bob = Math.sin(this.time.now * 0.006) * 1.5;
    const cx = (view.origin.x + target.x + 0.5) * TILE_PX;
    const cy = (view.origin.y + target.y) * TILE_PX - (target.kind === 'sign' ? 20 : 14) + bob;
    this.interactCue.setPosition(cx, cy).setVisible(true);
  }

  /** Tile of an interactable NPC, sign, item, or dig spot directly ahead of (or under) the player. */
  private interactableTarget(): { x: number; y: number; kind: 'npc' | 'sign' | 'item' | 'dig' } | null {
    const area = this.sim.area;
    const { dx, dy } = DIR_DELTA[this.sim.facing];
    const fx = this.sim.x + dx;
    const fy = this.sim.y + dy;
    const npcId = this.walks.at(area.meta.id, fx, fy);
    if (npcId !== undefined) return { x: fx, y: fy, kind: /board|sign/i.test(npcId) ? 'sign' : 'npc' };
    const ahead = area.objects.find(
      (o) =>
        o.x === fx &&
        o.y === fy &&
        o.kind !== 'npc' &&
        (o.kind === 'sign' || o.kind === 'dig' || (o.kind === 'item' && !this.objectHidden(area, o.id))),
    );
    if (ahead && (ahead.kind === 'sign' || ahead.kind === 'item' || ahead.kind === 'dig'))
      return { x: fx, y: fy, kind: ahead.kind };
    const under = area.objects.find(
      (o) =>
        o.x === this.sim.x &&
        o.y === this.sim.y &&
        (o.kind === 'dig' || (o.kind === 'item' && !this.objectHidden(area, o.id))),
    );
    return under && (under.kind === 'item' || under.kind === 'dig')
      ? { x: this.sim.x, y: this.sim.y, kind: under.kind }
      : null;
  }

  /** Confirm: an NPC in front turns to face the player, then the systems handle the interaction. */
  private confirm(): void {
    if (!this.systems || this.systems.busy() || this.sim.moving) return void this.systems?.interact();
    const { dx, dy } = DIR_DELTA[this.sim.facing];
    this.actors.faceTowards(
      this.sim.area.meta.id,
      this.sim.x + dx,
      this.sim.y + dy,
      this.sim.facing,
      this.time.now,
    );
    this.systems.interact();
  }

  private bounds(): Bounds {
    const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const r of this.areaRects()) {
      b.x0 = Math.min(b.x0, r.x0);
      b.y0 = Math.min(b.y0, r.y0);
      b.x1 = Math.max(b.x1, r.x1);
      b.y1 = Math.max(b.y1, r.y1);
    }
    return b;
  }

  /** Every area on screen as a pixel rect in the current frame. */
  private areaRects(): Bounds[] {
    return [...this.views.values()].map((v) => ({
      x0: v.origin.x * TILE_PX,
      y0: v.origin.y * TILE_PX,
      x1: (v.origin.x + v.area.width) * TILE_PX,
      y1: (v.origin.y + v.area.height) * TILE_PX,
    }));
  }

  /** The camera centre for `c`, kept from showing space outside every area (FIX1). */
  private noVoid(c: { x: number; y: number }): { x: number; y: number } {
    const cur = this.views.get(this.sim.area.meta.id);
    if (!cur) return c;
    const area = {
      x0: cur.origin.x * TILE_PX,
      y0: cur.origin.y * TILE_PX,
      x1: (cur.origin.x + cur.area.width) * TILE_PX,
      y1: (cur.origin.y + cur.area.height) * TILE_PX,
    };
    return avoidVoid(c, this.view(), area, this.areaRects(), TILE_PX);
  }

  private playerCentre(): { x: number; y: number } {
    const p = this.sim.position();
    return { x: p.x * TILE_PX + TILE_PX / 2, y: p.y * TILE_PX + TILE_PX / 2 };
  }

  private drawPlayer(): void {
    const c = this.playerCentre();
    const p = this.sim.position();
    const st = this.stride;
    const moved = Math.abs(p.x - st.x) + Math.abs(p.y - st.y);
    // A seam or warp jumps the position: not a step.
    if (moved > 0 && moved < 1) {
      st.dist += moved;
      st.movedAt = this.time.now;
    }
    st.x = p.x;
    st.y = p.y;
    // Between two chained steps the sim may rest for a frame; keep walking through it.
    const walking = this.sim.moving || this.time.now - st.movedAt < 60;
    const footY = c.y + TILE_PX / 2;
    const motion = !walking ? 'idle' : this.sim.mode === 'walk' ? 'walk' : 'run';
    // Two frames per tile: one full stride over two tiles.
    const frame = motion === 'idle' ? Math.floor(this.time.now / 900) % 2 : Math.floor(st.dist * 2 + 0.5);
    this.player.show(this.sim.facing, motion, frame).place(c.x, footY - 3, actorDepth(footY, p.z));
  }

  /** The skiff: on the offered water tile while "Board the skiff?" is open, under the player afloat. */
  private drawSkiff(): void {
    const area = this.sim.area;
    const p = this.sim.position();
    const wet = (x: number, y: number) =>
      (flagsAt(area, Math.round(x), Math.round(y)) & TILE_FLAGS.WATER) !== 0;
    const b = this.boardAt;
    if (b) {
      const busy = this.systems?.busy() === true;
      if (busy) b.asked = true;
      else if (b.asked || b.areaId !== area.meta.id) this.boardAt = null;
    }
    const offered = this.boardAt;
    if (wet(p.x, p.y)) {
      const footY = p.y * TILE_PX + TILE_PX;
      this.skiff.show('afloat', p.x, p.y, actorDepth(footY, p.z) - 0.5);
    } else if (offered && offered.areaId === area.meta.id) {
      const footY = offered.y * TILE_PX + TILE_PX;
      this.skiff.show('offered', offered.x, offered.y, actorDepth(footY, p.z) - 0.5);
    } else this.skiff.hide();
  }

  private view(): { w: number; h: number } {
    const cam = this.cameras.main;
    return { w: cam.width / cam.zoom, h: cam.height / cam.zoom };
  }

  private followPlayer(): void {
    const dead = { w: DEADZONE_TILES.w * TILE_PX, h: DEADZONE_TILES.h * TILE_PX };
    const next = this.noVoid(
      followCamera(this.camCentre, this.playerCentre(), this.view(), dead, this.bounds()),
    );
    this.camCentre = easeJump(this.camCentre, next, CAMERA_JUMP_PX);
    this.cameras.main.centerOn(Math.round(this.camCentre.x), Math.round(this.camCentre.y));
    this.updateViews();
  }

  /** Bakes the ground under the camera, with a margin, for every area on screen. */
  private updateViews(): void {
    const v = this.view();
    const rect = { x: this.camCentre.x - v.w / 2, y: this.camCentre.y - v.h / 2, width: v.w, height: v.h };
    for (const view of this.views.values()) view.updateVisible(rect);
  }

  private snapCamera(): void {
    const target = this.playerCentre();
    this.camCentre = this.noVoid(followCamera(target, target, this.view(), { w: 0, h: 0 }, this.bounds()));
    this.cameras.main.centerOn(Math.round(this.camCentre.x), Math.round(this.camCentre.y));
    this.updateViews();
  }

  private applyZoom(): void {
    const { width, height } = this.scale;
    const safe = safeSize(getViewport().get());
    this.cameras.main.setSize(width, height);
    this.cameras.main.setZoom(worldZoom(safe.w || width, safe.h || height));
    this.snapCamera();
  }
}
