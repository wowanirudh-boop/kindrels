/**
 * A stand-in `storage` slice holding a Kindrel collection, for the size and speed tests.
 * The real slice and its validator belong to creatures-progression; this one checks the
 * shape cheaply, as a real validator would at minimum.
 */
import type { Kindrel } from '../../../src/contracts/kindrel';
import type { SaveSlice } from '../../../src/contracts/save';

export interface CollectionState {
  kindrels: Kindrel[];
}

function looksLikeKindrel(k: unknown): boolean {
  if (typeof k !== 'object' || k === null) return false;
  const r = k as Record<string, unknown>;
  return (
    typeof r.uid === 'string' &&
    typeof r.formId === 'string' &&
    Number.isInteger(r.level) &&
    Array.isArray(r.library) &&
    Array.isArray(r.talents) &&
    typeof r.capture === 'object' &&
    typeof r.history === 'object'
  );
}

export const collectionSlice: SaveSlice<CollectionState> = {
  key: 'storage',
  version: 1,
  init: () => ({ kindrels: [] }),
  migrations: [],
  validate: (x): x is CollectionState =>
    typeof x === 'object' &&
    x !== null &&
    Array.isArray((x as CollectionState).kindrels) &&
    (x as CollectionState).kindrels.every(looksLikeKindrel),
};
