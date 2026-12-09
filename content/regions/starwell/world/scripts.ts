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
import { storeId } from '../../../_lib/services';
import { sideQuest } from '../../../_lib/sideQuest';
import { hallWon, react, type TownTrigger, townsfolkFor } from '../../../_lib/townsfolk';
import type { InteractTrigger } from '../../../hub/world/scripts';
import { TOWN_QUEST_FOLK, TOWN_QUESTS } from './quests';
import { STORE_REGULAR } from './store-regular';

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
        lines: ['Take a pair of treads from the crate.', 'Deep sand on the dunes won’t slow you down.'],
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
        lines: [
          'Take a grapple line from the crate.',
          'It gets you up the red wall in the slot canyon, east.',
        ],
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
        lines: [
          'Take a glow lantern from the crate.',
          'The sun tombs and the crater tubes are dark without one.',
        ],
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
  arrival('wayspring', 'town arrival: the gate village (the region intro is `STARWELL_INTRO`)'),
  arrival('oasis-rest', 'town arrival: the first town on the road; the oasis keeper'),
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
const CARAVAN_MET = 'starwell-caravan-met';
const CLAIM_MET = 'starwell-claim-met';
const OBSERVATORY_MET = 'starwell-observatory-met';
const GUARDIAN_WOKE = 'starwell-guardian-woke';
const GUARDIAN_CALMED = 'starwell-guardian-calmed';
const CHAMPIONSHIP = 'starwell-championship-complete';
/** The crests (track NPC-REGION): the first is Canyonmouth's, in hall story order. */
const CREST_CANYON = hallWon('starwell-canyonmouth');
const CREST_PILLARS = hallWon('starwell-grassreach');
const CREST_NIGHT = hallWon('starwell-nightwatch');
const CREST_WHARF = hallWon('starwell-fogwharf');
const CREST_EMBER = hallWon('starwell-ember');
const CREST_DOME = hallWon('starwell-starwell');

// ---- The region intro (track ENTRY-starwell) ----------------------------------------------

/** Set once the gate warden has met the player; the intro never plays again. */
export const STARWELL_INTRO_FLAG = 'starwell-intro-seen';

/** The gate warden's object id in Wayspring. */
export const GATE_WARDEN = 'gate-warden';

/** An `enterArea` trigger, the shape the script engine's `TriggerDef` takes. */
export interface EnterAreaTrigger {
  id: string;
  on: 'enterArea';
  areaId: string;
  region: 'starwell';
  when: string;
  once: true;
  script: readonly EventCmd[];
}

const warden = (...lines: string[]): EventCmd => ({ cmd: 'say', speaker: 'Gate warden', lines });

/**
 * The first visit to the Starwell Desert: a fade with the region's name and one line of flavour,
 * then the gate warden walks over from the gate post and says, in six short boxes, what the
 * desert is like, the trouble now, where to rest, where the first hall is and what to bring, and
 * the first goal. Runs once (`once` and `STARWELL_INTRO_FLAG`).
 */
export const STARWELL_INTRO: readonly EnterAreaTrigger[] = [
  {
    id: 'starwell-intro',
    on: 'enterArea',
    areaId: 'wayspring',
    region: 'starwell',
    when: `!${STARWELL_INTRO_FLAG}`,
    once: true,
    script: [
      { cmd: 'fade', to: 'out', ms: 300 },
      // The title card: the region's name as the box's heading, one line of flavour under it.
      {
        cmd: 'say',
        speaker: 'The Starwell Desert',
        lines: ['Dunes by day. The clearest stars in the world by night.'],
      },
      { cmd: 'fade', to: 'in', ms: 500 },
      { cmd: 'moveActor', actor: GATE_WARDEN, path: ['left', 'down'] },
      { cmd: 'face', actor: GATE_WARDEN, dir: 'down' },
      { cmd: 'face', actor: 'player', dir: 'up' },
      warden('Welcome to the Starwell Desert! I keep the gate.', 'Hot days, cold nights, and good people.'),
      warden(
        'There is trouble, though. The wells are drying up.',
        'Folk blame the blasting at the crater mine.',
      ),
      warden(
        'Tired Kindrels? The mending house is the red roof,',
        'right here, north of the road. Every town has one.',
      ),
      warden(
        'The first hall is in Canyonmouth, east past the Glass Dunes.',
        'It trains Rock types. Grass and Water moves hit them hard.',
      ),
      warden('Grass types live in the dune scrub,', 'just east of Oasis Rest. Catch one on the way.'),
      warden('Start in Oasis Rest, just east of here.', 'The oasis keeper is expecting you.'),
      { cmd: 'moveActor', actor: GATE_WARDEN, path: ['up', 'right'] },
      { cmd: 'face', actor: GATE_WARDEN, dir: 'down' },
      { cmd: 'say', lines: ['Goal: head east to Oasis Rest and meet the oasis keeper.'] },
      { cmd: 'setFlag', flag: STARWELL_INTRO_FLAG },
    ],
  },
];

/**
 * Town services and townsfolk (tracks TOWNS, ENTRY-starwell and WD-starwell): in every town a
 * mending house (red roof: the healer at a counter, the respawn point) and a store (blue roof:
 * the clerk at a counter), each with two folk inside who give tips; at least six people in each town, and a traveller or two on every route. Lines are short and
 * useful (where to rest, where to catch, where the halls are) and follow "Stone Rush" (bible
 * §4.4). Lines that change switch on the region's own flags.
 */
