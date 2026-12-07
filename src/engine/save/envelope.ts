/**
 * The save envelope (contracts/save.ts `SaveEnvelope`): encoding, checksum, decoding and
 * per-slice migration. Pure: no storage, no clock (`savedAt` is passed in).
 */
import type { SaveEnvelope, SaveSlice, SliceHandle, SliceKey } from '../../contracts/save';
import { fnv1a32, hex32 } from '../rng/hash';
import type { AnySlice, SliceRegistry } from './registry';

export const SAVE_FORMAT = 'kindrels-save';
/** The envelope schema this build writes and the newest it reads. */
export const SAVE_SCHEMA = 1;
/** The suggested extension for exported save files. */
export const SAVE_FILE_EXTENSION = '.kindrels.json';

/** A slice as stored: its data at version `v`. */
export interface RawSlice {
  v: number;
  data: unknown;
}

/** A loaded or new game's save data, as the game holds it between saves. */
export interface SaveGame {
  seed: number;
  /** Live data of every registered slice, at its current version. */
  readonly data: Map<SliceKey, unknown>;
  /**
   * Slices kept exactly as loaded and written back unchanged: unknown keys, and known keys
   * stored at a newer version than this build reads.
   */
  readonly preserved: Map<string, RawSlice>;
}

export type SaveNote =
  | { kind: 'migrated'; key: string; from: number; to: number }
  | { kind: 'added'; key: string }
  | { kind: 'unknown-kept'; key: string; v: number }
  | { kind: 'newer-kept'; key: string; v: number; current: number };

export type DecodeErrorKind = 'parse' | 'format' | 'schema' | 'checksum' | 'migration' | 'invalid';

export interface DecodeError {
  kind: DecodeErrorKind;
  message: string;
  key?: string;
}

export type DecodeResult =
  | { ok: true; game: SaveGame; envelope: EnvelopeHeader; notes: SaveNote[] }
  | { ok: false; error: DecodeError };

/** The envelope fields other than the slices. */
export type EnvelopeHeader = Omit<SaveEnvelope, 'slices' | 'checksum'>;

export class SaveValidationError extends Error {
  constructor(readonly key: string) {
    super(`save slice "${key}" failed its validator; nothing was written`);
    this.name = 'SaveValidationError';
  }
}

/** A new game: every registered slice at its `init()`. */
export function newGame(registry: SliceRegistry, seed: number): SaveGame {
  if (!Number.isSafeInteger(seed)) throw new RangeError('save seed must be an integer');
  const data = new Map<SliceKey, unknown>();
  for (const s of registry.all()) data.set(s.key, s.init());
  return { seed: seed >>> 0, data, preserved: new Map() };
}

/** A live handle on one slice of a game. */
export function sliceHandle<T>(game: SaveGame, slice: SaveSlice<T>): SliceHandle<T> {
  return {
    get() {
      if (!game.data.has(slice.key)) game.data.set(slice.key, slice.init());
      return game.data.get(slice.key) as T;
    },
    set(value) {
      game.data.set(slice.key, value);
    },
  };
}

/** The checksum written into the envelope: FNV-1a of the serialised slices. */
export function checksumOf(serialisedSlices: string): string {
  return hex32(fnv1a32(serialisedSlices));
}

function headerPrefix(h: EnvelopeHeader): string {
  const head = JSON.stringify({
    format: h.format,
    schema: h.schema,
    gameVersion: h.gameVersion,
    savedAt: h.savedAt,
    seed: h.seed,
  });
  return `${head.slice(0, -1)},"slices":`;
}

function checksumSuffix(checksum: string): string {
  return `,"checksum":${JSON.stringify(checksum)}}`;
}

/**
 * Serialises a game. Every registered slice is validated first; a failing slice throws
 * `SaveValidationError` and nothing is produced, so the last good save is kept.
 */
