/**
 * Travel, the expedition lock and revisits (world-regions draft §3.6; design document R06, §3).
 *
 * - A region is `locked | available | active | complete`; at most one is `active`.
 * - The five standard regions are available from the start, in any order. The three advanced
 *   regions open in their fixed order, each after the one before it (the first after all five
 *   standard regions).
 * - The hub's travel desk starts an expedition. On first entry the region stores the completed
 *   count k and the band for k, which are never recomputed (REVIEW.md C16).
 * - A region completes on its championship plus its core story flags.
 * - A revisit is allowed only with no active expedition (owner question Q2, option a): the
 *   original band applies, defeated trainers stay defeated, halls show as completed, and
 *   captures are tagged with the revisited region (encounters carry the area's region).
 *
 * Every function here is pure: it returns a new `WorldState` and never mutates its input.
 * Regions never entered have no `RegionState`; their status is derived.
 */
import { bandFor, completedRegionCount, type LevelBand, type RegionStatus } from '../../../contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  type FlagId,
  type HallId,
  REGION_IDS,
  type RegionId,
  STANDARD_REGION_IDS,
  type TrainerId,
} from '../../../contracts/ids';
import type { FlagState, RegionState, WorldState } from '../../../contracts/world';

export class TravelError extends Error {
  constructor(
    readonly code:
      | 'expedition-active'
      | 'region-locked'
      | 'region-complete'
      | 'region-not-complete'
      | 'not-active',
    message: string,
  ) {
    super(message);
    this.name = 'TravelError';
  }
}

const isStandard = (id: RegionId) => (STANDARD_REGION_IDS as readonly string[]).includes(id);

/** The status of a region, stored or derived. */
export function regionStatus(world: WorldState, id: RegionId): RegionStatus {
  const stored = world.regions[id]?.status;
  if (stored) return stored;
  if (isStandard(id)) return 'available';
  const allStandard = STANDARD_REGION_IDS.every((s) => world.regions[s]?.status === 'complete');
  if (!allStandard) return 'locked';
  const i = (ADVANCED_REGION_IDS as readonly string[]).indexOf(id);
  const before = ADVANCED_REGION_IDS.slice(0, i);
  return before.every((a) => world.regions[a]?.status === 'complete') ? 'available' : 'locked';
}

export function regionStatuses(world: WorldState): Record<RegionId, RegionStatus> {
  return Object.fromEntries(REGION_IDS.map((id) => [id, regionStatus(world, id)])) as Record<
    RegionId,
    RegionStatus
  >;
}

function withRegion(world: WorldState, id: RegionId, state: RegionState): WorldState {
  return { ...world, regions: { ...world.regions, [id]: state } };
}

/** Starts an expedition from the hub; fixes the band on first entry. */
export function startExpedition(world: WorldState, id: RegionId): WorldState {
  if (world.activeRegion)
    throw new TravelError('expedition-active', `an expedition to ${world.activeRegion} is under way`);
  const status = regionStatus(world, id);
  if (status === 'locked') throw new TravelError('region-locked', `${id} is not open yet`);
  if (status === 'complete')
    throw new TravelError('region-complete', `${id} is complete; revisit it instead`);
  const prev = world.regions[id];
  const k = completedRegionCount(world);
  const state: RegionState = prev
    ? { ...prev, status: 'active' }
    : { status: 'active', completedAtEntry: k, band: { ...bandFor(k) }, visitedAreas: [] };
  return { ...withRegion(world, id, state), activeRegion: id };
}

/** Allows a revisit of a completed region; only with no active expedition. */
export function startRevisit(world: WorldState, id: RegionId): WorldState {
  if (world.activeRegion)
    throw new TravelError('expedition-active', `an expedition to ${world.activeRegion} is under way`);
  if (regionStatus(world, id) !== 'complete')
    throw new TravelError('region-not-complete', `${id} can be revisited only once it is complete`);
  return world;
}

/** The flag the championship sets when a region's championship is won. */
export function championshipFlag(id: RegionId): FlagId {
  return `${id}-championship-complete` as FlagId;
}