export const STARWELL_TOWNSFOLK: readonly TownTrigger[] = [
  // Wayspring, the gate village.
  ...T.mendingHouse('wayspring', {
    greeting: ['Come in out of the sun. Let me see your Kindrels.'],
    farewell: ['All rested. Come back any time. It costs nothing.'],
    folk: [
      {
        speaker: 'Caravan driver',
        lines: react(
          { lines: [['Every town out here has a mending house.', 'Rest is free. Rest before every hall.']] },
          {
            flag: CARAVAN_MET,
            lines: [
              [
                'You sat at Hesper’s fire? Then you’ve had the camp tea.',
                'Strong enough to stand a spoon in.',
              ],
            ],
          },
          {
            flag: STORY_DONE,
            lines: [['My route has water at every stop again.', 'I drive slower now. No need to rush.']],
          },
        ),
      },
      {
        speaker: 'Neighbour Sami',
        lines: [
          ['The dunes past Oasis Rest drain a team fast.', 'Turn back to rest before your Kindrels tire.'],
        ],
      },
    ],
  }),
  ...T.store('wayspring', {
    lines: [['Orbs to catch with, salves for the road.', 'Buy a few orbs before the dunes.']],
    folk: [
      {
        speaker: 'Shopper Dara',
        lines: [['Five orbs and two salves will see you to Canyonmouth.', 'Catch a Grass type on the way.']],
      },
    ],
  }),
  T.folk(storeId('wayspring'), STORE_REGULAR, 'Regular Bo', [
    ['Wear a wild Kindrel down before you throw an orb.', 'Full-strength ones break free.'],
  ]),
  T.folk('wayspring', GATE_WARDEN, 'Gate warden', [
    ['Mending house: the red roof, just north of the road.', 'Rest there free, as often as you like.'],
    ['First hall: Canyonmouth, east. It trains Rock types.', 'Bring Grass or Water.'],
    ['Oasis Rest is just east. The oasis keeper is waiting.'],
  ]),
  T.folk(
    'wayspring',
    'spring-tender',
    'Spring tender',
    react(
      {
        lines: [
          ['I clean this spring every morning.', 'It runs lower every week. It never did before.'],
          ['The caravan folk by the salt lake say the same.', 'Ask them, if you pass that way.'],
        ],
      },
      {
        flag: CARAVAN_MET,
        lines: [['You met the Duneward caravan?', 'Then you know. It isn’t just my spring.']],
      },
      {
        flag: GUARDIAN_CALMED,
        emote: '…',
        lines: [['The ground felt still last night.', 'First time in months. Did you feel it too?']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [['The spring is rising again. Slowly.', 'I knew it would, once the blasting stopped.']],
      },
    ),
  ),
  T.folk(
    'wayspring',
    'water-carrier',
    'Water carrier',
    react(
      {
        lines: [
          ['I carry water to Oasis Rest. Their well is low.', 'They say the crater mine shakes the ground.'],
        ],
      },
      {
        flag: CREST_CANYON,
        emote: '!',
        lines: [['Is that the canyon crest? Let me see!', 'The carvers in Canyonmouth will be proud.']],
      },
      {
        flag: STORY_DONE,
        lines: [['Oasis Rest has its own water again.', 'I carry tea now. Much lighter.']],
      },
    ),
  ),
  T.folk(
    'wayspring',
    'gate-scout',
    'Scout',
    react(
      {
        lines: [
          [
            'Want to catch Kindrels? Go east past Oasis Rest.',
            'The low scrub on the Glass Dunes is full of them.',
          ],
          ['North of Oasis Rest, the Steppe Road has Fighting types.', 'They are good against Rock.'],
        ],
      },
      {
        flag: CREST_CANYON,
        lines: [['One crest down. Grassreach Hall is next.', 'Take the Steppe Road north of Oasis Rest.']],
      },
      {
        flag: CREST_NIGHT,
        lines: [['Three crests! The coast is next.', 'Find the skiff at the dune pool first.']],
      },
    ),
  ),
  T.folk(
    'wayspring',
    'young-challenger',
    'Young challenger',
    react(
      {
        lines: [
          ['I lost at Canyonmouth Hall. Twice!', 'Their Rock types shrug off everything I have.'],
          ['Next time I’m bringing a Grass type. Or two.'],
        ],
      },
      {
        flag: CREST_CANYON,
        emote: '!',
        lines: [['You beat the canyon master? Already?', 'Show me how! No, wait. I’ll work it out.']],
      },
      {
        flag: CREST_DOME,
        lines: [['Six crests. I have one.', 'One is a start. That’s what you said, right?']],
      },
    ),
  ),
  T.folk('wayspring', 'fruit-seller', 'Fruit seller', [
    ['Dates from the spring palms. Sweetest in the desert.', 'Not for sale today. I ate them.'],
  ]),
  T.folk('wayspring', 'rug-weaver', 'Rug weaver', [
    ['Every rug here has stars woven in.', 'We copy them from the sky over Starwell, far to the north.'],
  ]),
  T.folk('wayspring', 'old-drover', 'Old drover', [
    ['Walk at dawn or dusk. Noon sand burns paws.', 'Your Kindrels will thank you.'],
  ]),
  T.folk('wayspring', 'spring-kid', 'Spring kid', [
    ['The gate warden knows everyone who comes through.', 'She said you’re the first today!'],
  ]),
  // Oasis Rest.
  ...T.mendingHouse('oasis-rest', {
    greeting: ['Sit in the shade a moment. Water for you, rest for them.'],
    farewell: ['Rested and ready. The dunes are east.'],
    folk: [
      {
        speaker: 'Visitor Lark',
        lines: [
          [
            'Nightwatch Hall is next door, and it battles in the dark.',
            'Most trainers beat Canyonmouth first.',
          ],
        ],
      },
      {
        speaker: 'Old Halim',
        lines: [
          ['Take treads from the trader’s crate before the dunes.', 'Deep sand is slow going without them.'],
        ],
      },
    ],
  }),
  ...T.store('oasis-rest', {
    lines: {
      flag: STORY_DONE,
      before: [['Orbs, salves and charms.', 'Prices are up: the diggers buy everything twice.']],
      after: [['Orbs, salves and charms.', 'Prices are down again, now the charter is signed.']],
    },
    folk: [
      {
        speaker: 'Shopper Kemi',
        lines: [['The Glass Dunes are long. Carry salves', 'so you can heal between battles.']],
      },
    ],
  }),
  T.folk(
    storeId('oasis-rest'),
    STORE_REGULAR,
    'Regular Ama',
    react(
      {
        lines: [
          ['North of here, the Steppe Road has Fighting types.', 'They hit Rock hard. Good for Canyonmouth.'],
        ],
      },
      {
        flag: CREST_PILLARS,
        lines: [['Two crests? Nightwatch Hall is right here.', 'Bring Kindrels that see well in the dark.']],
      },
    ),
  ),
  T.folk(
    'oasis-rest',
    'oasis-keeper',
    'Oasis keeper',
    react(
      {
        lines: [
          [
            'My well dropped again overnight.',
            'Duneward’s caravan knows more. They camp by the salt lake, south.',
          ],
        ],
      },
      {
        flag: CARAVAN_MET,
        lines: [['Hesper told you about the cracked wells?', 'Then see the crater. Up the slot canyon.']],
      },
      {
        flag: GUARDIAN_CALMED,
        lines: [['The old ones say the tomb guardian sleeps again.', 'I hope the water heard the news.']],
      },
      {
        flag: STORY_DONE,
        emote: '♪',
        lines: [
          [
            'The well is rising. Slow and honest.',
            'The young ones by the pool sleep through the night again.',
          ],
        ],
      },
    ),
  ),
  T.folk(
    'oasis-rest',
    'oasis-nomad',
    'Duneward rider',
    react(
      {
        lines: [['My people packed Duneward onto wagons.', 'They camp by the salt lake now, south of here.']],
      },
      {
        flag: CARAVAN_MET,
        lines: [['Hesper says you listened. Most people don’t.', 'Come by the fire again. There’s tea.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['Duneward can stay put now. The wells will fill.', 'First time in a year I’ve unpacked a cup.'],
        ],
      },
    ),
  ),
  T.folk(
    'oasis-rest',
    'petition-courier',
    'Courier Jem',
    react(
      {
        lines: [
          [
            'I run petitions from the observatory to every town.',
            'The mine boss signs them all. He never reads them.',
          ],
        ],
      },
      {
        flag: CLAIM_MET,
        lines: [['You met Moreno? Loud, isn’t he?', 'He signed three petitions while I stood there.']],
      },
      {
        flag: STORY_DONE,
        lines: [['No more petitions. They wrote a charter instead.', 'I ran that too. Best run of my life.']],
      },
    ),
  ),
  T.folk(
    'oasis-rest',
    'pool-child',
    'Pool child',
    react(
      { lines: [['Young Kindrels sleep by the pool in the heat.', 'Shh. Don’t wake them.']] },
      {
        flag: CREST_CANYON,
        emote: '♪',
        lines: [['A real crest! Can I hold it?', 'Shh. Quietly. They’re still asleep.']],
      },
    ),
  ),
  T.folk(
    'oasis-rest',
    'hall-watcher',
    'Hall watcher',
    react(
      {
        lines: [
          ['Nightwatch Hall battles in the dark. It’s tough.', 'Most trainers win at Canyonmouth first.'],
        ],
      },
      {
        flag: CREST_CANYON,
        lines: [['The canyon crest! Good start.', 'Win at Grassreach too, then try the dark.']],
      },
      {
        flag: CREST_NIGHT,
        emote: '!',
        lines: [
          [
            'You won in the dark! I heard it from out here.',
            'Fogwharf Hall is on the coast. Take the skiff.',
          ],
        ],
      },
    ),
  ),
  T.folk('oasis-rest', 'dune-guide', 'Dune guide', [
    [
      'East is the Glass Dunes. Catch in the low scrub.',
      'Deep sand slows you down. The trader sells treads.',
    ],
    ['Canyonmouth and its hall are past the dunes.'],
  ]),
  // Canyonmouth.
  ...T.mendingHouse('canyonmouth', {
    greeting: ['Climbing scrapes or battle scrapes? Same salve. Sit still.'],
    farewell: ['Patched and rested. Good luck in the hall.'],
    folk: [
      {
        speaker: 'Climber Juno',
        lines: [['The hall master uses heavy Rock types.', 'Lead with Grass or Water and rest here after.']],
      },
      {
        speaker: 'Rope maker Tess',
        lines: [['The slot canyon has no mending house.', 'Come back up here to rest before you go deep.']],
      },
    ],
  }),
  ...T.store('canyonmouth', {
    lines: [['Orbs, salves and charms.', 'Grapple lines are the guide’s, by the crate.']],
    folk: [
      {
        speaker: 'Shopper Rafi',
        lines: [['Rock types hit hard but move slow.', 'A salve between rounds keeps you ahead.']],
      },
    ],
  }),
  T.folk(storeId('canyonmouth'), STORE_REGULAR, 'Regular Gus', [
    [
      'The guide’s grapple line gets you up the red wall.',
      'Take one from his crate, by the counter outside.',
    ],
  ]),
  T.folk(
    'canyonmouth',
    'boulder-digger',
    'Yard digger',
    react(
      {
        lines: [
          ['The crater blasts shake a rock off the red wall every day.', 'We roll them here and stack them.'],
        ],
      },
      {
        flag: CREST_CANYON,
        lines: [['You beat the master? Expect a rematch.', 'Hah. I mean the wall. The wall always does.']],
      },
      {
        flag: CLAIM_MET,
        lines: [['You talked to the claim boss?', 'Ask him who stacks his falling rocks.']],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The blasting has stopped. The wall keeps its rocks now.', 'I’ll miss the work. My back won’t.'],
        ],
      },
    ),
  ),
  T.folk(
    'canyonmouth',
    'climber-kid',
    'Young climber',
    react(
      { lines: [['I’m climbing the slot canyon one day.', 'With a grapple line, the guide says.']] },
      {
        flag: CREST_CANYON,
        emote: '!',
        lines: [['You have the canyon crest!', 'I’m going to win one too. After I learn to climb.']],
      },
    ),
  ),
  T.folk(
    'canyonmouth',
    'hall-porter',
    'Hall porter Obi',
    react(
      {
        lines: [
          [
            'The hall master uses Rock types. Tough, slow, heavy.',
            'Grass, Water and Fighting moves work best.',
          ],
        ],
      },
      {
        flag: CREST_CANYON,
        emote: '!',
        lines: [['You cracked our hall! Well fought.', 'Grassreach is next. Up the Steppe Road.']],
      },
    ),
  ),
  T.gift('canyonmouth', 'rock-carver', 'Rock carver', {
    before: [['I carve hall crests from canyon stone.', 'Win one here and I’ll know it’s my work.']],
    item: 'keen-orb',
    qty: 3,
    after: [['That’s my crest, all right. Look at the grain.', 'Keen Orbs catch better. Use them well.']],
    when: CREST_CANYON,
  }),
  T.folk(
    'canyonmouth',
    'canyon-cook',
    'Cook',
    react(
      {
        lines: [
          ['Bean stew for the climbers. Same pot for ten years.', 'Nobody has asked what’s in it. Good.'],
        ],
      },
      {
        flag: CREST_CANYON,
        lines: [['Crest stew tonight! Same stew. New name.', 'Eat up. Grassreach is a long walk.']],
      },
    ),
  ),
  T.folk('canyonmouth', 'weary-traveller', 'Traveller', [
    [
      'The slot canyon is east. The red wall blocks the way up.',
      'Take a grapple line from the guide’s crate first.',
    ],
  ]),
  // Grassreach.
  ...T.mendingHouse('grassreach', {
    greeting: ['Drovers, herders, challengers: everyone rests the same. Lie down.'],
    farewell: ['On your feet. The steppe wind will do the rest.'],
    folk: [
      {
        speaker: 'Drover Ilan',
        lines: [['Grassreach Hall rewards speed.', 'Bring Kindrels that move first, and rest here first.']],
      },
      {
        speaker: 'Neighbour Odile',
        lines: [
          ['The sun tombs are dark all the way down.', 'Get a glow lantern from the lamplighter first.'],
        ],
      },
    ],
  }),
  ...T.store('grassreach', {
    lines: [['Orbs, salves and charms.', 'Open from sunrise to the sun-clock’s evening shadow.']],
    folk: [
      {
        speaker: 'Shopper Liesl',
        lines: [['The flower meadow on the Steppe Road has Bug types.', 'Bring a few orbs if you want one.']],
      },
    ],
  }),
  T.folk(storeId('grassreach'), STORE_REGULAR, 'Regular Vera', [
    ['The tombs are a long walk from any red roof.', 'Pack salves before you go down.'],
  ]),
  T.folk(
    'grassreach',
    'pillar-scholar',
    'Scholar',
    react(
      {
        lines: [
          ['The pillar shadows run three minutes late.', 'The crater blasts shook the ground under them.'],
        ],
      },
      {
        flag: GUARDIAN_WOKE,
        emote: '!',
        lines: [['Something woke in the sun tombs?', 'The pillars jumped a full minute last night.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The ground is still now. We are resetting the pillars.', 'A hair’s breadth a day.']],
      },
    ),
  ),
  T.folk(
    'grassreach',
    'goat-herder',
    'Herder',
    react(
      { lines: [['My goats graze between the pillars.', 'They know when it’s noon better than I do.']] },
      {
        flag: CREST_PILLARS,
        lines: [['The goats saw you win the pillar crest.', 'They were not impressed. Goats never are.']],
      },
    ),
  ),
  T.folk(
    'grassreach',
    'grassreach-porter',
    'Pillar porter Lena',
    react(
      {
        lines: [
          ['Grassreach Hall is about timing. Fast moves, sure moves.', 'Bring Kindrels that move first.'],
        ],
      },
      {
        flag: CREST_PILLARS,
        emote: '!',
        lines: [['Right on time, as the master says.', 'Nightwatch Hall is next, back in Oasis Rest.']],
      },
    ),
  ),
  T.folk('grassreach', 'steppe-rider', 'Steppe rider', [
    ['On the Steppe Road, the tall grass has Fighting types.', 'The flower meadow has Grass and Bug types.'],
  ]),
  T.folk(
    'grassreach',
    'lantern-maker',
    'Lantern maker',
    react(
      {
        lines: [
          ['The sun tombs are pitch dark inside.', 'The lamplighter gives out glow lanterns. Take one.'],
        ],
      },
      {
        flag: GUARDIAN_WOKE,
        lines: [['A guardian, awake down there?', 'Then I’ll make the lanterns brighter.']],
      },
      {
        flag: GUARDIAN_CALMED,
        emote: '♪',
        lines: [['You calmed the guardian with a lantern in hand.', 'I’m putting that on my shop sign.']],
      },
    ),
  ),
  T.folk('grassreach', 'tea-seller', 'Tea seller', [
    ['Mint tea, cooled in the shade of the pillars.', 'The forest is east, if you want shade of your own.'],
  ]),
  // Fogwharf.
  ...T.mendingHouse('fogwharf', {
    greeting: ['Out of the fog and in by the stove. Your Kindrels first.'],
    farewell: ['Warm through. Mind the planks: the fog makes them slick.'],
    folk: [
      {
        speaker: 'Old sailor Nils',
        lines: [['The hall here battles two on two.', 'Rest so your whole team is fresh, not just one.']],
      },
      {
        speaker: 'Dock cook Mae',
        lines: [['Water types live in the shallows along the coast.', 'You need a skiff to reach them.']],
      },
    ],
  }),
  ...T.store('fogwharf', {
    lines: [['Orbs, salves and charms, dried and wrapped.', 'The fog gets into everything else.']],
    folk: [
      {
        speaker: 'Shopper Oona',
        lines: [['In a two-on-two battle, both your Kindrels get hurt.', 'Carry extra salves.']],
      },
    ],
  }),
  T.folk(storeId('fogwharf'), STORE_REGULAR, 'Regular Finn', [
    ['I keep my orbs in oilcloth.', 'The salt air here rusts the clasps.'],
  ]),
  T.folk(
    'fogwharf',
    'harbourmaster',
    'Harbourmaster',
    react(
      { lines: [['Ships carry fish and salt. Never star-stone.', 'That goes by airship, right over us.']] },
      {
        flag: CLAIM_MET,
        lines: [
          ['You’ve seen the crater camp? Then you’ve seen the airship.', 'It never stops here. Not once.'],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [
          ['The airship went back empty this week.', 'Still no cargo of mine. I’ll take an empty sky.'],
        ],
      },
    ),
  ),
  T.folk(
    'fogwharf',
    'fogwharf-angler',
    'Angler',
    react(
      {
        lines: [
          ['Fog fishing is fair. You can’t see the fish, and they can’t see you.'],
          ['The hall here battles in pairs. Two Kindrels at once.'],
        ],
      },
      {
        flag: CREST_WHARF,
        emote: '!',
        lines: [
          ['The wharf crest! The fog lifted for you, then.', 'Ember Hall is next. Up the slot canyon, east.'],
        ],
      },
    ),
  ),
  T.folk('fogwharf', 'wharf-kid', 'Wharf kid', [
    ['I ring the fog bell when the fog comes in.', 'Then again when it goes. Some days I ring all day.'],
  ]),
  T.folk(
    'fogwharf',
    'net-mender',
    'Net mender',
    react(
      { lines: [['Water types swim in the shallows along the coast.', 'You need a skiff to reach them.']] },
      {
        flag: CREST_WHARF,
        lines: [
          ['Marisol lost? I’ll mend the hall nets for free this week.', 'Losing in the fog is no fun.'],
        ],
      },
    ),
  ),
  T.folk('fogwharf', 'fog-poet', 'Poet', [
    ['I write one line a day about the fog.', 'Today’s line: “Grey.” It was a short day.'],
  ]),
  T.folk('fogwharf', 'salt-trader', 'Salt trader', [
    ['Salt from the lake, out by ship. Fish back in.', 'Simple trade. The fog keeps it honest.'],
  ]),
  // Starwell.
  ...T.mendingHouse('starwell', {
    greeting: ['Cold hands, warm rooms. Let me see your Kindrels.'],
    farewell: ['All rested. The range is colder after dark: keep moving.'],
    folk: [
      {
        speaker: 'Stargazer Pell',
        lines: [
          ['Starwell Hall uses Astra and Light types.', 'Rest here first. It is the last red roof up here.'],
        ],
      },
      {
        speaker: 'Range guide Otto',
        lines: [['The range path is long and cold.', 'Turn back here if your team tires.']],
      },
    ],
  }),
  ...T.store('starwell', {
    lines: [['Orbs, salves and charms, carried up the range by hand.', 'Hence the prices.']],
    folk: [
      {
        speaker: 'Shopper Teo',
        lines: [['Prices are high up here.', 'Stock up in Fogwharf or Grassreach if you can.']],
      },
    ],
  }),
  T.folk(storeId('starwell'), STORE_REGULAR, 'Regular Ysolde', [
    ['The arena opens when the desert’s trouble is settled.', 'Bring plenty of salves for it.'],
  ]),
  T.folk(
    'starwell',
    'dome-apprentice',
    'Observatory apprentice',
    react(
      {
        lines: [
          [
            'The Director is in the dome. She is always in the dome.',
            'She counts every blast on the seismograph.',
          ],
        ],
      },
      {
        flag: OBSERVATORY_MET,
        lines: [['The Director liked you. I can tell.', 'She looked up from the seismograph. Twice.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The seismograph has been quiet for days.', 'The Director checks it anyway.']],
      },
    ),
  ),
  T.folk(
    'starwell',
    'night-sky-scholar',
    'Sky scholar Ezra',
    react(
      {
        lines: [
          ['The clearest sky in the desert.', 'I bring a blanket and a flask. The stars bring the rest.'],
        ],
      },
      {
        flag: CLUE_FOUND,
        emote: '!',
        lines: [
          [
            'The old charts show a star that fell, and pieces that stayed up.',
            'I look for them every night.',
          ],
        ],
      },
      {
        flag: STORY_DONE,
        lines: [['No blast dust in the air now.', 'I counted three new stars last night. Or old ones.']],
      },
    ),
  ),
  T.folk('starwell', 'chart-courier', 'Chart runner Pip', [
    ['I run charts from the dome to the arena and back.', 'Uphill both ways.'],
  ]),
  T.folk('starwell', 'lens-polisher', 'Lens polisher', [
    ['One speck of dust and the telescope sees a new star.', 'So I polish. All day.'],
  ]),
  T.folk(
    'starwell',
    'snow-sweeper',
    'Sweeper',
    react(
      {
        lines: [
          [
            'Snow up here, sand down there. I sweep both.',
            'Starwell Hall uses Astra and Light types. Be ready.',
          ],
        ],
      },
      { flag: CREST_DOME, lines: [['The dome crest! I swept the hall floor for that.', 'You’re welcome.']] },
    ),
  ),
  T.folk(
    'starwell',
    'arena-fan',
    'Arena fan',
    react(
      {
        lines: [
          [
            'The championship opens when the desert’s trouble is settled.',
            'Then the arena fills every night.',
          ],
        ],
      },
      {
        flag: CREST_DOME,
        emote: '!',
        lines: [['Six crests! You’re going to the arena, aren’t you?', 'I’ll be in the top row. Wave!']],
      },
      { flag: CHAMPIONSHIP, emote: '♪', lines: [['I saw the final! I lost my voice.', 'Worth it.']] },
    ),
  ),
  // PERFBAL: a camp medic on the dunes (no mending house between Oasis Rest and Canyonmouth).
  T.healFolk(
    'glass-dunes',
    'dune-medic',
    'Caravan medic Idris',
    ['Long walk, and the sand fights back.', 'Sit by the water. Let me see your team.'],
    ['There. Rested and ready.', 'Canyonmouth has a mending house, east.'],
  ),
  // Travellers on the routes: tips, not battles.
  T.folk(
    'glass-dunes',
    'dune-hiker',
    'Hiker Rosa',
    react(
      {
        lines: [['Catch in the low scrub to the north-west.', 'The deep sand south is slow without treads.']],
      },
      {
        flag: CREST_CANYON,
        lines: [
          ['Back from Canyonmouth with a crest? Nice.', 'The skiff at the pool goes where feet can’t.'],
        ],
      },
    ),
  ),
  T.folk('glass-dunes', 'pillar-surveyor', 'Surveyor', [
    [
      'The old door to the north-west leads into the sun tombs.',
      'The galleries inside are dark. Bring a lantern.',
    ],
    ['Canyonmouth is east, at the end of the road.'],
  ]),
  T.folk('steppe-road', 'steppe-walker', 'Walker Fern', [
    ['Grassreach is east along this road.', 'It has a hall and a mending house.'],
    ['Fighting types hide in the tall grass, west.'],
  ]),
  T.folk(
    'salt-lake-shore',
    'salt-pilgrim',
    'Pilgrim Asha',
    react(
      {
        lines: [
          [
            'Duneward’s caravan camps here, by the houses.',
            'The stair by the rocks goes down into the sun tombs.',
          ],
        ],
      },
      {
        flag: CARAVAN_MET,
        lines: [['Hesper doesn’t ask strangers to sit.', 'She asked you. That means something.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The caravan talks of going home.', 'Back to Duneward, stone walls and all.']],
      },
    ),
  ),
  T.folk('slot-canyon', 'canyon-hiker', 'Hiker Mateo', [
    ['The red wall needs a grapple line.', 'Up top, north goes to the range. East goes to the lava fields.'],
  ]),
  T.folk('gallery-forest', 'forest-walker', 'Forest walker Ode', [
    [
      'The river splits the forest. You need a skiff to cross.',
      'The coast and Fogwharf are on the far side.',
    ],
  ]),
  T.folk(
    'fog-coast',
    'coast-walker',
    'Walker Cal',
    react(
      { lines: [['Fogwharf is east along the shore.', 'Rest in its mending house before the hall.']] },
      {
        flag: CREST_WHARF,
        lines: [['They’re still talking about your win in Fogwharf.', 'The fog bell rang twice for you.']],
      },
    ),
  ),
  T.folk(
    'ember-fields',
    'ember-pilgrim',
    'Pilgrim Tomas',
    react(
      {
        lines: [
          [
            'The prospectors’ camp is east, past the cinders.',
            'Ember Hall is the big building to the south.',
          ],
        ],
      },
      {
        flag: CLAIM_MET,
        lines: [['You spoke to Moreno and walked away smiling?', 'You’re braver than me.']],
      },
      {
        flag: CREST_EMBER,
        lines: [['The fire crest! Ignatius never loses twice.', 'Starwell Hall is last, up the range.']],
      },
    ),
  ),
  T.folk('observatory-range', 'range-hiker', 'Hiker Signe', [
    ['Starwell is at the top of the range, north.', 'The vault door is in the rocks to the west.'],
  ]),
];

// NPC-REGION: living NPCs ------------------------------------------------------------------
// Track NPC-REGION (planning/npc-starwell/STATUS.md): gifts, the held-item lesson and the
// region's side quest. The reacting folk above were converted in place.

/**
 * The side quest: the well digger in Oasis Rest wants to know how far the salt lake has
 * dropped. The brine reader on the shore knows; the player carries the answer back.
 */
export const WELL_READING_QUEST = sideQuest('starwell', {
  id: 'well-reading',
  title: 'The well reading',
  giver: { area: 'oasis-rest', npc: 'well-digger', speaker: 'Well digger Amsel' },
  ask: [
    ['Every well I dig comes up dry. I need to know why.', 'Is the salt lake dropping too?'],
    ['The brine reader on the salt lake shore keeps count.', 'Ask for this year’s reading, would you?'],
  ],
  reminder: [['Any word from the brine reader?', 'The salt lake is south of here.']],
  find: {
    kind: 'talk',
    area: 'salt-lake-shore',
    npc: 'brine-reader',
    speaker: 'Brine reader Talia',
    lines: [
      ['Amsel sent you? The lake is down a full hand since spring.'],
      ['The crater blasts crack the lake bed too.', 'Tell Amsel to dig where the old palms stand.'],
    ],
    otherwise: [['Salt on my boots, salt in my tea.', 'I read the lake every dawn.']],
    label: 'Ask the brine reader on the salt lake shore for the reading.',
  },
  returnLabel: 'Take the reading back to the well digger in Oasis Rest.',
  thanks: [
    ['Down a full hand? Then it’s the blasting, not my digging.'],
    ['Thank you. Take these. They catch best in dry country.'],
  ],
  reward: { item: 'dune-orb', qty: 5 },
  after: [['I’m digging by the old palms now.', 'Damp sand already. Damp is a start.']],
});
/** Every Starwell side quest: the well reading and the town quests (`./quests.ts`). */
export const STARWELL_QUESTS = [WELL_READING_QUEST.quest, ...TOWN_QUESTS];

export const STARWELL_NPC_LIFE: readonly TownTrigger[] = [
  ...WELL_READING_QUEST.triggers,
  // Wayspring, the first town: the most gifts, and the held-item lesson.
  T.gift('wayspring', 'orb-giver', 'Wayfarer Kasia', {
    before: [['First time in the desert? Me too, once.', 'Here. Every catch starts with an orb.']],
    item: 'field-orb',
    qty: 5,
    after: [['Wear a wild Kindrel down before you throw.', 'The scrub past Oasis Rest is full of them.']],
  }),
  T.gift('wayspring', 'held-tutor', 'Tamsin', {
    before: [
      ['I’m Tamsin. I teach young trainers.', 'Do you know about held items?'],
      ['A Kindrel can hold one item in battle.', 'It works on its own. No turn needed.'],
      ['Open your bag and pick the item.', 'Then choose a Kindrel to give it to.'],
    ],
    item: 'sight-lens',
    after: [
      ['That Sight Lens makes moves hit more often.', 'Give it to a Kindrel that misses a lot.'],
      ['Held items stay put after battle.', 'Swap them whenever you like.'],
    ],
  }),
  T.gift('wayspring', 'draught-giver', 'Herbalist Noa', {
    before: [['Long battles tire a Kindrel out.', 'Take these draughts. Use one mid-battle.']],
    item: 'stamina-draught',
    qty: 2,
    after: [['A Stamina Draught only works in battle.', 'Save it for a hall master.']],
  }),
  // Oasis Rest.
  T.gift('oasis-rest', 'oasis-cook', 'Date cook Farah', {
    before: [['You look thirsty. And your Kindrels look tired.', 'Take these salves for the dunes.']],
    item: 'mending-salve',
    qty: 3,
    after: [['Salves heal on the road.', 'The mending house heals for free.']],
  }),
  // Grassreach.
  T.gift('grassreach', 'sundial-keeper', 'Sundial keeper Oswin', {
    before: [['The tombs are long, and the halls are longer.', 'Take these. They heal more than a salve.']],
    item: 'deep-salve',
    qty: 2,
    after: [['Use a Deep Salve when a Kindrel is nearly down.', 'A plain salve does for scratches.']],
  }),
  // Fogwharf.
  T.gift('fogwharf', 'lamp-keeper', 'Lamp keeper Rhea', {
    before: [['You came by skiff? Then you’ll want these.', 'Shore Orbs, for the coast and the shallows.']],
    item: 'shore-orb',
    qty: 3,
    after: [['Shore Orbs catch best near water.', 'Out in the shallows, try one.']],
  }),
  // Starwell.
  T.gift('starwell', 'star-counter', 'Star counter Wren', {
    before: [['I count stars. You collect crests.', 'Take these. Star Orbs suit Astra and Light types.']],
    item: 'star-orb',
    qty: 3,
    after: [['Astra types come out on clear nights.', 'Up here, every night is clear.']],
  }),
  // TOWNLIFE-starwell: the town quests' givers and stops (`./quests.ts`), and the people in the
  // new interiors and at the route scenes (`./events.ts`).
  ...TOWN_QUEST_FOLK,
  T.folk('wayspring-spring-house', 'spring-elder', 'Old Mother Agathe', [
    ['Sixty dry years I’ve scratched on that stone.', 'Never one as low as this.'],
    ['My daughter keeps the spring now. Mirela.', 'She’s out by the basin, fretting.'],
  ]),
  T.folk('wayspring-spring-house', 'house-cat-keeper', 'Grandson Pim', [
    ['Gran says the spring sings when it’s full.', 'I’ve never heard it sing.'],
  ]),
  T.folk(
    'oasis-rest-well-house',
    'well-apprentice',
    'Apprentice Sela',
    react(
      { lines: [['I read the gauge at dawn and the keeper reads it again at noon.', 'It never goes up.']] },
      {
        flag: GUARDIAN_CALMED,
        emote: '!',
        lines: [['It went up! A finger’s width!', 'I read it three times.']],
      },
    ),
  ),
  T.folk('canyonmouth-rope-hall', 'guild-tallyman', 'Tallyman Corbin', [
    ['Every rock the wall sheds, we chalk up.', 'The board ran out of room in spring.'],
  ]),
  T.folk('canyonmouth-rope-hall', 'practice-climber', 'Climber Wen', [
    ['Practice wall. Same holds as the slot canyon.', 'Mind you, those holds don’t fall off.'],
  ]),
  T.folk(
    'grassreach-lamp-workshop',
    'wick-trimmer',
    'Wick trimmer Aldo',
    react(
      {
        lines: [['The clock’s shadow tells us when to light up.', 'It’s been late all season. So have we.']],
      },
      {
        flag: GUARDIAN_CALMED,
        lines: [['The clock is catching up. Two minutes slow now.', 'One day, none.']],
      },
    ),
  ),
  T.folk('fogwharf-lighthouse', 'bell-ringer', 'Bell ringer Morwen', [
    ['When the fog comes in, I ring. When it lifts, I ring again.', 'In between, I count airships.'],
    ['Forty this year, all heading inland.', 'Not one ever came down at a harbour.'],
  ]),
  T.folk('starwell-chart-room', 'chart-copyist', 'Copyist Felix', [
    [
      'I copy the old charts before the paper fails.',
      'The vault has the originals. Some are older than the dome.',
    ],
  ]),
  T.folk('salt-lake-shore', 'wagon-driver', 'Driver Yusuf', [
    ['Duneward’s wagons need new axles every move.', 'And we move a lot, now.'],
  ]),
  // Roadside healer (owner decision v0.73; planning/fix-guidance/STATUS.md): heals, never a
  // wake-up point. The claim camp's medic patches up diggers and passers-by alike.
  T.healFolk(
    'ember-fields',
    'camp-medic',
    'Claim medic Saffi',
    ['Cinder burns, blast ears, sore Kindrels. I see them all.', 'Sit down. This won’t take long.'],
    ['There. Good as new, near enough.', 'Canyonmouth has the nearest mending house, back west.'],
  ),
  T.folk(
    'ember-fields',
    'blast-lookout',
    'Lookout Dunn',
    react(
      { lines: [['I shout before every charge. That’s the whole job.', 'Loud voice, good eyes.']] },
      {
        flag: GUARDIAN_CALMED,
        lines: [['No charges now. Nothing to shout about.', 'Strange. I quite miss it.']],
      },
    ),
  ),
  T.folk(
    'observatory-range',
    'line-surveyor',
    'Surveyor Ilse',
    react(
      {
        lines: [['A stake every hundred paces, all the way to the crater rim.', 'My knees hate this line.']],
      },
      {
        flag: STORY_DONE,
        lines: [['The charter uses our line. Every stake of it.', 'My knees say it was worth it.']],
      },
    ),
  ),
];

// The hall trials (track LEADERS-starwell): their own file, picked up here by the region loader.
export { STARWELL_HALL_TRIALS } from './hall-trials';
