import { describe, expect, it } from 'vitest';
import type { SaveSlice } from '../../contracts/save';
import { createRng } from '../rng';
import {
  backupKey,
  createSaveSystem,
  createSliceRegistry,
  decode,
  encode,
  isKindrelUid,
  migrateSlice,
  mintKindrelUid,
  SaveValidationError,
  slotKey,
} from './index';
import { createMapSaveStorage } from './testing';

/** A test slice at v3: v1 `{ vol }` → v2 `{ volume }` → v3 `{ volume, muted }`. */
interface SettingsV3 {
  volume: number;
  muted: boolean;
}
const settingsSlice: SaveSlice<SettingsV3> = {
  key: 'settings',
  version: 3,
  init: () => ({ volume: 80, muted: false }),
  migrations: [
    (old) => ({ volume: (old as { vol: number }).vol * 10 }),
    (old) => ({ ...(old as { volume: number }), muted: false }),
  ],
  validate: (x): x is SettingsV3 =>
    typeof x === 'object' &&
    x !== null &&
    Number.isInteger((x as SettingsV3).volume) &&
    typeof (x as SettingsV3).muted === 'boolean',
};

interface FlagsV1 {
  set: string[];
}
const flagsSlice: SaveSlice<FlagsV1> = {
  key: 'flags',
  version: 1,
  init: () => ({ set: [] }),
  migrations: [],
  validate: (x): x is FlagsV1 => Array.isArray((x as FlagsV1)?.set),
};

const GAME_VERSION = '0.1.0';
const T0 = '2026-12-07T10:00:00.000Z';
const T1 = '2026-12-07T11:00:00.000Z';

function system() {
  const storage = createMapSaveStorage();
  const saves = createSaveSystem({ storage, slices: [settingsSlice, flagsSlice], gameVersion: GAME_VERSION });
  return { storage, saves };
}

/** A raw envelope text with a correct checksum, for stored data at old versions. */
function rawEnvelope(slices: Record<string, { v: number; data: unknown }>, seed = 5): string {
  const reg = createSliceRegistry();
  const game = { seed, data: new Map(), preserved: new Map(Object.entries(slices)) };
  return encode(reg, game, { gameVersion: '0.0.1', savedAt: T0 });
}

describe('save round trip', () => {
  it('saves and loads every slice through a slot', async () => {
    const { saves } = system();
    const game = saves.newGame(1234);
    saves.handle(game, settingsSlice).set({ volume: 33, muted: true });
    saves.handle(game, flagsSlice).set({ set: ['met-guide'] });
    await saves.save(0, game, T0);

    const r = await saves.load(0);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.source).toBe('primary');
    expect(r.game.seed).toBe(1234);
    expect(r.envelope).toEqual({
      format: 'kindrels-save',
      schema: 1,
      gameVersion: GAME_VERSION,
      savedAt: T0,
      seed: 1234,
    });
    expect(saves.handle(r.game, settingsSlice).get()).toEqual({ volume: 33, muted: true });
    expect(saves.handle(r.game, flagsSlice).get()).toEqual({ set: ['met-guide'] });
    expect(r.notes).toEqual([]);
  });

  it('reports an empty slot', async () => {
    const { saves } = system();
    expect(await saves.load(2)).toEqual({ status: 'empty' });
  });

  it('keeps the previous save as the backup', async () => {
    const { saves, storage } = system();
    const game = saves.newGame(1);
    await saves.save(0, game, T0);
    const first = storage.map.get(slotKey(0));
    saves.handle(game, flagsSlice).set({ set: ['x'] });
    await saves.save(0, game, T1);
    expect(storage.map.get(backupKey(0))).toBe(first);
  });

  it('writes nothing when a slice fails its validator', async () => {
    const { saves, storage } = system();
    const game = saves.newGame(1);
    await saves.save(0, game, T0);
    const before = new Map(storage.map);
    game.data.set('settings', { volume: 'loud' });
    await expect(saves.save(0, game, T1)).rejects.toBeInstanceOf(SaveValidationError);
    expect(storage.map).toEqual(before);
  });
});

