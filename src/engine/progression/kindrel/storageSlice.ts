/**
 * The `storage` save slice (contracts/save.ts; owner creatures-progression): the stored
 * Kindrel collection. Each Kindrel is kept as the JSON text of its compact record
 * (codec.ts), so saving and loading 1,500 of them moves plain strings, and a record is
 * decoded only when the game opens it (`readStoredKindrel`). The save checksum still
 * covers every byte; a record that fails to decode is reported by the reader, not the loader.
 */
import type { Kindrel } from '../../../contracts/kindrel';
import type { SaveSlice } from '../../../contracts/save';
import { decodeKindrel, encodeKindrel, migrateKindrel } from './codec';

/** Working cap on stored Kindrels per save (DECISIONS.md, T2 save-speed row). */
export const STORAGE_CAP = 1500;

export interface StorageState {
  /** One compact record per Kindrel, as JSON text. */
  kindrels: string[];
}

/** A Kindrel as the storage slice keeps it. */
export function writeStoredKindrel(k: Kindrel): string {
  return JSON.stringify(encodeKindrel(k));
}

/** A stored Kindrel back as a `Kindrel`; reads every known record version. Throws on a damaged record. */
export function readStoredKindrel(text: string): Kindrel {
  return decodeKindrel(migrateKindrel(JSON.parse(text)));
}

export const storageSlice: SaveSlice<StorageState> = {
  key: 'storage',
  /** v1: verbose Kindrel objects (the save track's stand-in); v2: compact record text. */
  version: 2,
  init: () => ({ kindrels: [] }),
  migrations: [
    (old) => {
      const kindrels = (old as { kindrels?: unknown } | null)?.kindrels;
      if (!Array.isArray(kindrels)) throw new Error('storage v1 has no Kindrel list');
      return { kindrels: kindrels.map((k) => JSON.stringify(migrateKindrel(k))) };
    },
  ],
  validate: (x): x is StorageState => {
    if (typeof x !== 'object' || x === null) return false;
    const list = (x as StorageState).kindrels;
    if (!Array.isArray(list)) return false;
    for (const k of list) if (typeof k !== 'string' || k.charCodeAt(0) !== 123) return false;
    return true;
  },
};
