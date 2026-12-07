import { describe, expect, it } from 'vitest';
import { bandFor } from '../../../contracts/bands';
import {
  ADVANCED_REGION_IDS,
  type AreaId,
  type FlagId,
  type RegionId,
  STANDARD_REGION_IDS,
} from '../../../contracts/ids';
import type { FlagState, WorldState } from '../../../contracts/world';
import {
  championshipFlag,
  gateClosedReason,
  gateOpen,
  hallCompleteFlag,
  initialWorldState,
  isHallComplete,
  isTrainerDefeated,
  isWorldState,
  recordAreaVisit,
  regionBand,
  regionStatus,
  regionStatuses,
  startExpedition,
  startRevisit,
  TravelError,
  trainerDefeatedFlag,
  tryCompleteRegion,
  visitMode,
} from './index';

const fresh = () => initialWorldState({ areaId: 'hub-yard' as AreaId, x: 1, y: 1 });
const core = (r: RegionId) => [`${r}-story-done` as FlagId];
const doneFlags = (r: RegionId): FlagState =>
  ({ [championshipFlag(r)]: true, [`${r}-story-done`]: true }) as FlagState;

/** Plays a region from expedition to completion. */
function complete(w: WorldState, r: RegionId): WorldState {
  return tryCompleteRegion(startExpedition(w, r), r, doneFlags(r), core(r));
}

describe('region states', () => {
  it('opens the five standard regions and locks the advanced ones', () => {
    const s = regionStatuses(fresh());
    for (const r of STANDARD_REGION_IDS) expect(s[r]).toBe('available');
    for (const r of ADVANCED_REGION_IDS) expect(s[r]).toBe('locked');
  });

  it('allows at most one active region', () => {
    const w = startExpedition(fresh(), 'fjord');
    expect(regionStatus(w, 'fjord')).toBe('active');
    expect(w.activeRegion).toBe('fjord');
    expect(() => startExpedition(w, 'terrace')).toThrow(TravelError);
    expect(Object.values(w.regions).filter((r) => r?.status === 'active')).toHaveLength(1);
    expect(isWorldState(w)).toBe(true);
  });

  it('opens the advanced regions in their order', () => {
    let w = fresh();
    for (const r of STANDARD_REGION_IDS.slice(0, 4)) w = complete(w, r);
    expect(regionStatus(w, 'sky-shelf')).toBe('locked');
    w = complete(w, 'canopy');
    expect(regionStatus(w, 'sky-shelf')).toBe('available');
    expect(regionStatus(w, 'iron-capital')).toBe('locked');
    expect(() => startExpedition(w, 'first-wilds')).toThrow(/not open/);
    w = complete(w, 'sky-shelf');
    expect(regionStatus(w, 'iron-capital')).toBe('available');
    expect(regionStatus(w, 'first-wilds')).toBe('locked');
    w = complete(w, 'iron-capital');
    expect(regionStatus(w, 'first-wilds')).toBe('available');
    w = complete(w, 'first-wilds');
    expect(Object.values(regionStatuses(w))).toEqual(Array(8).fill('complete'));
  });

  it('completes only on the championship plus the core story flags', () => {
    const w = startExpedition(fresh(), 'tidewater');
    expect(
      tryCompleteRegion(w, 'tidewater', { [championshipFlag('tidewater')]: true }, core('tidewater')),
    ).toBe(w);
    expect(
      tryCompleteRegion(w, 'tidewater', { 'tidewater-story-done': true } as FlagState, core('tidewater')),
    ).toBe(w);
    const done = tryCompleteRegion(w, 'tidewater', doneFlags('tidewater'), core('tidewater'));
    expect(regionStatus(done, 'tidewater')).toBe('complete');
    expect(done.activeRegion).toBeNull();
    expect(championshipFlag('tidewater')).toBe('tidewater-championship-complete');
  });
});

describe('bands', () => {
  it('fixes the band at first entry from the completed count', () => {
    let w = complete(fresh(), 'tidewater');
    w = complete(w, 'terrace');
    w = complete(w, 'starwell');
    w = startExpedition(w, 'fjord');
    expect(w.regions.fjord).toMatchObject({ completedAtEntry: 3, band: bandFor(3) });
    expect(regionBand(w, 'fjord')).toEqual({ lo: 100, hi: 160 });
  });

  it('keeps the original band on a revisit', () => {
    let w = complete(fresh(), 'tidewater');
    for (const r of ['terrace', 'starwell', 'fjord'] as const) w = complete(w, r);
    expect(regionBand(w, 'tidewater')).toEqual(bandFor(0));
    expect(regionBand(w, 'canopy')).toEqual(bandFor(4));
    w = startRevisit(w, 'tidewater');
    expect(visitMode(w, 'tidewater')).toBe('revisit');
    expect(regionBand(w, 'tidewater')).toEqual({ lo: 1, hi: 40 });
  });
});

