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
import {
  HUB_GATE_NAMES,
  HUB_GATE_WHERE,
  HUB_REGION_INFO,
  TIDEWATER_BOOKED_FLAG,
} from '../../../content/hub/world/scripts';
import { bandFor, completedRegionCount, type LevelBand, levelAt } from '../../contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type FlagId,
  type ItemId,
  REGION_IDS,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../contracts/ids';
import type { WorldState } from '../../contracts/world';
import { npcLevelAt } from '../../engine/trainers/buildTeam';
import { regionStatus, startExpedition, startRevisit, TravelError } from '../../engine/world/travel/regions';
import { formName } from '../slice/catalog';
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

/** "The Tidewater gate is open. It's at the east end of the main path." (track STORY1). */
function gateOpen(id: RegionId): string {
  const gate = HUB_GATE_NAMES[id];
  const where = HUB_GATE_WHERE[id];
  if (!gate) return 'The gate is open.';
  return where ? `The ${gate} is open. It’s ${where}.` : `The ${gate} is open.`;
}

/**
 * What the clerk says before any trip with no expedition under way (track STORY1; the
 * playtest found the one-way rule only at the gate): a trip is one way until the region is done.
 */
export const DESK_ONE_WAY_LINES = [
  'Each trip is one way. The gate home stays shut until you finish that region.',
  'Finishing means winning its championship and seeing its story through.',
] as const;

/** The first partner's id among the party's Kindrels: the starter, if any. */
export interface DeskPartner {
  formId: string;
  name: string;
}

/**
 * Why the regions not offered are shut, in one line (track FIX3a; playtests speedrun-e, -g and
 * -h asked for Canopy, Iron Capital or Sky Shelf on the first trip and were not told why they
 * could not have them). Null when nothing is locked.
 */
export function lockedLine(world: WorldState): string | null {
  const locked = REGION_IDS.filter((id) => regionStatus(world, id) === 'locked');
  if (locked.length === 0) return null;
  const names = locked.map((id) => `the ${nameOf(id)}`);
  const joined = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? '');
  const list = joined.charAt(0).toUpperCase() + joined.slice(1);
  const standardLeft = STANDARD_REGION_IDS.filter((id) => regionStatus(world, id) !== 'complete').length;
  if (standardLeft > 0)
    return `${list} ${locked.length > 1 ? 'open' : 'opens'} only after you finish the ${STANDARD_REGION_IDS.length} regions offered here (${standardLeft} to go).`;
  const next = ADVANCED_REGION_IDS.find((id) => regionStatus(world, id) === 'available');
  return next
    ? `${list} ${locked.length > 1 ? 'open' : 'opens'} one at a time, after the ${nameOf(next)}.`
    : `${list} ${locked.length > 1 ? 'open' : 'opens'} after the region before it.`;
}

/** The orb the desk gives on a first trip. */
export const DEPARTURE_ORB = 'field-orb' as ItemId;
/**
 * Every player leaves the campus for a first trip with at least this many Field Orbs (track
 * FIX3a; playtests speedrun-g and -h left with 0 or 1 after the practice and a first catch).
 */
export const DEPARTURE_ORBS = 5;

/** How many orbs the first-trip gift adds to `have` (0 when the bag already holds enough). */
export function departureGift(have: number): number {
  return Math.max(0, DEPARTURE_ORBS - have);
}

/** The standard regions that suit a first partner (`HUB_REGION_INFO`). */
export function regionsSuiting(formId: string): RegionId[] {
  return REGION_IDS.filter((id) => HUB_REGION_INFO[id]?.suits.includes(formId));
}

/** The band a booking would get: the stored band, else the band for the current count k. */
export function bookingBand(world: WorldState, id: RegionId): LevelBand {
  return world.regions[id]?.band ?? bandFor(completedRegionCount(world));
}

/**
 * Where a booking starts (track curve1; the desk showed every region as "levels 1–40"): the
 * lowest wild level of the region's first walking habitat up to its first hall master's ace
 * (eased in the first leg, on Normal), and the band's top. Null when the region has no data.
 */