/** Whether a region may complete: its championship and every core story flag are set. */
export function canComplete(flags: FlagState, id: RegionId, coreFlags: readonly FlagId[]): boolean {
  return Boolean(flags[championshipFlag(id)]) && coreFlags.every((f) => Boolean(flags[f]));
}

/**
 * Completes the active region when its championship and core flags are set; returns the same
 * state when they are not yet.
 */
export function tryCompleteRegion(
  world: WorldState,
  id: RegionId,
  flags: FlagState,
  coreFlags: readonly FlagId[],
): WorldState {
  if (world.activeRegion !== id || !canComplete(flags, id, coreFlags)) return world;
  const prev = world.regions[id];
  if (!prev) return world;
  return { ...withRegion(world, id, { ...prev, status: 'complete' }), activeRegion: null };
}

/** How the player is in a region right now. */
export function visitMode(world: WorldState, id: RegionId): 'expedition' | 'revisit' | 'closed' {
  if (world.activeRegion === id) return 'expedition';
  if (!world.activeRegion && regionStatus(world, id) === 'complete') return 'revisit';
  return 'closed';
}

/**
 * The band for levels in a region: the band stored at entry (so a revisit keeps it), else the
 * band for the current count (a region never entered, e.g. a test fixture).
 */
export function regionBand(world: WorldState, id: RegionId): LevelBand {
  return world.regions[id]?.band ?? bandFor(completedRegionCount(world));
}

/** Records a visit to an area; `first` is true the first time. */
export function recordAreaVisit(
  world: WorldState,
  regionId: RegionId,
  areaId: AreaId,
): { world: WorldState; first: boolean } {
  const prev = world.regions[regionId];
  if (!prev || prev.visitedAreas.includes(areaId)) return { world, first: false };
  return {
    world: withRegion(world, regionId, { ...prev, visitedAreas: [...prev.visitedAreas, areaId] }),
    first: true,
  };
}

/**
 * Whether a region gate is open. `from` is the region (or hub) the gate stands in.
 * - A flag gate (`opensWhen`) also needs its flag.
 * - Inside the region, gates are open.
 * - Leaving the active region is closed: the expedition lock.
 * - From the hub: open into the active region, or into a completed region when no expedition
 *   is under way (a revisit); otherwise closed (expeditions start at the travel desk).
 * - Leaving a revisited region for the hub is open.
 */
export function gateOpen(
  world: WorldState,
  from: RegionId | 'hub',
  gate: { leadsTo: RegionId | 'hub'; opensWhen?: FlagId | undefined },
  flags: FlagState,
): boolean {
  if (gate.opensWhen && !flags[gate.opensWhen]) return false;
  const to = gate.leadsTo;
  if (to === from) return true;
  if (from !== 'hub' && world.activeRegion === from) return false;
  if (to === 'hub') return true;
  return visitMode(world, to) !== 'closed';
}

/** Why a gate is closed, for its story line when the gate has no text of its own. */
export function gateClosedReason(
  world: WorldState,
  from: RegionId | 'hub',
  gate: { leadsTo: RegionId | 'hub'; opensWhen?: FlagId | undefined },
  flags: FlagState,
): 'flag' | 'expedition-lock' | 'not-open' | null {
  if (gateOpen(world, from, gate, flags)) return null;
  if (gate.opensWhen && !flags[gate.opensWhen]) return 'flag';
  if (from !== 'hub' && world.activeRegion === from) return 'expedition-lock';
  return 'not-open';
}

/** The flag a trainer battle sets when won; a revisit reads it, so they stay defeated. */
export function trainerDefeatedFlag(id: TrainerId | string): FlagId {
  return `trainer-${id}-defeated` as FlagId;
}

export function isTrainerDefeated(flags: FlagState, id: TrainerId | string): boolean {
  return Boolean(flags[trainerDefeatedFlag(id)]);
}

/** The flag a hall sets when its master is beaten; halls show as completed on revisits. */
export function hallCompleteFlag(id: HallId | string): FlagId {
  return `hall-${id}-complete` as FlagId;
}

export function isHallComplete(flags: FlagState, id: HallId | string): boolean {
  return Boolean(flags[hallCompleteFlag(id)]);
}
