/**
 * Script triggers (world-regions draft §3.8): `onInteract`, `onEnterTile`, `onEnterArea`,
 * `onSight`, `onFlag` and `onEvent`. A trigger names its script, an optional guard expression
 * and whether it runs once (a `once` trigger sets `trigger-<id>-done` when it runs).
 */
import type { FlagId, RegionId } from '../../contracts/ids';
import type { EventCmd, FlagExpr } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import {
  type CompiledArea,
  DIR_DELTA,
  type Direction,
  flagsAt,
  inRect,
  type Rect,
  TILE_FLAGS,
} from '../world/format';
import { evalScriptExpr } from './expr';

export type TriggerOn =
  | { on: 'interact'; areaId: string; target: string }
  | { on: 'enterTile'; areaId: string; rect: Rect }
  | { on: 'enterArea'; areaId: string }
  /** An actor (an npc object) that sees the player along its facing, up to `range` tiles. */
  | { on: 'sight'; areaId: string; actor: string; range: number }
  /** Runs when the expression turns true (an edge, not a level). */
  | { on: 'flag'; expr: FlagExpr }
  /** Runs when the event is emitted (on its `count`-th emission, if given). */
  | { on: 'event'; event: string; count?: number };

export type TriggerDef = TriggerOn & {
  id: string;
  region: RegionId | 'hub';
  when?: FlagExpr;
  once?: boolean;
  script: readonly EventCmd[];
};

export function triggerDoneFlag(id: string): FlagId {
  return `trigger-${id}-done` as FlagId;
}

/** Whether a trigger may run now: its guard holds and, if `once`, it has not run. */
export function triggerReady(t: TriggerDef, flags: FlagState): boolean {
  if (t.once && flags[triggerDoneFlag(t.id)]) return false;
  return evalScriptExpr(t.when, flags, t.region);
}

export interface Actor {
  x: number;
  y: number;
  facing: Direction;
}

/**
 * Whether `actor` sees the player: the player stands straight ahead along the actor's facing,
 * within `range` tiles, with no solid tile and no blocker in between.
 */
export function inSight(
  area: CompiledArea,
  actor: Actor,
  player: { x: number; y: number },
  range: number,
  blocked?: (x: number, y: number) => boolean,
): boolean {
  const { dx, dy } = DIR_DELTA[actor.facing];
  for (let i = 1; i <= range; i++) {
    const x = actor.x + dx * i;
    const y = actor.y + dy * i;
    if (x === player.x && y === player.y) return true;
    if ((flagsAt(area, x, y) & TILE_FLAGS.SOLID) !== 0 || blocked?.(x, y)) return false;
  }
  return false;
}

/** Triggers indexed by kind; each query returns the ready triggers, in definition order. */
export class TriggerIndex {
  private readonly all: readonly TriggerDef[];
  /** The last value of each flag trigger's expression (edges only). */
  private readonly flagLast = new Map<string, boolean>();

  constructor(triggers: readonly TriggerDef[], flags: FlagState) {
    this.all = triggers;
    for (const t of triggers)
      if (t.on === 'flag') this.flagLast.set(t.id, evalScriptExpr(t.expr, flags, t.region));
  }

  private ready(flags: FlagState, pick: (t: TriggerDef) => boolean): TriggerDef[] {
    return this.all.filter((t) => pick(t) && triggerReady(t, flags));
  }

  interact(areaId: string, target: string, flags: FlagState): TriggerDef[] {
    return this.ready(flags, (t) => t.on === 'interact' && t.areaId === areaId && t.target === target);
  }

  enterTile(areaId: string, x: number, y: number, flags: FlagState): TriggerDef[] {
    return this.ready(flags, (t) => t.on === 'enterTile' && t.areaId === areaId && inRect(t.rect, x, y));
  }

  enterArea(areaId: string, flags: FlagState): TriggerDef[] {
    return this.ready(flags, (t) => t.on === 'enterArea' && t.areaId === areaId);
  }

  /** Sight triggers of the area whose actor sees the player. */
  sight(
    area: CompiledArea,
    player: { x: number; y: number },
    actorAt: (id: string) => Actor | undefined,
    flags: FlagState,
    blocked?: (x: number, y: number) => boolean,
  ): TriggerDef[] {
    return this.ready(flags, (t) => {
      if (t.on !== 'sight' || t.areaId !== area.meta.id) return false;
      const a = actorAt(t.actor);
      return !!a && inSight(area, a, player, t.range, blocked);
    });
  }

  /** Flag triggers whose expression has just turned true. Updates the remembered values. */
  flagsChanged(flags: FlagState): TriggerDef[] {
    const out: TriggerDef[] = [];
    for (const t of this.all) {
      if (t.on !== 'flag') continue;
      const now = evalScriptExpr(t.expr, flags, t.region);
      const before = this.flagLast.get(t.id) ?? false;
      this.flagLast.set(t.id, now);
      if (now && !before && triggerReady(t, flags)) out.push(t);
    }
    return out;
  }

  event(event: string, count: number, flags: FlagState): TriggerDef[] {
    return this.ready(
      flags,
      (t) => t.on === 'event' && t.event === event && (t.count === undefined || t.count === count),
    );
  }
}
