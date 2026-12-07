/**
 * Browser entry for the save benchmark (run by tests/e2e/saves.spec.ts). It times the 1,500-Kindrel
 * round trip: engine only (encode, checksum, parse, validate) and through IndexedDB.
 */

import {
  readStoredKindrel,
  writeStoredKindrel,
} from '../../../../src/engine/progression/kindrel/storageSlice';
import { createRng } from '../../../../src/engine/rng';
import { createSaveSystem, type SaveStorage } from '../../../../src/engine/save';
import { BLOBS_STORE, createIndexedDbStorage, createMemoryStorage } from '../../../../src/platform/storage';
import { collectionSlice, verboseCollectionSlice } from '../collectionSlice';
import { MAX_STORED_KINDRELS, maxCollection, maxKindrels } from '../maxKindrel';

/** 'compact': the real `storage` slice (encoded records); 'verbose': the version-1 stand-in. */
export type BenchFormat = 'compact' | 'verbose';

export interface BenchResult {
  format: BenchFormat;
  kindrels: number;
  chars: number;
  bytes: number;
  /** Save then load through the in-memory store: the engine's own cost. */
  memoryMs: number[];
  /** Save then load through IndexedDB. */
  indexedDbMs: number[];
  /** IndexedDB alone: one rotate (write with backup) and one read of the same text. */
  idbRotateMs: number[];
  idbGetMs: number[];
  /** Compact only: decoding every record to a Kindrel, and encoding them back. */
  decodeMs: number[];
  encodeMs: number[];
}

async function time(
  storage: SaveStorage,
  runs: number,
  count: number,
  format: BenchFormat,
): Promise<number[]> {
  const rng = createRng(1500).fork('fixture');
  const saves =
    format === 'compact'
      ? createSaveSystem({ storage, slices: [collectionSlice], gameVersion: 'bench' })
      : createSaveSystem({ storage, slices: [verboseCollectionSlice], gameVersion: 'bench' });
  const game = saves.newGame(1);
  if (format === 'compact') saves.handle(game, collectionSlice).set({ kindrels: maxCollection(rng, count) });
  else saves.handle(game, verboseCollectionSlice).set({ kindrels: maxKindrels(rng, count) });
  const out: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t0 = performance.now();
    await saves.save(0, game, `run-${i}`);
    const r = await saves.load(0);
    out.push(performance.now() - t0);
    if (r.status !== 'ok' || r.source !== 'primary') throw new Error('round trip failed');
  }
  return out;
}

export async function runBench(
  runs = 5,
  count = MAX_STORED_KINDRELS,
  format: BenchFormat = 'compact',
): Promise<BenchResult> {
  const memory = createMemoryStorage();
  const memoryMs = await time(memory, runs, count, format);
  const text = (await memory.get('slot:0')) ?? '';
  const idb = await createIndexedDbStorage('kindrels-bench');
  const indexedDbMs = await time(idb, runs, count, format);
  const idbRotateMs: number[] = [];
  const idbGetMs: number[] = [];
  for (let i = 0; i < runs; i++) {
    let t0 = performance.now();
    await idb.rotate('raw', 'raw.backup', text);
    idbRotateMs.push(performance.now() - t0);
    t0 = performance.now();
    await idb.get('raw');
    idbGetMs.push(performance.now() - t0);
  }
  await idb.delete('raw');
  await idb.delete('raw.backup');
  const decodeMs: number[] = [];
  const encodeMs: number[] = [];
  if (format === 'compact') {
    const records = maxCollection(createRng(1500).fork('fixture'), count);
    for (let i = 0; i < runs; i++) {
      let t0 = performance.now();
      const ks = records.map(readStoredKindrel);
      decodeMs.push(performance.now() - t0);
      t0 = performance.now();
      ks.map(writeStoredKindrel);
      encodeMs.push(performance.now() - t0);
    }
  }
  return {
    format,
    kindrels: count,
    chars: text.length,
    bytes: new TextEncoder().encode(text).length,
    memoryMs,
    indexedDbMs,
    idbRotateMs,
    idbGetMs,
    decodeMs,
    encodeMs,
  };
}

/** Behaviour checks of the IndexedDB backend; returns the failures (empty when all pass). */
export async function checkIndexedDb(): Promise<string[]> {
  const fails: string[] = [];
  const expect = (what: string, got: unknown, want: unknown) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) fails.push(`${what}: got ${JSON.stringify(got)}`);
  };
  const s = await createIndexedDbStorage('kindrels-check');
  for (const k of await s.keys()) await s.delete(k);
  expect('empty get', await s.get('slot:0'), null);
  await s.rotate('slot:0', 'slot:0.backup', 'one');
  expect('first rotate', [await s.get('slot:0'), await s.get('slot:0.backup')], ['one', null]);
  await s.rotate('slot:0', 'slot:0.backup', 'two');
  await s.rotate('slot:0', 'slot:0.backup', 'three');
  expect('third rotate', [await s.get('slot:0'), await s.get('slot:0.backup')], ['three', 'two']);
  await s.set('other', 'x');
  await s.set('other', 'y');
  expect('set', await s.get('other'), 'y');
  expect('keys', (await s.keys()).sort(), ['other', 'slot:0', 'slot:0.backup']);
  await s.delete('slot:0');
  expect('delete', [await s.get('slot:0'), await s.get('slot:0.backup')], [null, 'two']);
  // Superseded blobs are freed: only 'other' and the backup remain.
  const blobCount = await new Promise<number>((resolve, reject) => {
    const open = indexedDB.open('kindrels-check');
    open.onsuccess = () => {
      const req = open.result.transaction(BLOBS_STORE).objectStore(BLOBS_STORE).count();
      req.onsuccess = () => {
        open.result.close();
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
    };
    open.onerror = () => reject(open.error);
  });
  expect('blobs freed', blobCount, 2);

  const saves = createSaveSystem({ storage: s, slices: [collectionSlice], gameVersion: 'check' });
  const game = saves.newGame(5);
  saves.handle(game, collectionSlice).set({ kindrels: maxCollection(createRng(2).fork('fixture'), 3) });
  await saves.save(1, game, 'a');
  await saves.save(1, game, 'b');
  await s.set('slot:1', '{"truncated');
  const r = await saves.load(1);
  expect('backup fallback', r.status === 'ok' && [r.source, r.envelope.savedAt], ['backup', 'a']);
  return fails;
}
