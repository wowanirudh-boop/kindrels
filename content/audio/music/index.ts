/**
 * Every music piece by id (track A1). The game picks a piece through src/game/audio/themes.ts;
 * the provenance of each is in planning/audio/register.md.
 */
import type { SongDef } from '../../../src/contracts/audio';
import { BATTLE_CHAMPIONSHIP } from './battle-championship';
import { BATTLE_HALL } from './battle-hall';
import { BATTLE_RIVAL } from './battle-rival';
import { BATTLE_TRAINER } from './battle-trainer';
import { BATTLE_WILD } from './battle-wild';
import { CAMPUS } from './campus';
import { HEAL } from './heal';
import { ROUTE_CANOPY } from './route-canopy';
import { ROUTE_FIRST_WILDS } from './route-first-wilds';
import { ROUTE_FJORD } from './route-fjord';
import { ROUTE_IRON_CAPITAL } from './route-iron-capital';
import { ROUTE_SKY_SHELF } from './route-sky-shelf';
import { ROUTE_STARWELL } from './route-starwell';
import { ROUTE_TERRACE } from './route-terrace';
import { ROUTE_TIDEWATER } from './route-tidewater';
import { STINGER_BATTLE } from './stinger-battle';
import { TITLE } from './title';
import { TOWN_CANOPY } from './town-canopy';
import { TOWN_FIRST_WILDS } from './town-first-wilds';
import { TOWN_FJORD } from './town-fjord';
import { TOWN_IRON_CAPITAL } from './town-iron-capital';
import { TOWN_SKY_SHELF } from './town-sky-shelf';
import { TOWN_STARWELL } from './town-starwell';
import { TOWN_TERRACE } from './town-terrace';
import { TOWN_TIDEWATER } from './town-tidewater';
import { VICTORY_MAJOR } from './victory-major';
import { VICTORY_TRAINER } from './victory-trainer';
import { VICTORY_WILD } from './victory-wild';

export const MUSIC: Readonly<Record<string, SongDef>> = Object.freeze(
  Object.fromEntries(
    [
      BATTLE_CHAMPIONSHIP,
      BATTLE_HALL,
      BATTLE_RIVAL,
      BATTLE_TRAINER,
      BATTLE_WILD,
      CAMPUS,
      HEAL,
      ROUTE_CANOPY,
      ROUTE_FIRST_WILDS,
      ROUTE_FJORD,
      ROUTE_IRON_CAPITAL,
      ROUTE_SKY_SHELF,
      ROUTE_STARWELL,
      ROUTE_TERRACE,
      ROUTE_TIDEWATER,
      STINGER_BATTLE,
      TITLE,
      TOWN_CANOPY,
      TOWN_FIRST_WILDS,
      TOWN_FJORD,
      TOWN_IRON_CAPITAL,
      TOWN_SKY_SHELF,
      TOWN_STARWELL,
      TOWN_TERRACE,
      TOWN_TIDEWATER,
      VICTORY_MAJOR,
      VICTORY_TRAINER,
      VICTORY_WILD,
    ].map((s) => [s.id, s]),
  ),
);
