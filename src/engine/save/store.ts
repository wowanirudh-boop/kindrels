/**
 * Slots on top of a `SaveStorage`: atomic save with a backup copy, load with fallback to
 * the backup, and export and import of save text. The game layer turns text into files.
 */
import type { SaveSlice, SliceHandle } from '../../contracts/save';
import {
  type DecodeError,
  decode,
  type EnvelopeHeader,
  encode,
  newGame,
  type SaveGame,
  type SaveNote,
  sliceHandle,
} from './envelope';
import type { AnySlice, SliceRegistry } from './registry';
import { createSliceRegistry } from './registry';
import { backupKey, type SaveStorage, slotKey } from './storage';

export type LoadSource = 'primary' | 'backup';

export type LoadResult =
  | { status: 'empty' }
  | {
      status: 'ok';
      /** 'backup' means the current copy was damaged; the game should tell the player. */
      source: LoadSource;
      game: SaveGame;
      envelope: EnvelopeHeader;
      notes: SaveNote[];
      /** Why the current copy was skipped, when `source` is 'backup'. */
      primaryError?: DecodeError;
    }
  | { status: 'failed'; primaryError?: DecodeError; backupError?: DecodeError };

export interface SaveSystemOptions {
  storage: SaveStorage;
  slices: readonly AnySlice[];
  gameVersion: string;
}

export interface SaveSystem {
  readonly registry: SliceRegistry;
  newGame(seed: number): SaveGame;
  handle<T>(game: SaveGame, slice: SaveSlice<T>): SliceHandle<T>;
  /** Writes the slot; the previous save becomes the backup. Throws if a slice fails validation. */
  save(slot: number, game: SaveGame, savedAt: string): Promise<void>;
  load(slot: number): Promise<LoadResult>;
  /** The slot's current save text, for a file download; null when the slot is empty. */
  exportSlot(slot: number): Promise<string | null>;
  /** The game as save text, without touching storage. */
  exportGame(game: SaveGame, savedAt: string): string;
  /**
   * Checks imported text and, when it loads, stores it verbatim in the slot (the previous
   * save becomes the backup). Damaged text is refused and nothing is written.
   */
  importText(slot: number, text: string): Promise<LoadResult>;
  /** Empties a slot and its backup. */
  clear(slot: number): Promise<void>;
}

export function createSaveSystem(opts: SaveSystemOptions): SaveSystem {
  const { storage, gameVersion } = opts;
  const registry = createSliceRegistry(opts.slices);

  const toText = (game: SaveGame, savedAt: string) => encode(registry, game, { gameVersion, savedAt });

  return {
    registry,
    newGame: (seed) => newGame(registry, seed),
    handle: (game, slice) => sliceHandle(game, slice),

    async save(slot, game, savedAt) {
      const text = toText(game, savedAt);
      await storage.rotate(slotKey(slot), backupKey(slot), text);
    },

    async load(slot) {
      const primaryText = await storage.get(slotKey(slot));
      let primaryError: DecodeError | undefined;
      if (primaryText !== null) {
        const r = decode(registry, primaryText);
        if (r.ok)
          return { status: 'ok', source: 'primary', game: r.game, envelope: r.envelope, notes: r.notes };
        primaryError = r.error;
      }
      const backupText = await storage.get(backupKey(slot));
      if (backupText === null) {
        if (primaryText === null) return { status: 'empty' };
        return primaryError ? { status: 'failed', primaryError } : { status: 'failed' };
      }
      const b = decode(registry, backupText);
      if (b.ok) {
        const ok: LoadResult = {
          status: 'ok',
          source: 'backup',
          game: b.game,
          envelope: b.envelope,
          notes: b.notes,
        };
        if (primaryError) ok.primaryError = primaryError;
        return ok;
      }
      return primaryError
        ? { status: 'failed', primaryError, backupError: b.error }
        : { status: 'failed', backupError: b.error };
    },

    exportSlot: (slot) => storage.get(slotKey(slot)),
    exportGame: toText,

    async importText(slot, text) {
      const r = decode(registry, text);
      if (!r.ok) return { status: 'failed', primaryError: r.error };
      await storage.rotate(slotKey(slot), backupKey(slot), text);
      return { status: 'ok', source: 'primary', game: r.game, envelope: r.envelope, notes: r.notes };
    },

    async clear(slot) {
      await storage.delete(slotKey(slot));
      await storage.delete(backupKey(slot));
    },
  };
}