describe('save recovery', () => {
  async function twoSaves() {
    const ctx = system();
    const game = ctx.saves.newGame(9);
    ctx.saves.handle(game, flagsSlice).set({ set: ['old'] });
    await ctx.saves.save(1, game, T0);
    ctx.saves.handle(game, flagsSlice).set({ set: ['new'] });
    await ctx.saves.save(1, game, T1);
    return ctx;
  }

  it('falls back to the backup when the checksum is wrong', async () => {
    const { saves, storage } = await twoSaves();
    const text = storage.map.get(slotKey(1)) as string;
    storage.map.set(slotKey(1), text.replace('"new"', '"wen"'));
    const r = await saves.load(1);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.source).toBe('backup');
    expect(r.primaryError?.kind).toBe('checksum');
    expect(saves.handle(r.game, flagsSlice).get()).toEqual({ set: ['old'] });
  });

  it('falls back to the backup when the save is truncated', async () => {
    const { saves, storage } = await twoSaves();
    const text = storage.map.get(slotKey(1)) as string;
    storage.map.set(slotKey(1), text.slice(0, text.length / 2));
    const r = await saves.load(1);
    expect(r.status === 'ok' && r.source).toBe('backup');
    expect(r.status === 'ok' && r.primaryError?.kind).toBe('parse');
  });

  it('fails cleanly when both copies are damaged', async () => {
    const { saves, storage } = await twoSaves();
    storage.map.set(slotKey(1), '{');
    storage.map.set(backupKey(1), 'null');
    const r = await saves.load(1);
    expect(r).toEqual({
      status: 'failed',
      primaryError: expect.objectContaining({ kind: 'parse' }),
      backupError: expect.objectContaining({ kind: 'format' }),
    });
  });

  it('uses the backup when only the backup exists', async () => {
    const { saves, storage } = await twoSaves();
    storage.map.delete(slotKey(1));
    const r = await saves.load(1);
    expect(r.status === 'ok' && r.source).toBe('backup');
  });

  it('refuses a newer envelope schema', () => {
    const reg = createSliceRegistry([flagsSlice]);
    const text = rawEnvelope({}).replace('"schema":1', '"schema":2');
    const r = decode(reg, text);
    expect(r.ok === false && r.error.kind).toBe('schema');
  });
});

describe('save migrations', () => {
  it('runs a v1 → v3 chain of a test slice', async () => {
    const { saves, storage } = system();
    storage.map.set(
      slotKey(0),
      rawEnvelope({ settings: { v: 1, data: { vol: 7 } }, flags: { v: 1, data: { set: [] } } }),
    );
    const r = await saves.load(0);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(saves.handle(r.game, settingsSlice).get()).toEqual({ volume: 70, muted: false });
    expect(r.notes).toContainEqual({ kind: 'migrated', key: 'settings', from: 1, to: 3 });
  });

  it('runs a v2 → v3 tail of the chain', () => {
    expect(migrateSlice(settingsSlice, 2, { volume: 5 })).toEqual({ volume: 5, muted: false });
    expect(migrateSlice(settingsSlice, 3, { volume: 5, muted: true })).toEqual({ volume: 5, muted: true });
  });

  it('starts a slice missing from the save at init', async () => {
    const { saves, storage } = system();
    storage.map.set(slotKey(0), rawEnvelope({ flags: { v: 1, data: { set: ['a'] } } }));
    const r = await saves.load(0);
    expect(r.status === 'ok' && saves.handle(r.game, settingsSlice).get()).toEqual({
      volume: 80,
      muted: false,
    });
    expect(r.status === 'ok' && r.notes).toContainEqual({ kind: 'added', key: 'settings' });
  });

  it('rejects a slice that fails validation after migrating, then uses the backup', async () => {
    const { saves, storage } = system();
    await saves.save(0, saves.newGame(1), T0);
    await storage.rotate(slotKey(0), backupKey(0), rawEnvelope({ settings: { v: 1, data: { vol: 'x' } } }));
    const r = await saves.load(0);
    expect(r.status === 'ok' && r.source).toBe('backup');
    expect(r.status === 'ok' && r.primaryError).toEqual(
      expect.objectContaining({ kind: 'invalid', key: 'settings' }),
    );
  });

  it('reports a migration that throws', () => {
    const reg = createSliceRegistry([
      {
        ...settingsSlice,
        migrations: [
          () => {
            throw new Error('boom');
          },
          (old: unknown) => old,
        ],
      },
    ]);
    const r = decode(reg, rawEnvelope({ settings: { v: 1, data: {} } }));
    expect(r.ok === false && r.error).toEqual(
      expect.objectContaining({ kind: 'migration', key: 'settings' }),
    );
  });

  it('refuses inconsistent or duplicate slice definitions', () => {
    expect(() => createSliceRegistry([{ ...settingsSlice, version: 2 }])).toThrow(/version/);
    expect(() => createSliceRegistry([flagsSlice, flagsSlice])).toThrow(/twice/);
    expect(() => createSliceRegistry([{ ...flagsSlice, key: 'nope' as 'flags' }])).toThrow(/not a known/);
  });
});