export function startingLevels(
  world: WorldState,
  id: RegionId,
): { lo: number; hall: number; top: number } | null {
  const pack = regionPack(id);
  const band = bookingBand(world, id);
  const k = completedRegionCount(world);
  const habitat = pack?.habitats.find((h) => h.method === 'walk');
  const hall = pack ? [...pack.halls].sort((a, b) => a.relLevel[1] - b.relLevel[1])[0] : undefined;
  const master = hall ? pack?.trainers.find((t) => t.id === hall.hallMasterId) : undefined;
  if (!habitat || !hall || !master) return null;
  const lo = Math.min(...habitat.slots.map((s) => levelAt(band, s.relLevel[0])));
  const hallLevel = npcLevelAt(band, master.relLevel[1], master, { k, difficulty: 'normal' });
  return { lo, hall: hallLevel, top: band.hi };
}

/** The desk's options for this world state, in region order, "Not now" last. */
export function deskOptions(world: WorldState, partner?: DeskPartner): DeskOption[] {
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
      const start = startingLevels(world, id);
      const levels = start ? `levels ${start.lo}–${start.hall} to the first hall` : `levels ${b.lo}–${b.hi}`;
      const info = HUB_REGION_INFO[id];
      const suits = partner && info?.suits.includes(partner.formId) ? ` · ★ suits ${partner.name}` : '';
      out.push({
        label: `${nameOf(id)}${info ? `: ${info.flavour}` : ''} (${levels})${suits}`,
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
    const firstTrip = !w.activeRegion && !Object.values(w.regions).some((r) => r?.status === 'complete');
    if (!w.activeRegion) for (const line of DESK_ONE_WAY_LINES) await ui.say(DESK, [line]);
    // A first trip suggests the regions that suit the first partner (track STORY1).
    const starter = [...g.party(), ...g.stored()].find((k) => k.capture.method === 'starter');
    const partner = starter
      ? { formId: String(starter.formId), name: formName(g.db, starter.formId) }
      : undefined;
    if (firstTrip && partner) {
      const names = regionsSuiting(partner.formId).map(nameOf);
      if (names.length)
        await ui.say(DESK, [
          `With ${partner.name}, the ${names.join(' or the ')} would make a good first trip.`,
        ]);
    }
    if (!w.activeRegion) {
      const locked = lockedLine(w);
      if (locked) await ui.say(DESK, [locked]);
    }
    const options = deskOptions(g.world.get(), partner);
    const pick = await ui.choose(
      DESK,
      ['Where would you like to go?'],
      options.map((o) => o.label),
      undefined,
      { guard: true },
    );
    const option = options[pick];
    if (!option) return;
    if (option.action.kind === 'book') {
      const ok = await ui.choose(
        DESK,
        [`Book the ${nameOf(option.action.region)}? You can’t come back until it’s done.`],
        ['Book it', 'Not yet'],
        undefined,
        { guard: true },
      );
      if (ok !== 0) return;
    }
    const { world, line } = applyDeskAction(g.world.get(), option.action);
    if (world !== g.world.get()) {
      g.world.set(world);
      if (option.action.kind === 'book') g.settleFirstRegion(option.action.region);
      if (option.action.kind === 'book' && option.action.region === 'tidewater')
        s.scripts.setFlag(TIDEWATER_BOOKED_FLAG as FlagId, true);
      s.requestSave();
    }
    if (line) await ui.say(DESK, [line]);
    // The departure gift: a first trip never starts short of orbs (FIX3a).
    if (firstTrip && option.action.kind === 'book' && world !== w) {
      const have = g.items()[DEPARTURE_ORB] ?? 0;
      const gift = departureGift(have);
      if (gift > 0) {
        g.setItems({ ...g.items(), [DEPARTURE_ORB]: have + gift });
        s.requestSave();
      }
      await ui.say(DESK, [
        gift > 0
          ? `And a gift from the university for your first trip: ${gift} Field Orb${gift === 1 ? '' : 's'}. You have ${have + gift} now.`
          : `You have ${have} Field Orbs. That will do for a start.`,
        'Every town store sells more orbs. Look for the blue roof.',
      ]);
    }
  });
}
