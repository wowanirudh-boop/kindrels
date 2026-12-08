/**
 * The overworld's characters other than the player (track C1): one sprite per person-NPC of
 * every area on screen, kept in step with the scene's area views (same areas, same origins).
 * NPCs stand still, face their authored direction (a trainer's sight line), breathe, and turn
 * to face the player while being talked to.
 *
 * Looks come from `lookFor` by id and region; trainers get their T24 data once the trainer
 * index has loaded (on demand), and are re-dressed then.
 */
import type Phaser from 'phaser';
import type { CharacterLook } from '../../../../../content/art/characters/types';
import type { AreaId } from '../../../../contracts/ids';
import type { CompiledArea, Direction } from '../../../../engine/world/format';
import type { NpcPose } from '../../sim/npcWalk';
import { actorDepth } from '../areaView';
import { hashStr } from '../paint/util';
import { TILE_PX } from '../tileset';
import { ActorSprite, NPC_WALK_MOTIONS } from './ActorSprite';
import { ensurePropTexture, propKindOf } from './props';
import { isPerson, lookFor, type TrainerInfo } from './resolve';
import { BAKE_SCALE, FOOT_ORIGIN_Y } from './sheet';

/** Main-thread time per frame spent baking the sheets of areas not yet entered (ms). */
const BAKE_BUDGET_MS = 3;

/** Each NPC breathes on its own clock: one idle frame change per this many ms, offset per NPC. */
const BREATH_MS = 900;

let trainerIndex: ReadonlyMap<string, TrainerInfo> | null = null;
let trainerLoad: Promise<ReadonlyMap<string, TrainerInfo>> | null = null;

/** Starts loading the trainer data (once); resolves with the index. */
export function loadTrainerIndex(): Promise<ReadonlyMap<string, TrainerInfo>> {
  trainerLoad ??= import('./trainerIndex').then((m) => {
    trainerIndex = m.buildTrainerIndex();
    return trainerIndex;
  });
  return trainerLoad;
}

/** Extra trainers the game places itself (the slice's stand-ins), by NPC id. */
const extraTrainers = new Map<string, TrainerInfo>();
export function registerTrainers(list: readonly TrainerInfo[]): void {
  for (const t of list) extraTrainers.set(t.id, t);
}

export function npcLook(id: string, regionId: string) {
  const trainer = extraTrainers.get(id) ?? trainerIndex?.get(id);
  return lookFor(id, { regionId, ...(trainer ? { trainer } : {}) });
}

interface Npc {
  id: string;
  sprite: ActorSprite;
  x: number;
  y: number;
  z: number;
  facing: Direction;
  phase: number;
  /** The look still to bake (deferred areas). */
  pending: CharacterLook | null;
  /** The look last resolved (rebaked with the walk cycle when it first walks). */
  look: CharacterLook;
  /** Its drawn position in tiles (mid-step while walking). */
  px: number;
  py: number;
  /** Mid-step, and the distance walked in tiles (the walk cycle). */
  walking: boolean;
  dist: number;
}

/** A prop standing where an interaction point is authored as an NPC (track C1b). */
interface Prop {
  id: string;
  image: Phaser.GameObjects.Image;
  x: number;
  y: number;
  z: number;
}

class AreaActors {
  readonly npcs = new Map<string, Npc>();
  private readonly props: Prop[] = [];
  /** NaN until first placed. */
  private ox = Number.NaN;
  private oy = Number.NaN;

  constructor(
    scene: Phaser.Scene,
    readonly area: CompiledArea,
  ) {
    for (const o of area.objects) {
      if (o.kind !== 'npc') continue;
      if (!isPerson(o.id)) {
        const kind = propKindOf(o.id);
        if (kind) {
          const image = scene.add
            .image(0, 0, ensurePropTexture(scene, kind))
            .setOrigin(0.5, FOOT_ORIGIN_Y)
            .setScale(1 / BAKE_SCALE);
          this.props.push({
            id: o.id,
            image,
            x: o.x,
            y: o.y,
            z: area.elevation[o.y * area.width + o.x] ?? 0,
          });
        }
        continue;
      }
      const look = npcLook(o.id, area.meta.regionId);
      if (!look) continue;
      const facing = o.facing ?? 'down';
      // Sheets are baked later (`bakeSome`), a few per frame, so a seam neighbour never stalls a walk.
      const sprite = new ActorSprite(scene, null).show(facing, 'idle', 0);
      const z = area.elevation[o.y * area.width + o.x] ?? 0;
      this.npcs.set(o.id, {
        id: o.id,
        sprite,
        x: o.x,
        y: o.y,
        z,
        facing,
        phase: hashStr(o.id) % BREATH_MS,
        pending: look,
        look,
        px: o.x,
        py: o.y,
        walking: false,
        dist: 0,
      });
    }
  }

