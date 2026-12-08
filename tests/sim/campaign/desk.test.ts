import { describe, expect, it } from 'vitest';
import { bandFor } from '../../../src/contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../../src/contracts/ids';
import type { WorldState } from '../../../src/contracts/world';
import { startExpedition } from '../../../src/engine/world/travel/regions';
import { initialWorldState } from '../../../src/engine/world/travel/worldState';
import {
  applyDeskAction,
  type DeskAction,
  deskOptions,
  deskTriggers,
  startingLevels,
} from '../../../src/game/campaign/desk';

const fresh = (): WorldState => initialWorldState({ areaId: 'campus' as AreaId, x: 0, y: 0 });

const kinds = (w: WorldState, kind: DeskAction['kind']): RegionId[] =>
  deskOptions(w).flatMap((o) => (o.action.kind === kind && 'region' in o.action ? [o.action.region] : []));

function complete(w: WorldState, ids: readonly RegionId[]): WorldState {
  const regions = { ...w.regions };
  ids.forEach((id, k) => {
    regions[id] = { status: 'complete', completedAtEntry: k, band: { ...bandFor(k) }, visitedAreas: [] };
  });
  return { ...w, regions, activeRegion: null };
}

describe('the campus travel desk', () => {
  it('replaces the slice desk by id', () => {
    const [t] = deskTriggers();
    expect(t).toMatchObject({ id: 'hub-travel-desk', areaId: 'campus', target: 'travel-clerk' });
    expect(t?.script[0]?.cmd).toMatch(/^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/);
  });

  it('offers only the five standard regions on a new world, with the k = 0 band', () => {
    const w = fresh();
    expect(kinds(w, 'book')).toEqual([...STANDARD_REGION_IDS]);
    expect(kinds(w, 'revisit')).toEqual([]);
    const opts = deskOptions(w);
    expect(opts.at(-1)).toEqual({ label: 'Not now', action: { kind: 'leave' } });
    expect(opts[0]?.label).toContain('Tidewater Delta');
    // The region's real start (track curve1), not the whole band: first habitat to first hall.
    const start = startingLevels(w, 'tidewater' as RegionId);
    expect(start).not.toBeNull();
    expect(opts[0]?.label).toContain(`levels ${start?.lo}–${start?.hall} to the first hall`);
    expect(start?.hall).toBeLessThan(bandFor(0).hi);
  });

  it('booking one makes it active and closes every other booking', () => {
    const r = applyDeskAction(fresh(), { kind: 'book', region: 'terrace' });
    expect(r.world.activeRegion).toBe('terrace');
    expect(r.line).toContain('gate is open');
    expect(kinds(r.world, 'book')).toEqual([]);
    expect(kinds(r.world, 'underway')).toEqual(['terrace']);
    const again = applyDeskAction(r.world, { kind: 'book', region: 'fjord' });
    expect(again.world).toBe(r.world);
  });

  it('opens the first advanced region once all five standard regions are complete', () => {
    const four = complete(fresh(), STANDARD_REGION_IDS.slice(0, 4));
    expect(kinds(four, 'book')).toEqual([STANDARD_REGION_IDS[4]]);
    const s4 = startingLevels(four, 'canopy' as RegionId);
    expect(deskOptions(four)[0]?.label).toContain(`levels ${s4?.lo}–${s4?.hall} to the first hall`);
    expect(s4?.lo).toBeGreaterThanOrEqual(bandFor(4).lo);
    const five = complete(fresh(), STANDARD_REGION_IDS);
    expect(kinds(five, 'book')).toEqual([ADVANCED_REGION_IDS[0]]);
  });

  it('offers revisits only of complete regions, and only with no expedition under way', () => {
    const w = complete(fresh(), ['tidewater', 'canopy']);
    expect(kinds(w, 'revisit')).toEqual(['tidewater', 'canopy']);
    const r = applyDeskAction(w, { kind: 'revisit', region: 'canopy' });
    expect(r.world).toBe(w);
    expect(r.line).toContain('revisit');
    const busy = startExpedition(w, 'fjord');
    expect(kinds(busy, 'revisit')).toEqual([]);
    expect(applyDeskAction(busy, { kind: 'revisit', region: 'canopy' }).line).toContain('One expedition');
    expect(applyDeskAction(w, { kind: 'revisit', region: 'fjord' }).line).toContain('cannot be booked');
  });
});
