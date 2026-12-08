/**
 * The campus travel desk for the whole game (track I6). It replaces the slice's desk (which
 * offered only Tidewater) with one trigger, `hub-travel-desk`, whose script runs
 * `campaign.desk`. The command builds its options from world state each time:
 *
 * - every region the player may book now (status `available`, and only with no expedition
 *   under way), with the level band it would get on first entry;
 * - the expedition under way, if any;
 * - revisits of completed regions (only with no expedition under way);
 * - "Not now".
 *
 * Booking runs `startExpedition`, which fixes the band and opens the region's campus gate;
 * a revisit runs `startRevisit`. The option building is pure (`deskOptions`) for tests.
 */
import { HUB_GATE_NAMES, TIDEWATER_BOOKED_FLAG } from '../../../content/hub/world/scripts';
import { bandFor, completedRegionCount, type LevelBand } from '../../contracts/bands';
import { type FlagId, REGION_IDS, type RegionId } from '../../contracts/ids';
import type { WorldState } from '../../contracts/world';
import { regionStatus, startExpedition, startRevisit, TravelError } from '../../engine/world/travel/regions';
import type { CampaignDeps } from './deps';
import { regionPack } from './regions';

/** The command the desk trigger runs. */
export const DESK_COMMAND = 'campaign.desk';

/** The desk's trigger id; it replaces the slice's desk of the same id. */
export const DESK_TRIGGER_ID = 'hub-travel-desk';

const DESK = 'Travel desk';

export type DeskAction =
  | { kind: 'book'; region: RegionId }
  | { kind: 'underway'; region: RegionId }
  | { kind: 'revisit'; region: RegionId }
  | { kind: 'leave' };

export interface DeskOption {
  label: string;
  action: DeskAction;
}

function nameOf(id: RegionId): string {
  return regionPack(id)?.def.name ?? id;
}

/** "The east gate is open." (the campus gate to the region; track STORY1). */
function gateOpen(id: RegionId): string {
  const gate = HUB_GATE_NAMES[id];
  return gate ? `The ${gate} is open.` : 'The gate is open.';
}

/** What the clerk says first before the first trip (track STORY1). */
export const DESK_FIRST_TRIP_LINES = [
  'First trip? Pick any open region. They all welcome new students.',
  'Your partner counts as caught in your first region, so it may battle in its halls.',
] as const;

/** The band a booking would get: the stored band, else the band for the current count k. */
export function bookingBand(world: WorldState, id: RegionId): LevelBand {
  return world.regions[id]?.band ?? bandFor(completedRegionCount(world));
}

/** The desk's options for this world state, in region order, "Not now" last. */
export function deskOptions(world: WorldState): DeskOption[] {
  const out: DeskOption[] = [];
  const active = world.activeRegion;
  if (active) {
    out.push({
      label: `${nameOf(active)}: expedition under way`,
      action: { kind: 'underway', region: active },
    });
  } else {
    for (const id of REGION_IDS) {
      if (regionStatus(world, id) !== 'available') continue;
      const b = bookingBand(world, id);
      out.push({
        label: `${nameOf(id)} expedition (levels ${b.lo}–${b.hi})`,
        action: { kind: 'book', region: id },
      });
    }
    for (const id of REGION_IDS) {
      if (regionStatus(world, id) !== 'complete') continue;
      out.push({ label: `Revisit ${nameOf(id)}`, action: { kind: 'revisit', region: id } });
    }
  }
  out.push({ label: 'Not now', action: { kind: 'leave' } });
  return out;
}

/**
 * Applies a desk action to the world: the new world state and what the clerk says. Pure; a
 * travel rule the action breaks comes back as the clerk's refusal with the world unchanged.
 */
export function applyDeskAction(
  world: WorldState,
  action: DeskAction,
): { world: WorldState; line: string | null } {
  try {
    switch (action.kind) {
      case 'book': {
        const next = startExpedition(world, action.region);
        return {
          world: next,
          line: `Booked: an expedition to the ${nameOf(action.region)}. ${gateOpen(action.region)}`,
        };
      }
      case 'underway':
        return {
          world,
          line: `Your expedition to the ${nameOf(action.region)} is under way. ${gateOpen(action.region)}`,
        };
      case 'revisit':
        return {
          world: startRevisit(world, action.region),
          line: `Booked: a revisit to the ${nameOf(action.region)}. ${gateOpen(action.region)}`,
        };
      case 'leave':
        return { world, line: null };
    }
  } catch (e) {
    if (!(e instanceof TravelError)) throw e;
    const line =
      e.code === 'expedition-active'
        ? 'One expedition at a time. Finish the one under way first.'
        : 'That journey cannot be booked yet.';
    return { world, line };
  }
}

/** Hub triggers that replace the slice's by id (the travel desk). */
export function deskTriggers(): {
  id: string;
  on: 'interact';
  areaId: string;
  target: string;
  region: 'hub';
  script: { cmd: string }[];
}[] {
  return [
    {
      id: DESK_TRIGGER_ID,
      on: 'interact',
      areaId: 'campus',
      target: 'travel-clerk',
      region: 'hub',
      script: [{ cmd: DESK_COMMAND }],
    },
  ];
}

/** Registers the desk's command. */
export function registerDesk(d: CampaignDeps): void {
  const { game: g, systems: s, ui } = d;
  s.scripts.registerCommand(DESK_COMMAND, async () => {
    const w = g.world.get();
    if (!w.activeRegion && !Object.values(w.regions).some((r) => r?.status === 'complete'))
      for (const line of DESK_FIRST_TRIP_LINES) await ui.say(DESK, [line]);
    const options = deskOptions(g.world.get());
    const pick = await ui.choose(
      DESK,
      ['Where would you like to go?'],
      options.map((o) => o.label),
    );
    const option = options[pick];
    if (!option) return;
    const { world, line } = applyDeskAction(g.world.get(), option.action);
    if (world !== g.world.get()) {
      g.world.set(world);
      if (option.action.kind === 'book') g.settleFirstRegion(option.action.region);
      if (option.action.kind === 'book' && option.action.region === 'tidewater')
        s.scripts.setFlag(TIDEWATER_BOOKED_FLAG as FlagId, true);
      s.requestSave();
    }
    if (line) await ui.say(DESK, [line]);
  });
}
