/**
 * timberfall: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `timberfall-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 *
 * - `timberfall-sawmill`: the mill on the west bank, with the saw benches, the log stacks, the
 *   wheel shaft, a mill hand, and the loft ladder where the sawyer's partner hides in draw week.
 * - `timberfall-lodge`: Forester Hanka's lodge by the sawmill road, with her apprentice, the map
 *   of the nets on Sawmill Trail and the ledger of ringed wild Kindrels.
 */
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');

/** The extra interiors' area ids. */
export const TIMBERFALL_ROOM_AREAS: readonly string[] = ['timberfall-sawmill', 'timberfall-lodge'];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const TIMBERFALL_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk('timberfall-sawmill', 'mill-hand', 'Mill hand Jiri', [
    ['Mind the benches. The race turns every saw in here.'],
    ['Most of our planks go to the Ministry yard.', 'The town gets the knotty ones.'],
    ['Don’t go up the ladder without knocking.', 'Someone sleeps up there this week.'],
  ]),
  T.folk('timberfall-lodge', 'lodge-apprentice', 'Apprentice Tomek', [
    ['Hanka’s out on the trail. I keep the ledger while she’s gone.'],
    ['We ring the wild Kindrels so we know who’s who.', 'Nine rings went missing with the nets this month.'],
  ]),
];
