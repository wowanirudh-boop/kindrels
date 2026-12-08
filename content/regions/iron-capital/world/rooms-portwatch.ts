/**
 * portwatch: its enterable buildings beyond the mending house and the store (homes, workshops,
 * landmarks; track TOWNLIFE-iron-capital). Each room is a `portwatch-<room>.area.ts` file built
 * with `room(...)` (`interiors.ts`); its area id is listed here so the region and the e2e tour
 * pick it up, and the people inside get their lines here.
 */
import { react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');
const STORY_DONE = 'iron-capital-story-done';

/** The extra interiors' area ids. */
export const PORTWATCH_ROOM_AREAS: readonly string[] = ['portwatch-lighthouse', 'portwatch-harbour-office'];

/** The people in those rooms (`T.folk`, `T.gift` …). */
export const PORTWATCH_ROOM_FOLK: readonly TownTrigger[] = [
  T.folk(
    'portwatch-lighthouse',
    'lighthouse-keeper',
    'Keeper Arne',
    react(
      {
        lines: [
          ['I write down every ship that passes the light.', 'Name, flag, hour. That is the job.'],
          ['The grey hulls give no names. So I write “grey hull”.', 'Three times now.'],
          ['They load at night with their lamps hooded.', 'My lamp sees them anyway.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['Last entry for the grey hulls: “Sailed on the tide. Did not return.”'],
          ['I underlined it twice. Then I polished the lamp.'],
        ],
      },
    ),
  ),
  T.folk(
    'portwatch-harbour-office',
    'harbour-clerk',
    'Clerk Wenna',
    react(
      {
        lines: [
          ['Every ship files its course with this office.', 'Fishing boats, barges, all of them.'],
          [
            'The Iron Fleet filed too. Ministry stamp, sealed.',
            'I am not to open it. I keep it all the same.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The fleet’s course sheet is still in my drawer.', 'Rules say I keep it ten years. I will.'],
        ],
      },
    ),
  ),
];
