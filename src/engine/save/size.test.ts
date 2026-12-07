import { describe, expect, it } from 'vitest';
import { collectionSlice } from '../../../tests/fixtures/saves/collectionSlice';
import { MAX_STORED_KINDRELS, maxCollection } from '../../../tests/fixtures/saves/maxKindrel';
import { createRng } from '../rng';
import { createSaveSystem } from './index';
import { createMapSaveStorage } from './testing';

/**
 * The browser budget (≤ 100 ms in Chromium) is measured by
 * tests/fixtures/saves/bench/chromium.mjs. Here the bound is loose, so shared CI runners
 * do not flake, and the measured numbers are printed.
 */
const NODE_ROUND_TRIP_BOUND_MS = 1000;

describe('save size', () => {
  it(`round trips ${MAX_STORED_KINDRELS} maximum-size Kindrels`, async () => {
    const kindrels = maxCollection(createRng(1500).fork('fixture'));
    const storage = createMapSaveStorage();
    const saves = createSaveSystem({ storage, slices: [collectionSlice], gameVersion: 'size-test' });
    const game = saves.newGame(1);
    saves.handle(game, collectionSlice).set({ kindrels });

    // Warm up once so the timing reflects steady-state code.
    await saves.save(9, game, 'warm-up');
    await saves.load(9);

    const t0 = performance.now();
    await saves.save(0, game, '2026-12-07T00:00:00.000Z');
    const r = await saves.load(0);
    const ms = performance.now() - t0;

    expect(r.status === 'ok' && r.source).toBe('primary');
    if (r.status !== 'ok') return;
    expect(saves.handle(r.game, collectionSlice).get().kindrels).toEqual(kindrels);

    const chars = (await saves.exportSlot(0))?.length ?? 0;
    const bytes = new TextEncoder().encode((await saves.exportSlot(0)) ?? '').length;
    console.info(
      `save size: ${MAX_STORED_KINDRELS} Kindrels = ${(bytes / 1e6).toFixed(2)} MB ` +
        `(${Math.round(bytes / MAX_STORED_KINDRELS)} B each, ${chars} chars); node round trip ${ms.toFixed(1)} ms`,
    );
    expect(ms).toBeLessThan(NODE_ROUND_TRIP_BOUND_MS);
  }, 30_000);
});
