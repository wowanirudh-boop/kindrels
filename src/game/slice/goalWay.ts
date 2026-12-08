/**
 * The goal line's way (track FIX3a): real steps and a compass direction from where the player
 * stands to the goal's target, by the walking router (`engine/world/traversal/route.ts`).
 *
 * Blind playtests (speedrun-f, -g, -h) found the line gave steps on campus only; in a region
 * "Win the crest at Stiltmoor Hall" said nothing about where the hall was, and two testers
 * searched over 13 minutes for it. Now the line points to the next door or area exit on the way
 * to the hall (and to the hall master inside it), or to the travel item that opens the way
 * when the hall lies across water or a cliff.
 *
 * Cost: the plan across areas (which exit, or which item first) is searched once per area,
 * target and capability set; while the player walks inside the area only the steps to that
 * exit are counted again, by a search that stays in the area (well under a millisecond).
 */
import type { AreaId, ItemId } from '../../contracts/ids';
import type { Capability, FlagState } from '../../contracts/world';
import type { CompiledArea, CompiledGate } from '../../engine/world/format';
import { findRoute, type Guidance, guideTo, reaches, type TravelItemRef } from '../../engine/world/traversal';
import { pointer, type Spot, type Target, wayFrom } from '../story/goal';
import { pickupFlag } from '../world/systems/pickupFlag';

export interface GoalWayDeps {
  area(id: string): CompiledArea | undefined;
  caps(): ReadonlySet<Capability>;
  travelItems: readonly TravelItemRef[];
  flags(): FlagState;
  itemName(id: ItemId): string;
  /** Whether a gate is open now (the travel lock and the gate's flag); all open when absent. */
  gateOpen?: (gate: CompiledGate, area: CompiledArea) => boolean;
}

/** A way finder: plans once per area, then counts steps inside the area. */
export function goalWay(d: GoalWayDeps): (here: Spot, target: Target) => string | null {
  let planKey = '';
  let plan: Guidance | null = null;
  let lastKey = '';
  let lastWay: string | null = null;
  return (here, target) => {
    const caps = d.caps();
    const capsKey = [...caps].sort().join(',');
    const targetKey = `${target.areaId}:${target.x ?? ''},${target.y ?? ''}`;
    const key = `${here.areaId}:${here.x},${here.y}>${targetKey}|${capsKey}`;
    if (key === lastKey) return lastWay;
    lastKey = key;
    const start = d.area(here.areaId);
    if (!start) {
      lastWay = pointer(here, target);
      return lastWay;
    }
    const pk = `${here.areaId}>${targetKey}|${capsKey}`;
    if (pk !== planKey) {
      planKey = pk;
      plan = makePlan(here, target, caps, start);
    }
    lastWay = plan ? describe(here, target, plan, caps, start) : pointer(here, target);
    return lastWay;
  };

  function scope(region: string) {
    return (a: CompiledArea) => a.meta.regionId === region;
  }

  function makePlan(here: Spot, target: Target, caps: ReadonlySet<Capability>, start: CompiledArea) {
    const flags = d.flags();
    return guideTo(here, target, (id: AreaId) => d.area(id), {
      caps,
      inScope: scope(start.meta.regionId),
      ...(d.gateOpen ? { gateOpen: d.gateOpen } : {}),
      travelItems: d.travelItems,
      taken: (areaId, objectId) => flags[pickupFlag(areaId, objectId)] === true,
    });
  }

  /** The plan's line, with the steps counted again from where the player stands now. */
  function describe(
    here: Spot,
    target: Target,
    g: Guidance,
    caps: ReadonlySet<Capability>,
    start: CompiledArea,
  ): string | null {
    const local = {
      caps,
      inScope: (a: CompiledArea) => a.meta.id === start.meta.id,
      ...(d.gateOpen ? { gateOpen: d.gateOpen } : {}),
    };
    const lookup = (id: AreaId) => d.area(id);
    const exit = g.route.exit;
    let route = g.route;
    let total: number | undefined;
    if (exit) {
      // To the exit tile itself; an edge takes one more step to cross.
      const r = findRoute(here, (a, x, y) => a === start && x === exit.x && y === exit.y, lookup, local);
      if (r) {
        const steps = r.steps + (exit.kind === 'edge' ? 1 : 0);
        route = { ...g.route, exit: { ...exit, steps } };
        // The steps left to the destination: to this exit now, then the plan's way beyond it,
        // so the count falls across area changes instead of starting again per area.
        total = steps + Math.max(0, g.route.steps - exit.steps);
      }
    } else {
      const dest = g.kind === 'item' ? g.at : target;
      const r = findRoute(here, reaches(dest), lookup, local);
      if (r) route = r;
    }
    return wayFrom(
      here,
      target,
      { ...g, route } as Guidance,
      {
        area: (id) => d.area(id)?.meta.name,
        item: (id) => d.itemName(id as ItemId),
      },
      total,
    );
  }
}
