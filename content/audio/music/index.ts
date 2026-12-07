/**
 * Every music piece by id (track A1). The game picks a piece through src/game/audio/themes.ts;
 * the provenance of each is in planning/audio/register.md.
 */
import type { SongDef } from '../../../src/contracts/audio';
import { BATTLE_WILD } from './battle-wild';
import { ROUTE_TIDEWATER } from './route-tidewater';
import { TOWN_TIDEWATER } from './town-tidewater';

export const MUSIC: Readonly<Record<string, SongDef>> = Object.freeze(
  Object.fromEntries([TOWN_TIDEWATER, ROUTE_TIDEWATER, BATTLE_WILD].map((s) => [s.id, s])),
);
