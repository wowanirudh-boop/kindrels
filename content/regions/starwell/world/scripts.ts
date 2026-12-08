/**
 * Starwell scripts. Two parts:
 *  - `STARWELL_TRIGGERS`: functional lines only, the hand-over of the travel items;
 *  - `STARWELL_STORY_HOOKS`: named, EMPTY hooks for the story track (T12b): town arrival, the
 *    faction locations, the clue site and the championship venue. They run no commands. The
 *    story track fills `script` (and may add `when` and `once`); it must not rename the ids.
 *
 * Content may import only contracts, so the shapes mirror the script engine's `TriggerDef`
 * (`interact` and `enterArea` triggers); the game passes them to the engine as they are.
 */
import type { EventCmd } from '../../../../src/contracts/story';
import { type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';

export const STARWELL_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'oasis-rest-trader',
    on: 'interact',
    areaId: 'oasis-rest',
    target: 'trader',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Trader',
        lines: ['Take a pair of treads from the crate. The deep sand will not slow you down.'],
      },
    ],
  },
  {
    id: 'canyonmouth-guide',
    on: 'interact',
    areaId: 'canyonmouth',
    target: 'canyon-guide',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Guide',
        lines: ['A grapple line from the crate will take you up the red wall in the slot canyon.'],
      },
    ],
  },
  {
    id: 'grassreach-lamplighter',
    on: 'interact',
    areaId: 'grassreach',
    target: 'lamplighter',
    region: 'starwell',
    script: [
      {
        cmd: 'say',
        speaker: 'Lamplighter',
        lines: ['Take a glow lantern from the crate. The tombs and the tubes are dark without one.'],
      },
    ],
  },
];

/** A story hook: an empty script on a named place. */
export type StoryHook =
  | {
      id: string;
      on: 'enterArea';
      areaId: string;
      region: 'starwell';
      /** What the hook is for, in the story track's words. */
      purpose: string;
      script: readonly EventCmd[];
    }
  | {
      id: string;
      on: 'interact';
      areaId: string;
      /** The object id the player faces. */
      target: string;
      region: 'starwell';
      purpose: string;
      script: readonly EventCmd[];
    };

const arrival = (areaId: string, purpose: string): StoryHook => ({
  id: `starwell-arrive-${areaId}`,
  on: 'enterArea',
  areaId,
  region: 'starwell',
  purpose,
  script: [],
});

const at = (id: string, areaId: string, target: string, purpose: string): StoryHook => ({
  id,
  on: 'interact',
  areaId,
  target,
  region: 'starwell',
  purpose,
  script: [],
});

export const STARWELL_STORY_HOOKS: readonly StoryHook[] = [
  // Town arrival.
  arrival('oasis-rest', 'town arrival: the region gate; the first town'),
  arrival('canyonmouth', 'town arrival'),
  arrival('grassreach', 'town arrival'),
  arrival('fogwharf', 'town arrival'),
  arrival('starwell', 'town arrival: the observatory city'),
  // Faction locations (story bible: "Stone Rush", no villain).
  at(
    'starwell-hook-caravan-camp',
    'salt-lake-shore',
    'caravan-lead',
    'faction place: the caravan camp that has to move',
  ),
  at(
    'starwell-hook-prospector-camp',
    'ember-fields',
    'prospector-boss',
    'faction place: the prospectors at the meteor crater',
  ),
  at('starwell-hook-observatory', 'starwell', 'astronomer', 'faction place: the observatory astronomers'),
  at(
    'starwell-hook-tomb-guardian',
    'sun-tombs',
    'guardian-dais',
    'story boss place: the tomb guardian wakes here',
  ),
  // Clue site.
  at('starwell-hook-clue-site', 'starfall-vault', 'star-chart-case', 'clue site: the star chart'),
  // Championship venue.
  arrival('observatory-arena', 'championship venue: the arena is entered'),
  at(
    'starwell-hook-arena-marshal',
    'observatory-arena',
    'arena-marshal',
    'championship venue: the marshal who opens the bracket',
  ),
];

const T = townsfolkFor('starwell');
/** Story flags the towns react to (`SW` in `../story/spine.ts`). */
const STORY_DONE = 'starwell-story-done';
const CLUE_FOUND = 'starwell-clue';

/**
 * Town services and townsfolk (track TOWNS): a healer and a shop in every town, and people with
 * lines that follow "Stone Rush" (bible §4.4). Lines that change switch on the region's own flags.
 */
