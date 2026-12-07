/**
 * The `flags` save slice (REVIEW.md C15): script flags and variables, moved out of the story
 * slice. Owned by world-regions; gates read it (`GateSource.opensWhen`), and the script
 * runtime writes it. Version 1, no migrations yet.
 */
import { CONTENT_ID_PATTERN } from '../../contracts/ids';
import type { SaveSlice } from '../../contracts/save';
import type { FlagState } from '../../contracts/world';

export function isFlagState(x: unknown): x is FlagState {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  return Object.entries(x).every(
    ([k, v]) =>
      CONTENT_ID_PATTERN.test(k) && (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))),
  );
}

export const FLAGS_SLICE: SaveSlice<FlagState> = {
  key: 'flags',
  version: 1,
  init: () => ({}),
  migrations: [],
  validate: isFlagState,
};