describe('save preservation', () => {
  it('keeps an unknown slice through a load and a save', async () => {
    const { saves, storage } = system();
    const mystery = { v: 4, data: { deep: [1, { two: 'three' }] } };
    storage.map.set(slotKey(0), rawEnvelope({ mystery, flags: { v: 1, data: { set: [] } } }));
    const r = await saves.load(0);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.notes).toContainEqual({ kind: 'unknown-kept', key: 'mystery', v: 4 });
    saves.handle(r.game, flagsSlice).set({ set: ['changed'] });
    await saves.save(0, r.game, T1);

    const parsed = JSON.parse(storage.map.get(slotKey(0)) as string);
    expect(parsed.slices.mystery).toEqual(mystery);
    expect(parsed.slices.flags).toEqual({ v: 1, data: { set: ['changed'] } });
  });

  it('keeps a known slice stored at a newer version untouched', async () => {
    const { saves, storage } = system();
    const future = { v: 9, data: { volume: 1, muted: true, theme: 'dusk' } };
    storage.map.set(slotKey(0), rawEnvelope({ settings: future }));
    const r = await saves.load(0);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.notes).toContainEqual({ kind: 'newer-kept', key: 'settings', v: 9, current: 3 });
    expect(saves.handle(r.game, settingsSlice).get()).toEqual({ volume: 80, muted: false });
    await saves.save(0, r.game, T1);
    expect(JSON.parse(storage.map.get(slotKey(0)) as string).slices.settings).toEqual(future);
  });
});

describe('save export and import', () => {
  it('round trips a slot through exported text', async () => {
    const { saves } = system();
    const game = saves.newGame(77);
    saves.handle(game, flagsSlice).set({ set: ['exported'] });
    await saves.save(0, game, T0);
    const text = await saves.exportSlot(0);
    expect(text).not.toBeNull();

    const other = system();
    const imported = await other.saves.importText(2, text as string);
    expect(imported.status).toBe('ok');
    expect(await other.saves.exportSlot(2)).toBe(text);
    const r = await other.saves.load(2);
    expect(r.status === 'ok' && other.saves.handle(r.game, flagsSlice).get()).toEqual({ set: ['exported'] });
    expect(r.status === 'ok' && r.game.seed).toBe(77);
  });

  it('accepts a re-formatted export and refuses edited slices (the checksum covers the slices only)', async () => {
    const { saves } = system();
    const text = saves.exportGame(saves.newGame(3), T0);
    const pretty = JSON.stringify(JSON.parse(text), null, 2);
    expect((await saves.importText(0, pretty)).status).toBe('ok');

    const edited = JSON.stringify({ ...JSON.parse(text), seed: 4 });
    expect(await saves.importText(1, edited)).toEqual({
      status: 'ok',
      source: 'primary',
      game: expect.anything(),
      envelope: expect.anything(),
      notes: [],
    });
    const tampered = text.replace('"volume":80', '"volume":99');
    const r = await saves.importText(1, tampered);
    expect(r.status === 'failed' && r.primaryError?.kind).toBe('checksum');
  });

  it('refuses a file that is not a save and writes nothing', async () => {
    const { saves, storage } = system();
    const r = await saves.importText(0, '{"hello":1}');
    expect(r.status === 'failed' && r.primaryError?.kind).toBe('format');
    expect(storage.map.size).toBe(0);
  });

  it('clears a slot and its backup', async () => {
    const { saves, storage } = system();
    await saves.save(0, saves.newGame(1), T0);
    await saves.save(0, saves.newGame(1), T1);
    await saves.clear(0);
    expect(storage.map.size).toBe(0);
  });
});

describe('kindrel uids', () => {
  it('mints well-formed, deterministic, unique uids', () => {
    const a = createRng(1).fork('uid');
    const b = createRng(1).fork('uid');
    const taken = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const uid = mintKindrelUid(a, taken);
      expect(isKindrelUid(uid)).toBe(true);
      expect(taken.has(uid)).toBe(false);
      taken.add(uid);
      expect(mintKindrelUid(b)).toBe(uid);
    }
  });
});
