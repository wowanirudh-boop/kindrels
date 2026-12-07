/**
 * The `endgame` save slice (track T27): rare expedition progress (sites captured, retries, the
 * expedition under way) and every battle facility's record (runs, best streak, rewards granted,
 * a run in progress or suspended at a set's end). Version 1, no migrations yet; a save written
 * before this slice existed loads with `init()`: no expeditions, no facility runs.
 */
import type { SaveSlice } from '../../contracts/save';
import { type EndgameState, initEndgame, isEndgameState } from '../../engine/endgame';

export const ENDGAME_SLICE: SaveSlice<EndgameState> = {
  key: 'endgame',
  version: 1,
  init: initEndgame,
  migrations: [],
  validate: isEndgameState,
};
