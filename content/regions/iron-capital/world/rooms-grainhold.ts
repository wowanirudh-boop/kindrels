/**
 * grainhold: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `grainhold-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const GRAINHOLD_ROOM_AREAS: readonly string[] = ['grainhold-farmhouse', 'grainhold-mill'];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const GRAINHOLD_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk('grainhold-farmhouse', 'farmhouse-grandad', 'Grandad Vojta', [
    ['Jana ploughs by hand since the draw took our puller.'],
    ['The new one bolted at the first furrow.', 'Can’t blame it. That field is all stones.'],
  ]),
  T.folk('grainhold-mill', 'mill-boy', 'Miller’s boy Tomas', [
    ['I count the sacks. Forty this week.', 'Twelve stay in Grainhold.'],
    ['The rest go on the depot cart.', 'Dad says the depots are always hungry.'],
  ]),
];
