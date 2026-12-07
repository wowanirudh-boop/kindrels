import { describe, expect, it } from 'vitest';
import type { AreaId, FlagId } from '../../contracts/ids';
import { sliceVersionConsistent } from '../../contracts/save';
import type { FlagState, WorldState } from '../../contracts/world';
import { checksumOf, createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../engine/save';
import {
  adoptLegacyWorldFlags,
  championshipFlag,
  DEFAULT_PLAYER_LOOK,
  migrateWorldV2toV3,
  playerLookOf,
  recordDiscovery,
  startExpedition,
  tryCompleteRegion,
} from '../../engine/world/travel';
import { FLAGS_SLICE } from './flagsSlice';
import { WORLD_SLICE } from './worldSlice';

/** A save envelope written by hand, as an older build wrote it (the checksum is recomputed). */
function handWritten(slices: Record<string, { v: number; data: unknown }>): string {
  return JSON.stringify({
    format: 'kindrels-save',
    schema: 1,
    gameVersion: '0.0.1',
    savedAt: 'x',
    seed: 3,
    slices,
    checksum: checksumOf(JSON.stringify(slices)),
  });
}

describe('world slice', () => {
  it('is a consistent version-3 slice whose fresh state validates', () => {
    expect(WORLD_SLICE.key).toBe('world');
    expect(WORLD_SLICE.version).toBe(3);
    expect(sliceVersionConsistent(WORLD_SLICE)).toBe(true);
    expect(WORLD_SLICE.validate(WORLD_SLICE.init())).toBe(true);
    expect(WORLD_SLICE.init()).toMatchObject({
      stepsWalked: 0,
      digLedger: {},
      discoveries: {},
      playerLook: 'player-a',
    });
  });

  it('migrates a version-1 save through v3: the new fields start empty or default, the rest is kept', () => {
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
    expect(back.notes).toContainEqual({ kind: 'migrated', key: 'world', from: 1, to: 3 });
    expect(sliceHandle(back.game, WORLD_SLICE).get()).toEqual({
      ...v1,
      stepsWalked: 0,
      digLedger: {},
      discoveries: {},
      playerLook: 'player-a',
    });
  });

  it('migrates a version-2 save to v3: the player wears the default look, the rest is kept', () => {
    const v2 = {
      regions: {},
      activeRegion: null,
      position: { areaId: 'campus', x: 17, y: 16, facing: 'up' },
      respawn: 'campus',
      gameDay: 2,
      quests: {},
      stepsWalked: 41,
      digLedger: { 'dig-fx-pit-a': 12 },
      discoveries: { habitat: ['fx-reeds'] },
    };
    const back = decode(createSliceRegistry([WORLD_SLICE]), handWritten({ world: { v: 2, data: v2 } }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.notes).toContainEqual({ kind: 'migrated', key: 'world', from: 2, to: 3 });
    const w = sliceHandle(back.game, WORLD_SLICE).get();
    expect(w).toEqual({ ...v2, playerLook: 'player-a' });
    expect(playerLookOf(w)).toBe('player-a');
    expect(migrateWorldV2toV3({ ...v2, playerLook: 'player-c' })).toMatchObject({ playerLook: 'player-c' });
    expect(() => migrateWorldV2toV3(null)).toThrow();
  });

  it('round-trips the chosen look and validates it', () => {
    const registry = createSliceRegistry([WORLD_SLICE]);
    const game = newGame(registry, 4);
    const world = sliceHandle(game, WORLD_SLICE);
    world.set({ ...world.get(), playerLook: 'player-c' });
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(playerLookOf(sliceHandle(back.game, WORLD_SLICE).get())).toBe('player-c');
    expect(WORLD_SLICE.validate({ ...world.get(), playerLook: 3 })).toBe(false);
    expect(WORLD_SLICE.validate({ ...world.get(), playerLook: 'Not An Id' })).toBe(false);
    const { playerLook: _p, ...bare } = world.get();
    expect(WORLD_SLICE.validate(bare)).toBe(true);
    expect(playerLookOf(bare)).toBe(DEFAULT_PLAYER_LOOK);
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
