/**
 * The `world` save slice (REVIEW.md C15): region states with the band stored at entry, the
 * active expedition, the player's position and respawn, the in-game day and quest stages.
 * Owned by world-regions, next to the `flags` slice. Version 1, no migrations yet.
 */
import type { AreaId } from '../../contracts/ids';
import type { SaveSlice } from '../../contracts/save';
import type { WorldState } from '../../contracts/world';
import { initialWorldState, isWorldState } from '../../engine/world/travel';

/** Where a new game starts until the hub's content lands (the hub track sets the real spot). */
export const NEW_GAME_START = { areaId: 'hub-yard' as AreaId, x: 4, y: 4 } as const;

export const WORLD_SLICE: SaveSlice<WorldState> = {
  key: 'world',
  version: 1,
  init: () => initialWorldState(NEW_GAME_START),
  migrations: [],
  validate: isWorldState,
};
