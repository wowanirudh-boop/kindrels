/**
 * Save slices (REVIEW.md C15; architecture-tooling draft §3.5). Each area owns a slice with
 * its own version and migrations; the save system (src/engine/save, track T2) stores them
 * in one envelope. Unknown slices are kept untouched, so a downgrade loses nothing.
 */
import type { KindrelUid } from './ids';

/** The slices and their owners. `flags` was moved out of `story` (C15). */
export const SLICE_OWNERS = Object.freeze({
  party: 'creatures-progression',
  storage: 'creatures-progression',
  presets: 'creatures-progression',
  catalog: 'creatures-progression',
  inventory: 'creatures-progression',
  world: 'world-regions',
  flags: 'world-regions',
  championship: 'trainers-competition',
  rivals: 'trainers-competition',
  trainer: 'trainers-competition',
  story: 'story',
  settings: 'ui-ux',
  /** The money balance and the prizes already paid (owner answer M6; track T28). */
  wallet: 'economy',
  /** Rare expeditions and battle facilities (design document §23 v0.45; track T27). */
  endgame: 'endgame',
} as const);
export type SliceKey = keyof typeof SLICE_OWNERS;
export const SLICE_KEYS = Object.freeze(Object.keys(SLICE_OWNERS) as SliceKey[]);

/** One migration step: data at version n in, data at version n + 1 out. Never edited after release. */
export type Migration = (old: unknown) => unknown;

export interface SaveSlice<T> {
  key: SliceKey;
  /** The current version; equals `migrations.length + 1`. */
  version: number;
  init(): T;
  /** Index i upgrades version i + 1 to i + 2. */
  migrations: readonly Migration[];
  validate(x: unknown): x is T;
}

/** A live handle on one slice's data (world-regions' former `SaveSlice<T>`). */
export interface SliceHandle<T> {
  get(): T;
  set(value: T): void;
}

export interface SaveEnvelope {
  format: 'kindrels-save';
  /** Envelope schema version. */
  schema: number;
  gameVersion: string;
  /** ISO timestamp, written by the game layer. */
  savedAt: string;
  seed: number;
  slices: Record<string, { v: number; data: unknown }>;
  /** Detects truncation (FNV-1a of the serialised slices). */
  checksum: string;
}

/** The `catalog` slice: forms seen and caught, by form index bitsets (base64). */
export interface CatalogState {
  seen: string;
  caught: string;
}

/** A saved party preset (§3 v0.49). */
export interface PartyPreset {
  name: string;
  uids: KindrelUid[];
}

/**
 * The storage port of the save system (track T2): what it needs from a key-value store. The
 * platform provides browser and in-memory backends that match it structurally; the game
 * layer passes one in.
 */
export interface SaveStorage {
  /** The stored text, or null when the key is absent. */
  get(key: string): Promise<string | null>;
  /**
   * One atomic step: the current value of `key`, if any, moves to `backupKey`, then `key`
   * becomes `value`. A crash part-way leaves either the old pair or the new pair.
   */
  rotate(key: string, backupKey: string, value: string): Promise<void>;
  /** Removes a key; absent keys are ignored. */
  delete(key: string): Promise<void>;
}

export function isSliceKey(s: string): s is SliceKey {
  return Object.hasOwn(SLICE_OWNERS, s);
}

/** True when a slice's version matches its migration list. */
export function sliceVersionConsistent(s: Pick<SaveSlice<unknown>, 'version' | 'migrations'>): boolean {
  return Number.isInteger(s.version) && s.version === s.migrations.length + 1;
}