export const STARWELL_TOWNSFOLK: readonly TownTrigger[] = [
  // Oasis Rest.
  T.healer(
    'oasis-rest',
    'oasis-healer',
    'Healer',
    ['Sit in the shade a moment. Water for you, rest for them.'],
    ['There. Rested, watered and ready for the dunes.'],
  ),
  T.shop('oasis-rest', 'oasis-shop-clerk', 'Shopkeeper', {
    flag: STORY_DONE,
    before: [['Orbs, salves and charms. Prices are up: the diggers buy everything twice.']],
    after: [
      ['Orbs, salves and charms. Prices are down again, now the charter is signed.'],
      ['The diggers still buy everything twice. Habit.'],
    ],
  }),
  T.folk('oasis-rest', 'oasis-keeper', 'Oasis keeper', {
    flag: STORY_DONE,
    before: [
      [
        'My well dropped another finger’s width overnight.',
        'I measure it every morning, before the pool wakes.',
      ],
    ],
    after: [
      ['The well is rising. A finger’s width a week, slow and honest.'],
      ['The young ones by the pool sleep through the night again. So do I.'],
    ],
  }),
  T.folk('oasis-rest', 'oasis-nomad', 'Duneward rider', {
    flag: STORY_DONE,
    before: [
      ['My cousins put Duneward on wagons and rolled it to the salt lake.'],
      ['I rode ahead for water. Turns out the water rode off too.'],
    ],
    after: [
      [
        'Duneward stops where it stands now. The wells will fill again.',
        'First time in a year I’ve unpacked a cup.',
      ],
    ],
  }),
  T.folk('oasis-rest', 'petition-courier', 'Courier', {
    flag: STORY_DONE,
    before: [
      ['Petitions from the observatory, to every town in the desert. I run them all.'],
      ['The claim company signs every one. Nobody thinks they read them.'],
    ],
    after: [
      [
        'No more petitions. They wrote a charter instead, and I ran that too.',
        'Best run of my life. In ink.',
      ],
    ],
  }),
  // Canyonmouth.
  T.healer(
    'canyonmouth',
    'canyon-healer',
    'Healer',
    ['Climbing scrapes or battle scrapes? Same salve. Sit still.'],
    ['Patched and rested. Watch the red wall on your way up.'],
  ),
  T.shop('canyonmouth', 'canyon-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Grapple lines are the guide’s.', 'I sell what you need after the climb.'],
  ]),
  T.folk('canyonmouth', 'boulder-digger', 'Yard digger', {
    flag: STORY_DONE,
    before: [
      ['Every rock the red wall sheds, we roll here and stack.'],
      ['The crater blasts shake one loose a day. Good for the yard. Bad for my back.'],
    ],
    after: [
      [
        'The blasting has stopped. The wall has kept its rocks all week.',
        'I’ll miss the work. My back won’t.',
      ],
    ],
  }),
  T.folk('canyonmouth', 'climber-kid', 'Young climber', [
    ['I’m going up the slot canyon one day. With a line, the guide says.', 'With two lines, my mother says.'],
  ]),
  // Grassreach.
  T.healer(
    'grassreach',
    'grassreach-healer',
    'Healer',
    ['Drovers, herders, hall challengers: everyone rests the same here. Lie down.'],
    ['On your feet. The steppe wind will do the rest.'],
  ),
  T.shop('grassreach', 'grassreach-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms. Open from sunrise until the sun-clock’s evening shadow.'],
  ]),
  T.folk('grassreach', 'pillar-scholar', 'Scholar', {
    flag: STORY_DONE,
    before: [
      ['The pillars cast one shadow for each hour. Lately the shadows arrive late.'],
      ['Three minutes, by my count. The lamplighter counts the same.'],
    ],
    after: [
      ['The ground is still, now the blasting has stopped. We are resetting the pillars.'],
      ['A hair’s breadth a day. Precision takes patience.'],
    ],
  }),
  T.folk('grassreach', 'goat-herder', 'Herder', [
    ['My goats graze between the pillars. They know when it’s noon better than I do.'],
    ['When the shadow touches the third stone, they lie down. Every day.'],
  ]),
  // Fogwharf.
  T.healer(
    'fogwharf',
    'fogwharf-healer',
    'Healer',
    ['Out of the fog and in by the stove. Your Kindrels first.'],
    ['Warm through. Mind the planks: the fog makes them slick.'],
  ),
  T.shop('fogwharf', 'fogwharf-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms, dried and wrapped. The fog gets into everything else.'],
  ]),
  T.folk('fogwharf', 'harbourmaster', 'Harbourmaster', {
    flag: STORY_DONE,
    before: [
      ['Ships come in with fish and go out with salt. Nothing else crosses my desk.'],
      ['Whatever leaves the crater flies over us. The fog doesn’t mind. I do.'],
    ],
    after: [
      [
        'The airship went back empty this week. First time.',
        'Still no cargo of mine. I’ll take an empty sky.',
      ],
    ],
  }),
  T.folk('fogwharf', 'fogwharf-angler', 'Angler', [
    ['Fog fishing is simple. You can’t see the fish, and the fish can’t see you.'],
    ['Fair to both sides. The hall here battles the same way.'],
  ]),
  T.folk('fogwharf', 'wharf-kid', 'Wharf kid', [
    [
      'I ring the fog bell when the fog comes in. Then I ring it when it goes.',
      'Some days I ring it all day.',
    ],
  ]),
  // Starwell.
  T.healer(
    'starwell',
    'starwell-healer',
    'Healer',
    ['Cold hands, warm rooms. Let me see your Kindrels.'],
    ['All rested. The range is colder after dark: keep moving.'],
  ),
  T.shop('starwell', 'starwell-shop-clerk', 'Shopkeeper', [
    ['Orbs, salves and charms, carried up the range by hand. Hence the prices.'],
  ]),
  T.folk('starwell', 'dome-apprentice', 'Observatory apprentice', {
    flag: STORY_DONE,
    before: [
      ['The Director is in the dome. She is always in the dome.'],
      ['She counts every blast on the seismograph. She has never once lost count.'],
    ],
    after: [
      ['The seismograph has been quiet for days. The Director checks it anyway.'],
      ['I think she misses arguing with Moreno. Don’t tell her I said so.'],
    ],
  }),
  T.folk('starwell', 'night-sky-scholar', 'Stargazer', {
    flag: CLUE_FOUND,
    before: [
      ['The clearest sky in the desert. The Director calls it the best seat in the world.'],
      ['I bring a blanket and a flask. The stars bring the rest.'],
    ],
    after: [
      ['The old charts show a star that fell, and pieces that stayed up there.'],
      ['I’ve looked every night since. Nothing yet. Patience, the Director says.'],
    ],
  }),
  T.folk('starwell', 'chart-courier', 'Courier', [
    ['I run charts from the dome to the arena and back. Uphill both ways.'],
    ['The arena wants the weather. The Director wants the arena to stop asking.'],
  ]),
];
