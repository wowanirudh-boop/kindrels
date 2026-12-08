/**
 * The hub's scripts (world-regions draft §3.6, §3.8; track STORY1): the travel desk, and the
 * people who make the campus feel like home: Professor Ashdown (who repeats the goal and tells
 * optional lore on request), a shop, and students with one useful tip each. Lines follow
 * planning/guides/dialogue.md: one idea a box, plain words, at most two short lines.
 *
 * The desk books an expedition with `travel.expedition`, which fixes the region's band and
 * opens its gate, or a revisit of a completed region with `travel.revisit`; the campaign
 * replaces this desk with its own (src/game/campaign/desk.ts) and keeps the rest.
 *
 * Content may import only contracts, so the trigger shape here mirrors the script engine's
 * `TriggerDef` (an `interact` trigger); the game passes these to the engine as they are, and
 * the flag names the game owns are written here and checked against the game's by a test.
 */
import type { RegionId } from '../../../src/contracts/ids';
import type { EventCmd, FlagExpr } from '../../../src/contracts/story';

export interface InteractTrigger {
  id: string;
  on: 'interact';
  areaId: string;
  /** The object id the player faces. */
  target: string;
  region: RegionId | 'hub';
  when?: FlagExpr;
  once?: boolean;
  script: readonly EventCmd[];
}

/** Set once the desk has booked the Tidewater expedition. */
export const TIDEWATER_BOOKED_FLAG = 'hub-tidewater-booked';

const DESK = 'Travel desk';

/** The game's first-partner flag (src/game/slice/game.ts `STARTER_FLAG`; a test keeps them equal). */
export const HUB_STARTER_FLAG = 'slice-starter-chosen';
/** Chapter 0's end flag (content/story/hub/chapter0.ts `CHAPTER_0_DONE`). */
const CHAPTER_0_DONE_FLAG = 'hub-chapter-0-done';
/** The story runtime's completed-region count (the engine's `STORY_COUNT_VAR`). */
const COUNT = 'story-count';

/** The campus gate to each region, as the goal line and the desk name it. */
export const HUB_GATE_NAMES: Readonly<Record<RegionId, string>> = {
  tidewater: 'east gate',
  terrace: 'west gate',
  starwell: 'south-west gate',
  fjord: 'north-west gate',
  canopy: 'south gate',
  'sky-shelf': 'north gate',
  'iron-capital': 'south-east gate',
  'first-wilds': 'south-west lawn gate',
};

/** An `if` command (built with shorthand properties, as the script engine's tests do). */
function ifCmd(when: FlagExpr, then: readonly EventCmd[], otherwise: readonly EventCmd[]): EventCmd {
  return { cmd: 'if', when, then, else: otherwise };
}

const say = (line: string): EventCmd => ({ cmd: 'say', speaker: DESK, lines: [line] });

export const DESK_OPTIONS = ['Tidewater Delta expedition', 'Revisit Tidewater Delta', 'Not now'] as const;

/** A box from a named speaker (one or two short lines). */
const by = (speaker: string, ...lines: string[]): EventCmd => ({ cmd: 'say', speaker, lines });
const choice = (speaker: string, line: string, options: string[], branches: EventCmd[][]): EventCmd => ({
  cmd: 'choose',
  speaker,
  lines: [line],
  options,
  branches,
});
const talk = (target: string, script: EventCmd[]): InteractTrigger => ({
  id: `hub-${target}`,
  on: 'interact',
  areaId: 'campus',
  target,
  region: 'hub',
  script,
});

const ASHDOWN = 'Professor Ashdown';

/** Optional lore: the player asks, or leaves. Each answer is one or two boxes. */
const ashdownLore: EventCmd = choice(
  ASHDOWN,
  'Anything you want to know?',
  ['What are Kindrels?', 'Tell me about the regions.', 'How do halls work?', 'That’s all, thanks.'],
  [
    [
      by(ASHDOWN, 'Kindrels are wild creatures who can choose to partner with people.'),
      by(ASHDOWN, 'They grow, learn new moves, and some even evolve into a new shape.'),
    ],
    [
      by(ASHDOWN, 'Five regions are open to students: delta, highlands, desert, fjords and forest.'),
      by(ASHDOWN, 'The last three open once you’ve finished all five. The map shows them all.'),
    ],
    [
      by(ASHDOWN, 'Each region has a few halls. Beat a hall’s master to win a crest.'),
      by(ASHDOWN, 'Only Kindrels caught in that region may battle in its halls. So catch locals!'),
    ],
    [],
  ],
);

/** Professor Ashdown on the campus green: the goal for where the player stands, then lore. */
const ashdown = talk('campus-ashdown', [
  ifCmd(
    `!${HUB_STARTER_FLAG}`,
    [
      by(ASHDOWN, 'Welcome back! Your first partner is still waiting for you.'),
      by(ASHDOWN, 'A keeper meets new students at every region’s gate, too.'),
    ],
    [
      ifCmd(
        `${COUNT} >= 1`,
        [by(ASHDOWN, 'Back again! Every region you finish teaches us something new.')],
        [
          ifCmd(
            CHAPTER_0_DONE_FLAG,
            [by(ASHDOWN, 'Book a trip at the travel desk, up the path. Then go and win some crests!')],
            [by(ASHDOWN, 'You two look good together! Theo is by the garden for some practice.')],
          ),
        ],
      ),
    ],
  ),
  ashdownLore,
]);

