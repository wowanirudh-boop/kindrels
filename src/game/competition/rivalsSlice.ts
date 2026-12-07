/**
 * The `rivals` save slice (REVIEW.md C15; owner trainers-competition): the five persistent
 * rivals' rosters, expertise, career scores and records. Version 1, no migrations yet; a save
 * written before this slice existed loads with `init()`, no rivals, and the game seeds them
 * from the story's rival definitions (`initRivals`) when the first region is entered.
 */
import type { SaveSlice } from '../../contracts/save';
import { isRivalsState, type RivalsState } from '../../engine/rivals/rivalState';

export const RIVALS_SLICE: SaveSlice<RivalsState> = {
  key: 'rivals',
  version: 1,
  init: () => ({ rivals: [] }),
  migrations: [],
  validate: isRivalsState,
};
