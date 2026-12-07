/**
 * The `championship` save slice (REVIEW.md C15; owner trainers-competition): every regional
 * (and later the global) championship's machine state, by region. Saved between any two
 * battles, it restores a championship mid-stage exactly (TC5). Version 1, no migrations yet;
 * a save written before this slice existed loads with `init()`, no championships.
 */
import type { SaveSlice } from '../../contracts/save';
import { type ChampionshipState, isChampionshipState } from '../../engine/competition/championship';

export interface ChampionshipsState {
  /** By region id, or `world` for the global championship. */
  byRegion: Record<string, ChampionshipState>;
}

export function isChampionshipsState(x: unknown): x is ChampionshipsState {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return false;
  const by = (x as ChampionshipsState).byRegion;
  if (typeof by !== 'object' || by === null || Array.isArray(by)) return false;
  return Object.entries(by).every(([k, s]) => isChampionshipState(s) && s.regionId === k);
}

export const CHAMPIONSHIP_SLICE: SaveSlice<ChampionshipsState> = {
  key: 'championship',
  version: 1,
  init: () => ({ byRegion: {} }),
  migrations: [],
  validate: isChampionshipsState,
};
