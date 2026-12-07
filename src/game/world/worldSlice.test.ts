import { describe, expect, it } from 'vitest';
import type { AreaId, FlagId } from '../../contracts/ids';
import { sliceVersionConsistent } from '../../contracts/save';
import type { FlagState, WorldState } from '../../contracts/world';
import { checksumOf, createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../engine/save';
import {
  adoptLegacyWorldFlags,
  championshipFlag,
  recordDiscovery,
  startExpedition,
  tryCompleteRegion,
} from '../../engine/world/travel';
import { FLAGS_SLICE } from './flagsSlice';
import { WORLD_SLICE } from './worldSlice';

describe('world slice', () => {
  it('is a consistent version-2 slice whose fresh state validates', () => {
    expect(WORLD_SLICE.key).toBe('world');
    expect(WORLD_SLICE.version).toBe(2);
    expect(sliceVersionConsistent(WORLD_SLICE)).toBe(true);
    expect(WORLD_SLICE.validate(WORLD_SLICE.init())).toBe(true);
    expect(WORLD_SLICE.init()).toMatchObject({ stepsWalked: 0, digLedger: {}, discoveries: {} });
  });

  it('migrates a version-1 save: the new fields start empty, the rest is kept', () => {
    const v1 = {
      regions: {
        tidewater: {
          status: 'active',
          completedAtEntry: 0,
          band: { lo: 1, hi: 40 },
          visitedAreas: ['fx-lane'],
        },
      },
      activeRegion: 'tidewater',
      position: { areaId: 'fx-lane', x: 2, y: 3, facing: 'up' },
      respawn: 'hub-yard',
      gameDay: 5,
      quests: { 'lost-net': 1 },
    };
    // A v1 envelope written by hand (the checksum is recomputed by the save layer's helper).
    const slices = { world: { v: 1, data: v1 } };
    const body = JSON.stringify(slices);
    const text = JSON.stringify({
      format: 'kindrels-save',
      schema: 1,
      gameVersion: '0.0.1',
      savedAt: 'x',
      seed: 3,
      slices,
      checksum: checksumOf(body),
    });
    const registry = createSliceRegistry([WORLD_SLICE]);
    const back = decode(registry, text);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.notes).toContainEqual({ kind: 'migrated', key: 'world', from: 1, to: 2 });
    expect(sliceHandle(back.game, WORLD_SLICE).get()).toEqual({
      ...v1,
      stepsWalked: 0,
      digLedger: {},
      discoveries: {},
    });
  });

  it('adopts the step count and dig ledger a version-1 save kept in flags', () => {
    const world = WORLD_SLICE.init();
    const flags = { 'world-steps-walked': 900, 'dig-fx-pit-a': 400, 'fx-seen': true } as FlagState;
    const r = adoptLegacyWorldFlags(world, flags);
    expect(r.adopted).toBe(true);
    expect(r.world.stepsWalked).toBe(900);
    expect(r.world.digLedger).toEqual({ 'dig-fx-pit-a': 400 });
    expect(r.flags).toEqual({ 'fx-seen': true });
    expect(WORLD_SLICE.validate(r.world)).toBe(true);
    expect(FLAGS_SLICE.validate(r.flags)).toBe(true);
    const again = adoptLegacyWorldFlags(r.world, r.flags);
    expect(again.adopted).toBe(false);
    expect(again.world).toBe(r.world);
  });

  it('records discoveries once and validates the v2 fields', () => {
    let w = WORLD_SLICE.init();
    let r = recordDiscovery(w, 'habitat', 'fx-reeds');
    expect(r.first).toBe(true);
    w = r.world;
    r = recordDiscovery(w, 'habitat', 'fx-reeds');
    expect(r.first).toBe(false);
    expect(w.discoveries).toEqual({ habitat: ['fx-reeds'] });
    expect(WORLD_SLICE.validate({ ...w, stepsWalked: -1 })).toBe(false);
    expect(WORLD_SLICE.validate({ ...w, digLedger: { 'dig-a': 'x' } })).toBe(false);
    expect(WORLD_SLICE.validate({ ...w, discoveries: { weather: ['x'] } })).toBe(false);
    // The v2 fields are optional in the contract: a state without them still validates.
    const { stepsWalked: _s, digLedger: _d, discoveries: _x, ...bare } = w;
    expect(WORLD_SLICE.validate(bare)).toBe(true);
  });

  it('round-trips through the save layer with a frozen band and quests', () => {
    const registry = createSliceRegistry([WORLD_SLICE, FLAGS_SLICE]);
    const game = newGame(registry, 77);
    const world = sliceHandle(game, WORLD_SLICE);
    const flags = sliceHandle(game, FLAGS_SLICE);
    const done = { [championshipFlag('tidewater')]: true } as FlagState;
    let w: WorldState = tryCompleteRegion(startExpedition(world.get(), 'tidewater'), 'tidewater', done, []);
    w = startExpedition(w, 'fjord');
    w = {
      ...w,
      position: { areaId: 'fx-lane' as AreaId, x: 3, y: 9, facing: 'left' },
      gameDay: 12,
      quests: { 'lost-net': 2 } as WorldState['quests'],
    };
    world.set(w);
    flags.set({ ...done, ['tidewater-ferry-trips' as FlagId]: 3 });

    const text = encode(registry, game, { gameVersion: '0.0.1', savedAt: '2026-12-07T10:00:00.000Z' });
    const back = decode(registry, text);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    const w2 = sliceHandle(back.game, WORLD_SLICE).get();
    expect(w2).toEqual(w);
    expect(w2.regions.fjord?.band).toEqual({ lo: 30, hi: 75 });
    expect(w2.regions.tidewater?.band).toEqual({ lo: 1, hi: 40 });
    expect(sliceHandle(back.game, FLAGS_SLICE).get()['tidewater-ferry-trips' as FlagId]).toBe(3);
  });

  it('refuses to save an invalid state', () => {
    const registry = createSliceRegistry([WORLD_SLICE]);
    const game = newGame(registry, 1);
    sliceHandle(game, WORLD_SLICE).set({ ...WORLD_SLICE.init(), activeRegion: 'fjord' });
    expect(() => encode(registry, game, { gameVersion: '0', savedAt: 'x' })).toThrow();
  });
});