  /**
   * Shows or hides the authored people and props with a `when` (track TOWNLIFE-CORE): `shown`
   * answers for each, from the flags now. Story actors added later are left alone.
   */
  presence(shown: (id: string, when: string) => boolean): void {
    for (const o of this.area.objects) {
      if (o.kind !== 'npc' || o.when === undefined) continue;
      const on = shown(o.id, o.when);
      this.npcs.get(o.id)?.sprite.setVisible(on);
      for (const p of this.props) if (p.id === o.id) p.image.setVisible(on);
    }
  }

  /** Adds a story actor (track STORY2) at (x, y), dressed by its id; replaces one with that id. */
  add(scene: Phaser.Scene, id: string, x: number, y: number, facing: Direction): boolean {
    const look = npcLook(id, this.area.meta.regionId);
    if (!look) return false;
    this.drop(id);
    const sprite = new ActorSprite(scene, null).show(facing, 'idle', 0);
    const n: Npc = {
      id,
      sprite,
      x,
      y,
      z: this.area.elevation[y * this.area.width + x] ?? 0,
      facing,
      phase: hashStr(id) % BREATH_MS,
      pending: look,
      look,
      px: x,
      py: y,
      walking: false,
      dist: 0,
    };
    this.npcs.set(id, n);
    this.bakeSome();
    if (!Number.isNaN(this.ox)) this.placeNpc(n);
    return true;
  }

  /** Takes an actor away. */
  drop(id: string): void {
    const n = this.npcs.get(id);
    if (!n) return;
    n.sprite.destroy();
    this.npcs.delete(id);
  }

  setOrigin(ox: number, oy: number): void {
    this.ox = ox;
    this.oy = oy;
    for (const n of this.npcs.values()) this.placeNpc(n);
    for (const p of this.props) {
      const footY = (p.y + oy) * TILE_PX + TILE_PX;
      p.image.setPosition((p.x + ox) * TILE_PX + TILE_PX / 2, footY - 3).setDepth(actorDepth(footY, p.z));
    }
  }

  private placeNpc(n: Npc): void {
    const px = (n.px + this.ox) * TILE_PX + TILE_PX / 2;
    const footY = (n.py + this.oy) * TILE_PX + TILE_PX;
    n.sprite.place(px, footY - 3, actorDepth(footY, n.z));
  }

  /** Moves and turns an NPC a script walks (see `NpcWalks`); its sheet gains the walk cycle. */
  pose(id: string, p: NpcPose): void {
    const n = this.npcs.get(id);
    if (!n) return;
    if (p.walking && !n.walking) n.sprite.addMotions(NPC_WALK_MOTIONS, n.pending ? null : n.look);
    n.x = p.x;
    n.y = p.y;
    n.z = p.z;
    n.px = p.px;
    n.py = p.py;
    n.facing = p.facing;
    n.walking = p.walking;
    n.dist = p.dist;
    if (!Number.isNaN(this.ox)) this.placeNpc(n);
  }

  get origin() {
    return { x: this.ox, y: this.oy };
  }

  /** Bakes pending sheets until `deadline` (performance.now ms); all of them without one. */
  bakeSome(deadline = Number.POSITIVE_INFINITY): boolean {
    for (const n of this.npcs.values()) {
      if (!n.pending) continue;
      if (performance.now() > deadline) return false;
      n.sprite.setLook(n.pending);
      n.pending = null;
    }
    return true;
  }

  /** Re-resolves every look (the trainer data arrived) and queues the bakes. */
  redress(): void {
    for (const n of this.npcs.values()) {
      const look = npcLook(n.id, this.area.meta.regionId);
      if (!look) continue;
      n.pending = look;
      n.look = look;
    }
  }

  update(timeMs: number, turned: ReadonlyMap<string, Direction>): void {
    for (const n of this.npcs.values()) {
      const f = turned.get(n.id) ?? n.facing;
      // Two walk frames per tile, as the player's.
      if (n.walking) n.sprite.show(f, 'walk', Math.floor(n.dist * 2 + 0.5));
      else n.sprite.show(f, 'idle', Math.floor((timeMs + n.phase) / BREATH_MS) % 2);
    }
  }

