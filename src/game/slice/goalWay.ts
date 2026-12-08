/**
 * The goal line's way (track FIX3a): real steps and a compass direction from where the player
 * stands to the goal's target, by the walking router (`engine/world/traversal/route.ts`).
 *
 * Blind playtests (speedrun-f, -g, -h) found the line gave steps on campus only; in a region
 * "Win the crest at Stiltmoor Hall" said nothing about where the hall was, and two testers
 * searched over 13 minutes for it. Now the line points to the next door or area exit on the
 * way to the hall (and to the hall master inside it), or to the travel item that opens the way
 * when the hall lies across water or a cliff.
 *
 * The search runs only when the player's tile, the target or the capabilities change.
 */
import type { AreaId, ItemId } from '../../contracts/ids';
import type { Capability, FlagState } from '../../contracts/world';
import type { CompiledArea, CompiledGate } from '../../engine/world/format';
import { guideTo, type TravelItemRef } from '../../engine/world/traversal';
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

/** A way finder with a one-entry cache. */
export function goalWay(d: GoalWayDeps): (here: Spot, target: Target) => string | null {
  let lastKey = '';
  let lastWay: string | null = null;
  return (here, target) => {
    const caps = d.caps();
    const key = `${here.areaId}:${here.x},${here.y}>${target.areaId}:${target.x ?? ''},${target.y ?? ''}|${[...caps].sort().join(',')}`;
    if (key === lastKey) return lastWay;
    lastKey = key;
    lastWay = compute(here, target, caps);
    return lastWay;
  };

  function compute(here: Spot, target: Target, caps: ReadonlySet<Capability>): string | null {
    const start = d.area(here.areaId);
    if (!start) return pointer(here, target);
    const region = start.meta.regionId;
    const flags = d.flags();
    const g = guideTo(here, target, (id: AreaId) => d.area(id), {
      caps,
      inScope: (a) => a.meta.regionId === region,
      ...(d.gateOpen ? { gateOpen: d.gateOpen } : {}),
      travelItems: d.travelItems,
      taken: (areaId, objectId) => flags[pickupFlag(areaId, objectId)] === true,
    });
    if (!g) return pointer(here, target);
    return wayFrom(here, target, g, {
      area: (id) => d.area(id)?.meta.name,
      item: (id) => d.itemName(id as ItemId),
    });
  }
}
