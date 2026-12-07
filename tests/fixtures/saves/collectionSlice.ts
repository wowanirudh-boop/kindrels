/**
 * The `storage` slices the save size and speed tests use: the real compact slice
 * (creatures-progression, src/engine/progression/kindrel), and the verbose stand-in it
 * replaced (version 1, whole `Kindrel` objects), kept so the benchmark can compare them.
 */
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { SaveSlice } from '../../../src/contracts/save';
import { isKindrelV0, type StorageState, storageSlice } from '../../../src/engine/progression/kindrel';

/** The compact collection: what the game stores. */
export type CollectionState = StorageState;
export const collectionSlice = storageSlice;

export interface VerboseCollectionState {
  kindrels: Kindrel[];
}

/** The save track's original stand-in: version 1 of the `storage` slice. */
export const verboseCollectionSlice: SaveSlice<VerboseCollectionState> = {
  key: 'storage',
  version: 1,
  init: () => ({ kindrels: [] }),
  migrations: [],
  validate: (x): x is VerboseCollectionState =>
    typeof x === 'object' &&
    x !== null &&
    Array.isArray((x as VerboseCollectionState).kindrels) &&
    (x as VerboseCollectionState).kindrels.every(isKindrelV0),
};