describe('revisits', () => {
  it('are allowed only for completed regions with no active expedition', () => {
    let w = complete(fresh(), 'tidewater');
    expect(() => startRevisit(w, 'terrace')).toThrow(/complete/);
    w = startExpedition(w, 'terrace');
    expect(() => startRevisit(w, 'tidewater')).toThrow(/under way/);
    expect(visitMode(w, 'tidewater')).toBe('closed');
  });

  it('keeps defeated trainers defeated and halls completed', () => {
    const flags: FlagState = {
      [trainerDefeatedFlag('reed-scout')]: true,
      [hallCompleteFlag('tw-hall-1')]: true,
    };
    expect(isTrainerDefeated(flags, 'reed-scout')).toBe(true);
    expect(isTrainerDefeated(flags, 'reed-guard')).toBe(false);
    expect(isHallComplete(flags, 'tw-hall-1')).toBe(true);
    expect(trainerDefeatedFlag('reed-scout')).toBe('trainer-reed-scout-defeated');
  });
});

describe('gates', () => {
  const toHub = { leadsTo: 'hub' as const };
  const toTide = { leadsTo: 'tidewater' as const };
  const inside = { leadsTo: 'fjord' as const };

  it('keeps the active region shut (the expedition lock)', () => {
    const w = startExpedition(fresh(), 'fjord');
    expect(gateOpen(w, 'fjord', toHub, {})).toBe(false);
    expect(gateClosedReason(w, 'fjord', toHub, {})).toBe('expedition-lock');
    expect(gateOpen(w, 'fjord', inside, {})).toBe(true);
    // From the hub, the way into the active region is open; others are not.
    expect(gateOpen(w, 'hub', { leadsTo: 'fjord' }, {})).toBe(true);
    expect(gateOpen(w, 'hub', toTide, {})).toBe(false);
  });

  it('opens the way out once the region is complete, and into completed regions for revisits', () => {
    const w = complete(fresh(), 'tidewater');
    expect(gateOpen(w, 'tidewater', toHub, {})).toBe(true);
    expect(gateOpen(w, 'hub', toTide, {})).toBe(true);
    expect(gateOpen(w, 'hub', { leadsTo: 'terrace' }, {})).toBe(false);
    expect(gateClosedReason(w, 'hub', { leadsTo: 'terrace' }, {})).toBe('not-open');
  });

  it('also needs a gate flag when one is set', () => {
    const w = complete(fresh(), 'tidewater');
    const g = { leadsTo: 'hub' as const, opensWhen: 'tw-bridge-fixed' as FlagId };
    expect(gateOpen(w, 'tidewater', g, {})).toBe(false);
    expect(gateClosedReason(w, 'tidewater', g, {})).toBe('flag');
    expect(gateOpen(w, 'tidewater', g, { 'tw-bridge-fixed': true } as FlagState)).toBe(true);
  });
});

describe('the world state', () => {
  it('records area visits once', () => {
    const w = startExpedition(fresh(), 'tidewater');
    const a = recordAreaVisit(w, 'tidewater', 'tw-route-1' as AreaId);
    expect(a.first).toBe(true);
    const b = recordAreaVisit(a.world, 'tidewater', 'tw-route-1' as AreaId);
    expect(b.first).toBe(false);
    expect(b.world.regions.tidewater?.visitedAreas).toEqual(['tw-route-1']);
  });

  it('validates its shape', () => {
    const w = startExpedition(fresh(), 'tidewater');
    expect(isWorldState(fresh())).toBe(true);
    expect(isWorldState(w)).toBe(true);
    expect(isWorldState({ ...w, activeRegion: null })).toBe(false);
    expect(isWorldState({ ...w, activeRegion: 'terrace' })).toBe(false);
    expect(isWorldState({ ...w, regions: { atlantis: w.regions.tidewater } })).toBe(false);
    expect(isWorldState({ ...w, quests: { 'q-1': -1 } })).toBe(false);
    expect(isWorldState({ ...w, position: { ...w.position, facing: 'north' } })).toBe(false);
    expect(isWorldState(null)).toBe(false);
  });
});
