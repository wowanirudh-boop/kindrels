/**
 * People met on the Iron Capital's roads (track TOWNLIFE-iron-capital): each route carries a
 * piece of the region's story, not only a hiker's tip. The quest people on the roads (Matyas,
 * Vit, Piet, Kolja, Officer Pech, Inspector Rauch) are in `quests.ts`; the draw-night crier and
 * the fleet tender are story scenes (`story/spine.ts`). These two stand on their own.
 */
import { react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';

const T = townsfolkFor('iron-capital');
const STORY_DONE = 'iron-capital-story-done';
const DEPOTS_HELD = 'iron-capital-depots-held';

export const IRON_CAPITAL_ROAD_FOLK: readonly TownTrigger[] = [
  // Depot Row: the warming hut's medic at the foot of the climb (a roadside healer, owner
  // decision v0.73: she heals but is never a wake-up point). Covers Slagfield, Depot Row and
  // Frostline Pass, the long cold stretch between mending houses.
  T.healFolk(
    'depot-row',
    'depot-hut-medic',
    'Hut medic Irena',
    ['Cold out there. Come by the stove.', 'Let me warm your team through.'],
    ['There. Warm and rested.', 'The nearest mending house is back in Foundry Ward.'],
  ),
  // Frostline Pass: a conscript who walked away from the depots with the Kindrel he was given.
  T.folk(
    'frostline-pass',
    'frost-deserter',
    'Private Lenz',
    react(
      {
        lines: [
          ['Don’t shout. I’m not here.', 'They issued me this Kindrel at the depot. Took mine.'],
          ['This one shook all the way up the pass.', 'I won’t march it anywhere. So we’re hiding.'],
        ],
      },
      {
        flag: DEPOTS_HELD,
        emote: '!',
        lines: [['The trains stopped? Then I can go down.', 'I’ll find whoever has my old partner.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['I’m heading home. Both of us.', 'This one’s stopped shaking. Funny what a week does.']],
      },
    ),
  ),
  // Quarry Track: a stone convoy for the Citadel walls, sunk in the deep sand.
  T.folk(
    'quarry-track',
    'quarry-carter',
    'Carter Bohus',
    react(
      {
        lines: [
          ['Citadel stone, bound for the Marshal’s new wall.', 'And sunk to the axles in that sand.'],
          ['The Ministry pays by the load, not by the day.', 'So nobody’s paid while we dig.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The wall order’s cancelled. The stone goes to the Old Quarter now.', 'A school, they say.'],
        ],
      },
    ),
  ),
];
