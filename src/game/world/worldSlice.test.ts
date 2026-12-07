import { describe, expect, it } from 'vitest';
import type { AreaId, FlagId } from '../../contracts/ids';
import { sliceVersionConsistent } from '../../contracts/save';
import type { FlagState, WorldState } from '../../contracts/world';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../engine/save';
import { championshipFlag, startExpedition, tryCompleteRegion } from '../../engine/world/travel';
import { FLAGS_SLICE } from './flagsSlice';
import { WORLD_SLICE } from './worldSlice';

describe('world slice', () => {
  it('is a consistent version-1 slice whose fresh state validates', () => {
    expect(WORLD_SLICE.key).toBe('world');
    expect(sliceVersionConsistent(WORLD_SLICE)).toBe(true);
    expect(WORLD_SLICE.validate(WORLD_SLICE.init())).toBe(true);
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
