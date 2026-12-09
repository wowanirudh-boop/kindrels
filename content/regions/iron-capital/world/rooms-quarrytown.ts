/**
 * quarrytown: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `quarrytown-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 *
 * - `quarrytown-foremans-shed`: Foreman Radek's shed, with the survey maps, the shift board
 *   (one name struck out after the draw, then pencilled back in) and his clerk.
 * - `quarrytown-canteen`: the miners' canteen, with the cook and the Ministry's stone order.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const QUARRYTOWN_ROOM_AREAS: readonly string[] = ['quarrytown-foremans-shed', 'quarrytown-canteen'];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const QUARRYTOWN_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk('quarrytown-foremans-shed', 'shed-clerk', 'Clerk Ilse', [
    ['I keep the shift board. Radek tells me who works and who doesn’t.'],
    ['After the draw he struck out a name.', 'Next morning he wrote it back in pencil.'],
    ['Pencil rubs out. That’s the point, I think.'],
  ]),
  T.folk('quarrytown-canteen', 'canteen-cook', 'Cook Wanda', [
    ['Sit, sit. Bean stew, same as yesterday.'],
    ['The Ministry wants forty wagons of stone a week now.', 'The Citadel walls are hungry.'],
    ['They pay for the stone on time.', 'They never pay for the extra shifts.'],
  ]),
  T.folk('quarrytown-canteen', 'canteen-miner', 'Miner Bohdan', [
    ['Night crew. I eat breakfast at sundown.'],
    ['Every stone I cut ends up in the Citadel wall.', 'Funny to think my hands are in there.'],
  ]),
];
