/**
 * Halls in the game (track I6) on T19's hall engine: crests, hall order and the hall party.
 *
 * - A crest is won by beating the hall's master; it is kept as the flag `hall-<id>-won` in the
 *   `flags` slice (no new save slice; an old save simply has none).
 * - Halls are taken in the region's story order (`nextHall`): a master whose hall is not next
 *   sends the player to the next one.
 * - Only Kindrels caught (or given) in the hall's region may battle there (`hallDoor`). Until
 *   the hall door screen exists (T20), the hall party is the eligible members of the party, in
 *   party order; storage is not drawn from.
 * - Once every hall is won, the region's championship opens (`regionHallsComplete`).
 */
import type { HallId, RegionId } from '../../contracts/ids';
import type { Kindrel } from '../../contracts/kindrel';
import type { HallDef } from '../../contracts/trainer';
import type { FlagState } from '../../contracts/world';
import { hallDoor, nextHall, regionHallsComplete } from '../../engine/halls';
import { allHalls, regionPack } from './regions';
import { hallWonFlag } from './trainers';

export { hallWonFlag };

export function hallDef(id: HallId | string): HallDef | undefined {
  return allHalls().find((h) => h.id === id);
}

/** The crests won in a region, in story order. */
export function crestsOf(flags: FlagState, regionId: RegionId | string): HallId[] {
  const pack = regionPack(regionId);
  if (!pack) return [];
  return pack.def.hallIds.filter((id) => flags[hallWonFlag(id)] === true);
}

/** Every crest won, over all regions. */
export function crestCount(flags: FlagState): number {
  return allHalls().filter((h) => flags[hallWonFlag(h.id)] === true).length;
}

/** The region's next hall in story order, or undefined once all are won. */
export function nextHallOf(flags: FlagState, regionId: RegionId | string): HallId | undefined {
  const pack = regionPack(regionId);
  return pack ? nextHall(pack.def, crestsOf(flags, regionId)) : undefined;
}

/** True once every hall of the region is won (the championship opens). */
export function hallsComplete(flags: FlagState, regionId: RegionId | string): boolean {
  const pack = regionPack(regionId);
  return pack ? regionHallsComplete(pack.def, crestsOf(flags, regionId)) : false;
}

/** The hall party: the eligible party members, in party order. */
export function hallParty(hall: Pick<HallDef, 'id' | 'regionId'>, party: readonly Kindrel[]): Kindrel[] {
  const door = hallDoor(hall, party, []);
  const ok = new Set(door.entries.filter((e) => e.eligible).map((e) => e.uid));
  return party.filter((k) => ok.has(k.uid));
}

/** Why the hall master will not battle now, or null. */
export function hallRefusal(
  hall: HallDef,
  flags: FlagState,
  party: readonly Kindrel[],
  regionName: (id: string) => string,
): string | null {
  const next = nextHallOf(flags, hall.regionId);
  if (next !== undefined && next !== hall.id) {
    const n = hallDef(next);
    return `Halls are taken in order here. Come back once you hold the crest of ${n ? hallName(n) : 'the hall before this one'}.`;
  }
  if (hallParty(hall, party).every((k) => k.hp <= 0))
    return `Only Kindrels caught in the ${regionName(hall.regionId)} may battle in its halls, and none of yours can.`;
  return null;
}

/** A hall's display name from its area id: `rootfall-hall` → `Rootfall Hall`. */
export function hallName(hall: Pick<HallDef, 'areaId' | 'id'>): string {
  const base = String(hall.areaId || hall.id);
  return base
    .split('-')
    .map((w) => (w ? w[0]?.toUpperCase() + w.slice(1) : w))
    .join(' ');
}

/** A crest's display name from its id: `canopy-crest-hive` → `Hive Crest`. */
export function crestName(hall: Pick<HallDef, 'crestId'>): string {
  const words = String(hall.crestId)
    .replace(/^.*crest-/, '')
    .split('-');
  return `${words.map((w) => (w ? w[0]?.toUpperCase() + w.slice(1) : w)).join(' ')} Crest`;
}