const SHOPKEEPER = 'Shopkeeper Nell';

/** The campus shop: orbs and healing, then the shop itself. */
const shop = talk('campus-shop-clerk', [
  by(SHOPKEEPER, 'Welcome to the campus store! Orbs to catch Kindrels, salves to heal them.'),
  { cmd: 'shop', shop: 'campus' },
]);

/** Students with one useful tip each. */
const students: InteractTrigger[] = [
  talk('campus-student-ines', [
    ifCmd(
      HUB_STARTER_FLAG,
      [
        by('Ines', 'Wild Kindrels hide in tall grass. Weaken one first, then throw an orb.'),
        by('Ines', 'A tired one is much easier to catch!'),
      ],
      [
        by('Ines', 'New here? Me too, last term. Professor Ashdown is on the green.'),
        by('Ines', 'She’ll help you find your first partner.'),
      ],
    ),
  ]),
  talk('campus-groundskeeper-oswin', [
    by('Groundskeeper Oswin', 'If your Kindrels get hurt, see the healer by the south path.'),
    by('Groundskeeper Oswin', 'Lose a battle and you’ll wake up by the last healer you visited.'),
  ]),
  talk('campus-student-dario', [
    by('Dario', 'Every gate here leads to a different region. Each sign says which one.'),
    by('Dario', 'A gate only opens once the travel desk books your trip.'),
  ]),
  talk('campus-student-mae', [
    by('Mae', 'Halls only let in Kindrels caught in their own region.'),
    by('Mae', 'So catch a few locals before you knock on a hall’s door.'),
  ]),
  talk('campus-archivist-ruth', [
    by('Archivist Ruth', 'The university keeps a record of every Kindrel anyone has met.'),
    by('Archivist Ruth', 'Your catalog fills in as you meet them. Try to see them all!'),
  ]),
];

/** The game's command for the practice catch (src/game/slice/tutorial.ts; a test keeps them equal). */
export const HUB_PRACTICE_COMMAND = 'slice.practiceCatch';
/** The game's command that plays the rest of chapter 0 (src/game/slice/story.ts). */
export const HUB_CHAPTER_0_REST_COMMAND = 'slice.chapter0Rest';

const THEO = 'Theo';

/**
 * Theo and the practice catch (the intro's guided first step): with a partner and chapter 0 not
 * yet over, he offers one easy wild battle to catch; the rest of chapter 0 follows either way.
 */
const theo = talk('campus-theo', [
  ifCmd(
    `${HUB_STARTER_FLAG} && !${CHAPTER_0_DONE_FLAG}`,
    [
      by(THEO, 'Hi! I’m Theo, the professor’s assistant. A wild Kindrel is napping in the garden.'),
      choice(
        THEO,
        'Want to try catching it? It’s good practice.',
        ['Let’s do it!', 'Maybe later.'],
        [
          [{ cmd: HUB_PRACTICE_COMMAND }],
          [by(THEO, 'No problem. You’ll find plenty of wild ones in tall grass out there.')],
        ],
      ),
      { cmd: HUB_CHAPTER_0_REST_COMMAND },
    ],
    [
      ifCmd(
        HUB_STARTER_FLAG,
        [by(THEO, 'Good luck out there! Write down what you see. Kasimir will ask.')],
        [by(THEO, 'Hi! The professor is looking for you. She’s on the green.')],
      ),
    ],
  ),
]);

/**
 * The news board: the world's troubles, said plainly, for those who want them. Not part of the
 * intro (owner feedback: the political plot comes later and plainly).
 */
const newsBoard = talk('campus-news-board', [
  by('News board', 'A lighthouse on the coast has gone dark. Nobody knows why.'),
  by('News board', 'Crowds are protesting the world rankings. They say the rankings are unfair.'),
  by('News board', 'The Ministry asks people to lend it their Kindrels. It doesn’t say what for.'),
]);

/** Everyone on campus but the desk. */
export const CAMPUS_PEOPLE_TRIGGERS: readonly InteractTrigger[] = [
  ashdown,
  theo,
  shop,
  newsBoard,
  ...students,
];

export const HUB_TRIGGERS: readonly InteractTrigger[] = [
  {
    id: 'hub-travel-desk',
    on: 'interact',
    areaId: 'campus',
    target: 'travel-clerk',
    region: 'hub',
    script: [
      {
        cmd: 'choose',
        speaker: DESK,
        lines: ['Where would you like to go?'],
        options: [...DESK_OPTIONS],
        branches: [
          [
            ifCmd(
              TIDEWATER_BOOKED_FLAG,
              [say('Your expedition is booked. The east gate is open.')],
              [
                { cmd: 'travel.expedition', region: 'tidewater' },
                { cmd: 'setFlag', flag: TIDEWATER_BOOKED_FLAG },
                say('Booked: an expedition to the Tidewater Delta. The east gate is open.'),
              ],
            ),
          ],
          [
            ifCmd(
              'tidewater-championship-complete',
              [
                { cmd: 'travel.revisit', region: 'tidewater' },
                say('Booked: a revisit. The east gate is open.'),
              ],
              [say('A region opens for revisits once its expedition is complete.')],
            ),
          ],
          [],
        ],
      },
    ],
  },
  ...CAMPUS_PEOPLE_TRIGGERS,
];