  destroy(): void {
    for (const n of this.npcs.values()) n.sprite.destroy();
    for (const p of this.props) p.image.destroy();
    this.props.length = 0;
    this.npcs.clear();
  }
}

const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** All NPC actors on screen. The scene calls `sync` after its views change and `update` each frame. */
export class ActorStage {
  private readonly areas = new Map<AreaId, AreaActors>();
  /**
   * Test builds only (`&actors=0`): draw no NPCs or props, for measuring their frame cost against
   * the same scene without them.
   */
  private readonly off =
    __TEST_HOOKS__ &&
    typeof location !== 'undefined' &&
    new URLSearchParams(location.search).get('actors') === '0';
  /** NPCs turned to face the player: id → facing, and when the turn may end. */
  private readonly turned = new Map<string, Direction>();
  private turnUntil = 0;
  private disposed = false;

  constructor(private readonly scene: Phaser.Scene) {
    void loadTrainerIndex().then(() => {
      if (!this.disposed) for (const a of this.areas.values()) a.redress();
    });
  }

  /** Matches the scene's area views: same areas at the same origins. */
  sync(views: ReadonlyMap<AreaId, { area: CompiledArea; origin: { x: number; y: number } }>): void {
    if (this.off) return;
    for (const [id, a] of this.areas)
      if (views.get(id)?.area !== a.area) {
        a.destroy();
        this.areas.delete(id);
      }
    for (const [id, v] of views) {
      let a = this.areas.get(id);
      if (!a) {
        a = new AreaActors(this.scene, v.area);
        this.areas.set(id, a);
      }
      const o = a.origin;
      if (o.x !== v.origin.x || o.y !== v.origin.y) a.setOrigin(v.origin.x, v.origin.y);
      // The area the player stands in (origin 0, 0) is baked at once: entries happen under a fade.
      if (v.origin.x === 0 && v.origin.y === 0) a.bakeSome();
    }
  }

  /**
   * Turns the NPC at (x, y) of `areaId` to face a player standing at its side and looking
   * `playerFacing`. The turn holds at least `minMs`, then until `release` is called.
   */
  faceTowards(
    areaId: AreaId,
    x: number,
    y: number,
    playerFacing: Direction,
    nowMs: number,
    minMs = 700,
  ): boolean {
    const a = this.areas.get(areaId);
    if (!a) return false;
    for (const n of a.npcs.values()) {
      if (n.x === x && n.y === y) {
        this.turned.set(n.id, OPPOSITE[playerFacing]);
        this.turnUntil = nowMs + minMs;
        return true;
      }
    }
    return false;
  }

  /** Ends talk turns (once their minimum time is over): NPCs go back to their own facing. */
  release(nowMs: number): void {
    if (this.turned.size > 0 && nowMs >= this.turnUntil) this.turned.clear();
  }

  get turning(): boolean {
    return this.turned.size > 0;
  }

  /** Poses an NPC a script walks or turns (`NpcWalks`); ignored when its area is not on screen. */
  poseNpc(areaId: AreaId, id: string, pose: NpcPose): void {
    this.areas.get(areaId)?.pose(id, pose);
  }

  /** Draws a story actor that a script brings in (track STORY2); false when its area is off screen. */
  spawn(areaId: AreaId, id: string, x: number, y: number, facing: Direction): boolean {
    const a = this.areas.get(areaId);
    return a ? a.add(this.scene, id, x, y, facing) : false;
  }

  /** Stops drawing a story actor. */
  despawn(areaId: AreaId, id: string): void {
    this.areas.get(areaId)?.drop(id);
  }

  /** The facing an NPC is shown with (for tests). */
  facingOf(id: string): Direction | undefined {
    for (const a of this.areas.values()) {
      const n = a.npcs.get(id);
      if (n) return n.sprite.currentFacing;
    }
    return undefined;
  }

  update(timeMs: number): void {
    const deadline = performance.now() + BAKE_BUDGET_MS;
    for (const a of this.areas.values()) if (!a.bakeSome(deadline)) break;
    for (const a of this.areas.values()) a.update(timeMs, this.turned);
  }

  /** Shows the people and props with a `when` whose expression holds now (track TOWNLIFE-CORE). */
  refreshPresence(shown: (area: CompiledArea, when: string) => boolean): void {
    for (const a of this.areas.values()) a.presence((_id, when) => shown(a.area, when));
  }

  destroy(): void {
    this.disposed = true;
    for (const a of this.areas.values()) a.destroy();
    this.areas.clear();
  }
}
