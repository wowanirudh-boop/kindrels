/**
 * The `world` save slice (REVIEW.md C15): region states with the band stored at entry, the
 * active expedition, the player's position and respawn, the in-game day and quest stages.
 * Owned by world-regions, next to the `flags` slice.
 *
 * v1: regions, expedition, position, respawn, day, quests.
 * v2: adds the step count, the dig ledger and discoveries (before, the first two lived in
 *     reserved `flags` keys; `adoptLegacyWorldFlags` moves an old save's values over).
 * v3: adds the player's look preset id, chosen at new game (older saves wear `player-a`).
 */
import type { AreaId } from '../../contracts/ids';
import type { SaveSlice } from '../../contracts/save';
import type { WorldState } from '../../contracts/world';
import {
  initialWorldState,
  isWorldState,
  migrateWorldV1toV2,
  migrateWorldV2toV3,
} from '../../engine/world/travel';

/** Where a new game starts until the hub's content lands (the hub track sets the real spot). */
export const NEW_GAME_START = { areaId: 'hub-yard' as AreaId, x: 4, y: 4 } as const;

export const WORLD_SLICE: SaveSlice<WorldState> = {
  key: 'world',
  version: 3,
  init: () => initialWorldState(NEW_GAME_START),
  migrations: [migrateWorldV1toV2, migrateWorldV2toV3],
  validate: isWorldState,
};