export function encode(
  registry: SliceRegistry,
  game: SaveGame,
  meta: { gameVersion: string; savedAt: string },
): string {
  const slices: Record<string, RawSlice> = {};
  for (const s of registry.all()) {
    const newer = game.preserved.get(s.key);
    if (newer) {
      slices[s.key] = newer;
      continue;
    }
    const data = game.data.has(s.key) ? game.data.get(s.key) : s.init();
    if (!s.validate(data)) throw new SaveValidationError(s.key);
    slices[s.key] = { v: s.version, data };
  }
  for (const [key, raw] of game.preserved) if (!(key in slices)) slices[key] = raw;

  const header: EnvelopeHeader = {
    format: SAVE_FORMAT,
    schema: SAVE_SCHEMA,
    gameVersion: meta.gameVersion,
    savedAt: meta.savedAt,
    seed: game.seed >>> 0,
  };
  const body = JSON.stringify(slices);
  return headerPrefix(header) + body + checksumSuffix(checksumOf(body));
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function isRawSlice(x: unknown): x is RawSlice {
  return isRecord(x) && Number.isSafeInteger(x.v) && (x.v as number) >= 1 && 'data' in x;
}

function fail(kind: DecodeErrorKind, message: string, key?: string): DecodeResult {
  return { ok: false, error: key === undefined ? { kind, message } : { kind, message, key } };
}

/** Runs a slice's migrations from version `from` to its current version. */
export function migrateSlice(slice: AnySlice, from: number, data: unknown): unknown {
  let out = data;
  for (let v = from; v < slice.version; v++) {
    const step = slice.migrations[v - 1];
    if (!step) throw new Error(`no migration from v${v}`);
    out = step(out);
  }
  return out;
}

/**
 * Parses, checks and migrates a save. Unknown slices, and known slices stored at a newer
 * version, are preserved untouched; missing slices start at `init()`.
 */
export function decode(registry: SliceRegistry, text: string): DecodeResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return fail('parse', `not valid JSON: ${(e as Error).message}`);
  }
  if (!isRecord(parsed) || parsed.format !== SAVE_FORMAT) return fail('format', 'not a save file');
  const { schema, gameVersion, savedAt, seed, slices, checksum } = parsed;
  if (!Number.isSafeInteger(schema) || (schema as number) < 1) return fail('format', 'bad schema field');
  if ((schema as number) > SAVE_SCHEMA)
    return fail('schema', `save schema ${schema} is newer than this build reads (${SAVE_SCHEMA})`);
  if (typeof gameVersion !== 'string' || typeof savedAt !== 'string') return fail('format', 'bad header');
  if (!Number.isSafeInteger(seed) || (seed as number) < 0 || (seed as number) > 0xffff_ffff)
    return fail('format', 'bad seed');
  if (!isRecord(slices) || typeof checksum !== 'string') return fail('format', 'missing slices or checksum');

  const header: EnvelopeHeader = {
    format: SAVE_FORMAT,
    schema: schema as number,
    gameVersion,
    savedAt,
    seed: seed as number,
  };
  // Fast path: a file this module wrote holds the slices verbatim between a known prefix and
  // suffix, so the checksum needs no second serialisation. Anything else is re-serialised.
  const prefix = headerPrefix(header);
  const suffix = checksumSuffix(checksum);
  const body =
    text.startsWith(prefix) && text.endsWith(suffix)
      ? text.slice(prefix.length, text.length - suffix.length)
      : JSON.stringify(slices);
  if (checksumOf(body) !== checksum) return fail('checksum', 'checksum mismatch: the save is damaged');

  const data = new Map<SliceKey, unknown>();
  const preserved = new Map<string, RawSlice>();
  const notes: SaveNote[] = [];
  for (const [key, raw] of Object.entries(slices)) {
    if (!isRawSlice(raw)) return fail('format', `slice "${key}" is malformed`, key);
    const slice = registry.get(key);
    if (!slice) {
      preserved.set(key, raw);
      notes.push({ kind: 'unknown-kept', key, v: raw.v });
      continue;
    }
    if (raw.v > slice.version) {
      preserved.set(key, raw);
      data.set(slice.key, slice.init());
      notes.push({ kind: 'newer-kept', key, v: raw.v, current: slice.version });
      continue;
    }
    let value: unknown;
    try {
      value = migrateSlice(slice, raw.v, raw.data);
    } catch (e) {
      return fail('migration', `slice "${key}" v${raw.v}: ${(e as Error).message}`, key);
    }
    if (!slice.validate(value)) return fail('invalid', `slice "${key}" failed its validator`, key);
    if (raw.v < slice.version) notes.push({ kind: 'migrated', key, from: raw.v, to: slice.version });
    data.set(slice.key, value);
  }
  for (const s of registry.all()) {
    if (!data.has(s.key)) {
      data.set(s.key, s.init());
      notes.push({ kind: 'added', key: s.key });
    }
  }
  return { ok: true, game: { seed: header.seed, data, preserved }, envelope: header, notes };
}
