import { describe, expect, it } from 'vitest';
import { MAX_STORED_KINDRELS, maxKindrel, maxKindrels } from '../../../../tests/fixtures/saves/maxKindrel';
import type { Kindrel } from '../../../contracts/kindrel';
import { createRng } from '../../rng';
import { createSaveSystem } from '../../save';
import { createMapSaveStorage } from '../../save/testing';
import { decodeKindrel, encodeKindrel, isStoredKindrel, loadKindrel, migrateKindrel } from './codec';
import { createKindrel } from './create';
import { F, lifecycleDb, testCapture, uid } from './lifecycle.fixture';
import { readStoredKindrel, STORAGE_CAP, storageSlice, writeStoredKindrel } from './storageSlice';

const db = lifecycleDb();
const roundTrip = (k: Kindrel) => decodeKindrel(JSON.parse(JSON.stringify(encodeKindrel(k))));

/** A version-0 record: the contract `Kindrel` as plain JSON, as the save track's stand-in wrote it. */
const V0 = {
  uid: 'k0000000000000a',
  formId: 'fx-sprig',
  nickname: 'Moss',
  level: 31,
  xpInLevel: 120,
  ep: 12.5,
  hp: 40,
  status: 'sleep',
  expertise: { fire: 12.25, water: 0 },
  talents: ['fx-bruiser-1'],
  library: [
    { moveId: 'fx-tackle', masteryPts: 9.5 },
    { moveId: 'fx-vine', masteryPts: 0, variantId: 'fx-vine-keen' },
  ],
  ready: ['fx-sting'],
  combos: [
    {
      comboId: 'fx-pair',
      name: 'Tackle "and" vine',
      components: ['fx-tackle', 'fx-vine'],
      tier: 3,
      trigger: { on: 'foeWindup' },
      masteryPts: 2,
    },
  ],
  loadout: { moves: ['fx-tackle', null, 'fx-gust', null, null, null], combos: ['fx-pair', 'fx-gone'] },
  capture: {
    method: 'gift',
    regionId: 'canopy',
    gameDay: 7,
    realTime: 1_800_000_000_123,
    level: 5,
    formId: 'fx-seed',
    originalTrainer: 'fx-player',
  },
  history: {
    battles: { trainer: { fought: 3, won: 2, lost: 1 }, facility: { fought: 0, won: 0, lost: 0 } },
    kosDealt: 4,
    kosTaken: 1,
    regionsVisited: ['canopy', 'first-wilds'],
    championships: [{ regionId: 'world', gameDay: 300 }],
    evolutions: [{ from: 'fx-seed', to: 'fx-sprig', level: 20, regionId: 'canopy', gameDay: 30 }],
    formsMet: 'Bg==',
    combosCreated: [
      { comboId: 'fx-pair', gameDay: 31 },
      { comboId: 'fx-deleted', gameDay: 32 },
    ],
    notable: [
      { kind: 'hall-win', gameDay: 9, regionId: 'canopy', text: 'First hall victory' },
      { kind: 'custom-kind', gameDay: 10, regionId: 'canopy', text: 'ünïcode ✓', pinned: true },
      { kind: 'big-ko', gameDay: 11, regionId: 'canopy', text: 'x', pinned: false },
    ],
  },
  heldItem: 'fx-berry',
};

describe('compact Kindrel records (§3.11)', () => {
  it('round-trips losslessly', () => {
    expect(roundTrip(V0 as unknown as Kindrel)).toStrictEqual(V0);
    const fresh = createKindrel(
      { uid: uid(3), formId: F.seed, level: 12, capture: testCapture(F.seed, 12) },
      db,
    );
    expect(roundTrip(fresh)).toStrictEqual(fresh);
    const rng = createRng(77).fork('fixture');
    for (let i = 0; i < 50; i++) {
      const k = maxKindrel(rng);
      expect(roundTrip(k)).toStrictEqual(k);
    }
  });

  it('is under half the size of the verbose form for maximum-size Kindrels', () => {
    const ks = maxKindrels(createRng(1).fork('fixture'), 20);
    const verbose = JSON.stringify(ks).length;
    const compact = JSON.stringify(ks.map(writeStoredKindrel)).length;
    expect(compact / verbose).toBeLessThan(0.56);
    const plain = JSON.stringify(ks.map(encodeKindrel)).length;
    expect(plain / verbose).toBeLessThan(0.5);
  });

  it('migrates version-0 records and reads current ones unchanged', () => {
    const migrated = migrateKindrel(structuredClone(V0));
    expect(isStoredKindrel(migrated)).toBe(true);
    expect(migrateKindrel(migrated)).toBe(migrated);
    expect(loadKindrel(structuredClone(V0))).toStrictEqual(V0);
    expect(loadKindrel(migrated)).toStrictEqual(V0);
    expect(() => migrateKindrel({ v: 9, u: 'x' })).toThrow(/version 9/);
    expect(() => migrateKindrel(null)).toThrow(/not a stored Kindrel/);
  });

  it('rejects damaged records on decode', () => {
    const r = encodeKindrel(V0 as unknown as Kindrel);
    expect(() => decodeKindrel({ ...r, s: 99 })).toThrow(/status/);
    expect(() => decodeKindrel({ ...r, C: [0, 42] })).toThrow(/region/);
    expect(() => readStoredKindrel('{"u":1}')).toThrow();
  });
});

describe('storage slice', () => {
  it('saves and loads stored Kindrels', async () => {
    const ks = maxKindrels(createRng(5).fork('fixture'), 30);
    const saves = createSaveSystem({
      storage: createMapSaveStorage(),
      slices: [storageSlice],
      gameVersion: 't',
    });
    const game = saves.newGame(1);
    saves.handle(game, storageSlice).set({ kindrels: ks.map(writeStoredKindrel) });
    await saves.save(0, game, 'now');
    const r = await saves.load(0);
    expect(r.status === 'ok' && r.source).toBe('primary');
    if (r.status !== 'ok') return;
    expect(saves.handle(r.game, storageSlice).get().kindrels.map(readStoredKindrel)).toStrictEqual(ks);
  });

  it('migrates the verbose version-1 slice', async () => {
    const legacy = {
      ...storageSlice,
      version: 1,
      migrations: [],
      validate: (_x: unknown): _x is never => true,
    };
    const map = createMapSaveStorage();
    const old = createSaveSystem({ storage: map, slices: [legacy], gameVersion: 'old' });
    const game = old.newGame(1);
    old.handle(game, legacy).set({ kindrels: [V0] } as never);
    await old.save(0, game, 'then');
    const saves = createSaveSystem({ storage: map, slices: [storageSlice], gameVersion: 'new' });
    const r = await saves.load(0);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.notes).toContainEqual({ kind: 'migrated', key: 'storage', from: 1, to: 2 });
    expect(saves.handle(r.game, storageSlice).get().kindrels.map(readStoredKindrel)).toStrictEqual([V0]);
  });

  it('validates cheaply; the working cap matches the fixture', () => {
    expect(storageSlice.validate({ kindrels: ['{}'] })).toBe(true);
    expect(storageSlice.validate({ kindrels: [{}] })).toBe(false);
    expect(storageSlice.validate({})).toBe(false);
    expect(STORAGE_CAP).toBe(MAX_STORED_KINDRELS);
  });
});
